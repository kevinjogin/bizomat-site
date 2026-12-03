"""The work Machine's supervisor: Project Management (the ERP) and CAD Automation side by side on one Machine.

    bizomat-supervise run work cad     started by `bizomat-entrypoint work` when BIZOMAT_WORK_CAD=1 (fly.website.toml)
    bizomat-supervise restart cad      restart CAD Automation alone (the ERP keeps running); `restart work` likewise
    bizomat-supervise status           what runs, since when, how often it was started, how it last ended

Each service is started as its own child through the entrypoint (`bizomat-entrypoint <service>` with
BIZOMAT_SUPERVISED=<service>), so it gets exactly what it would get on a Machine of its own: its unprivileged user
(bzwork, bzcad), its clean allow-listed environment, its own folder on the volume (/data/work, /data/cad, 0700) and its
own secret files. Neither service can read the other's data or settings. Ports: work 8002, cad 8081.

Behaviour (deterministic, and the same for both services):
  * a service that exits, for any reason, is started again after 1, 2, 4, 8, 16, then 30 s; a run of 60 s or more
    resets the delay. It never gives up, and one service's failures never stop the other.
  * every child is the leader of its own process group, so stopping it stops everything it started (CAD's own
    supervisor, its CAD workers and jobs): nothing is orphaned.
  * SIGTERM or SIGINT: SIGTERM to every service's group, BIZOMAT_SUPERVISE_GRACE seconds (12, inside Fly's kill_timeout
    of 15) to finish, then SIGKILL to what is left; exit 0.
  * SIGUSR1 restarts cad, SIGUSR2 restarts work, SIGHUP restarts both (what `restart` sends), at once, without delay.
  * memory: the kernel's out-of-memory killer picks CAD's processes first (oom_score_adj +300), the ERP after them
    (-200) and never this supervisor (-900). CAD's own memory guard (opensketch/cadworker.py) reads the Machine's
    free memory, so it already leaves room for the ERP.
  * logs: every line a service writes goes to this process's stdout prefixed with "[work] " or "[cad] " (fly logs);
    the supervisor's own lines start with "bizomat-supervise:". Each start, exit (code or signal) and restart delay
    is logged.
  * reaping: it also reaps any process handed to it (when it is PID 1, as in a local container).

State for `status`: /run/bizomat-supervise.json (no settings or secrets in it). Standard library only.
"""

from __future__ import annotations

import json
import os
import select
import signal
import subprocess
import sys
import threading
import time

ENTRYPOINT = os.environ.get("BIZOMAT_ENTRYPOINT", "/usr/local/bin/bizomat-entrypoint")
STATE = os.environ.get("BIZOMAT_SUPERVISE_STATE", "/run/bizomat-supervise.json")
SERVICES = ("work", "cad")
DELAYS = (1, 2, 4, 8, 16, 30)  # s before a start after an exit
HEALTHY_RUN = 60.0              # s: a run this long resets the delay
OOM_SCORE_ADJ = {"work": -200, "cad": 300}
SELF_OOM_SCORE_ADJ = -900
RESTART_SIGNALS = {signal.SIGUSR1: ("cad",), signal.SIGUSR2: ("work",), signal.SIGHUP: ("work", "cad")}

_out = threading.Lock()


def say(msg: str) -> None:
    with _out:
        sys.stderr.write(f"bizomat-supervise: {msg}\n")
        sys.stderr.flush()


def grace() -> float:
    try:
        return max(1.0, float(os.environ.get("BIZOMAT_SUPERVISE_GRACE", "12")))
    except ValueError:
        return 12.0


def set_oom(pid: int, value: int) -> None:
    try:
        with open(f"/proc/{pid}/oom_score_adj", "w") as fh:
            fh.write(str(value))
    except OSError as e:  # not fatal: a kernel without it, or a process already gone
        say(f"could not set oom_score_adj of {pid} ({e.__class__.__name__})")


def describe(status: int) -> str:
    if os.WIFSIGNALED(status):
        sig = os.WTERMSIG(status)
        try:
            return f"killed by {signal.Signals(sig).name}"
        except ValueError:
            return f"killed by signal {sig}"
    return f"exit code {os.WEXITSTATUS(status)}" if os.WIFEXITED(status) else f"status {status}"


class Service:
    def __init__(self, name: str):
        self.name = name
        self.proc: subprocess.Popen | None = None
        self.pid = 0
        self.started = 0.0
        self.starts = 0
        self.failures = 0           # exits in a row without a healthy run
        self.next_start = 0.0       # monotonic time of the next start
        self.last_exit = ""
        self.stopping_since = 0.0   # monotonic time a stop (restart or shutdown) was asked, 0 when none
        self.restart_now = False

    @property
    def running(self) -> bool:
        return self.pid > 0

    def start(self) -> None:
        env = dict(os.environ)
        env["BIZOMAT_SUPERVISED"] = self.name
        try:
            self.proc = subprocess.Popen(
                ["/bin/bash", ENTRYPOINT, self.name], env=env, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT, start_new_session=True, close_fds=True)
        except OSError as e:
            self.proc = None
            self.after_exit(f"could not start ({e.__class__.__name__}: {e})")
            return
        self.pid = self.proc.pid
        self.started = time.monotonic()
        self.starts += 1
        set_oom(self.pid, OOM_SCORE_ADJ[self.name])
        threading.Thread(target=self.pump, args=(self.proc.stdout,), name=f"log-{self.name}", daemon=True).start()
        say(f"{self.name} started (pid {self.pid}, start {self.starts})")

    def pump(self, stream) -> None:
        prefix = f"[{self.name}] ".encode()
        for line in iter(stream.readline, b""):
            with _out:
                sys.stdout.buffer.write(prefix + line if line.endswith(b"\n") else prefix + line + b"\n")
                sys.stdout.buffer.flush()
        stream.close()

    def signal(self, sig: int) -> None:
        if self.running:
            try:
                os.killpg(self.pid, sig)
            except ProcessLookupError:
                pass

    def exited(self, status: int) -> None:
        ran = time.monotonic() - self.started
        self.after_exit(f"{describe(status)} after {ran:.0f} s", ran)

    def after_exit(self, why: str, ran: float = 0.0) -> None:
        # whatever the service left in its group goes with it
        if self.pid:
            try:
                os.killpg(self.pid, signal.SIGKILL)
            except (ProcessLookupError, PermissionError):
                pass
        self.pid = 0
        if self.proc is not None:
            self.proc.returncode = 0  # reaped here, not by Popen
        self.proc = None
        self.last_exit = why
        asked = self.stopping_since > 0
        self.stopping_since = 0.0
        if self.restart_now:
            self.restart_now = False
            self.failures = 0
            self.next_start = time.monotonic()
            say(f"{self.name} stopped ({why}); restarting it now, as asked")
            return
        if asked:
            say(f"{self.name} stopped ({why})")
            return
        self.failures = 0 if ran >= HEALTHY_RUN else self.failures + 1
        delay = DELAYS[min(max(self.failures - 1, 0), len(DELAYS) - 1)] if self.failures else DELAYS[0]
        self.next_start = time.monotonic() + delay
        say(f"{self.name} ended ({why}); starting it again in {delay} s")

    def report(self) -> dict:
        return {"pid": self.pid or None, "running": self.running, "starts": self.starts, "last_exit": self.last_exit,
                "up_seconds": round(time.monotonic() - self.started) if self.running else 0}


class Supervisor:
    def __init__(self, names: list[str]):
        self.services = {n: Service(n) for n in names}
        self.shutdown = False
        self.pending: list[int] = []
        self._wake_r, self._wake_w = os.pipe()
        os.set_blocking(self._wake_w, False)

    def on_signal(self, sig, _frame) -> None:
        self.pending.append(sig)
        try:
            os.write(self._wake_w, b".")
        except OSError:
            pass

    def write_state(self) -> None:
        state = {"pid": os.getpid(), "time": int(time.time()), "shutting_down": self.shutdown,
                 "services": {n: s.report() for n, s in self.services.items()}}
        tmp = f"{STATE}.tmp"
        try:
            with open(tmp, "w") as fh:
                json.dump(state, fh)
            os.chmod(tmp, 0o644)
            os.replace(tmp, STATE)
        except OSError:
            pass

    def handle_signals(self) -> None:
        while self.pending:
            sig = self.pending.pop(0)
            if sig in (signal.SIGTERM, signal.SIGINT):
                if not self.shutdown:
                    say(f"{signal.Signals(sig).name}: stopping {', '.join(self.services)}")
                    self.shutdown = True
                    now = time.monotonic()
                    for s in self.services.values():
                        if s.running:
                            s.stopping_since = now
                            s.signal(signal.SIGTERM)
            elif sig in RESTART_SIGNALS and not self.shutdown:
                for n in RESTART_SIGNALS[sig]:
                    s = self.services.get(n)
                    if s is None:
                        continue
                    if s.running:
                        say(f"restart of {n} asked: stopping it")
                        s.restart_now = True
                        s.stopping_since = time.monotonic()
                        s.signal(signal.SIGTERM)
                    else:
                        s.next_start = time.monotonic()

    def reap(self) -> None:
        while True:
            try:
                pid, status = os.waitpid(-1, os.WNOHANG)
            except ChildProcessError:
                return
            if pid == 0:
                return
            for s in self.services.values():
                if s.pid == pid:
                    s.exited(status)
                    break

    def run(self) -> int:
        for sig in (signal.SIGTERM, signal.SIGINT, *RESTART_SIGNALS):
            signal.signal(sig, self.on_signal)
        set_oom(os.getpid(), SELF_OOM_SCORE_ADJ)
        say(f"supervising {', '.join(self.services)} (pid {os.getpid()})")
        for s in self.services.values():
            s.start()
        self.write_state()
        g = grace()
        while True:
            self.handle_signals()
            self.reap()
            now = time.monotonic()
            if self.shutdown:
                left = [s for s in self.services.values() if s.running]
                if not left:
                    say("every service has stopped")
                    self.write_state()
                    return 0
                for s in left:
                    if s.stopping_since and now - s.stopping_since > g:
                        say(f"{s.name} did not stop within {g:.0f} s: SIGKILL")
                        s.signal(signal.SIGKILL)
                        s.stopping_since = now + 3600  # once
            else:
                for s in self.services.values():
                    if s.running and s.stopping_since and now - s.stopping_since > g:
                        say(f"{s.name} did not stop within {g:.0f} s: SIGKILL")
                        s.signal(signal.SIGKILL)
                        s.stopping_since = now + 3600
                    if not s.running and now >= s.next_start:
                        s.start()
            self.write_state()
            # sleep until a signal arrives or 0.5 s pass (children ending also wake us through SIGCHLD's EINTR)
            try:
                r, _, _ = select.select([self._wake_r], [], [], 0.5)
                if r:
                    os.read(self._wake_r, 4096)
            except InterruptedError:
                pass


def read_state() -> dict | None:
    try:
        with open(STATE) as fh:
            return json.load(fh)
    except (OSError, ValueError):
        return None


def main(argv: list[str]) -> int:
    cmd = argv[1] if len(argv) > 1 else ""
    if cmd == "run":
        names = argv[2:] or list(SERVICES)
        if any(n not in SERVICES for n in names) or len(set(names)) != len(names):
            say(f"run takes services from {', '.join(SERVICES)}, each once")
            return 64
        # tests (infrastructure/fly/test/supervise_test.py) name a stand-in entrypoint and run unprivileged
        if os.geteuid() != 0 and "BIZOMAT_ENTRYPOINT" not in os.environ:
            say("run as root: each service is started through the entrypoint, which gives it its own user")
            return 1
        return Supervisor(names).run()
    if cmd == "restart" and len(argv) == 3 and argv[2] in (*SERVICES, "all"):
        state = read_state()
        if not state:
            say(f"no supervisor is running here ({STATE} is missing)")
            return 1
        sig = {"cad": signal.SIGUSR1, "work": signal.SIGUSR2, "all": signal.SIGHUP}[argv[2]]
        try:
            os.kill(int(state["pid"]), sig)
        except (ProcessLookupError, PermissionError, KeyError, ValueError) as e:
            say(f"could not reach the supervisor ({e.__class__.__name__})")
            return 1
        say(f"asked the supervisor (pid {state['pid']}) to restart {argv[2]}")
        return 0
    if cmd == "status":
        state = read_state()
        if not state:
            say(f"no supervisor is running here ({STATE} is missing)")
            return 1
        print(json.dumps(state, indent=2))
        return 0
    print(__doc__.strip().split("\n\n")[1], file=sys.stderr)
    return 64


if __name__ == "__main__":
    sys.exit(main(sys.argv))
