"""Tests of infrastructure/fly/supervise.py with stand-in services (CI, the proxy job; Python 3.11+, no packages):

    python3 infrastructure/fly/test/supervise_test.py

Each case runs the real supervisor with BIZOMAT_ENTRYPOINT set to a stand-in entrypoint (a bash script) whose
services are short Python programs, and checks what the work Machine depends on: both services start; one service
ending is restarted alone with the documented delays while the other keeps running; `restart cad` and `restart work`
restart only that one; SIGTERM stops both and their children (nothing is orphaned), with SIGKILL after the grace
period for a service that ignores SIGTERM; output is prefixed per service; `status` reports it.
"""

from __future__ import annotations

import json
import os
import signal
import subprocess
import sys
import tempfile
import time
import unittest
from pathlib import Path

SUPERVISE = Path(__file__).resolve().parents[1] / "supervise.py"

# The stand-in entrypoint: `<entrypoint> work|cad` runs the service the test asked for in $T/<name>.mode:
#   serve      writes its pid to $T/<name>.pid, starts a grandchild (sleep) and runs until SIGTERM
#   stubborn   like serve, but ignores SIGTERM
#   crash      prints a line and exits 3 at once
ENTRYPOINT = r"""#!/bin/bash
set -u
name="$1"; mode="$(cat "$T/$name.mode" 2>/dev/null || echo serve)"
echo "starting $name ($mode)"
echo "$BIZOMAT_SUPERVISED" > "$T/$name.supervised"
case "$mode" in
  crash) exit 3 ;;
  stubborn) exec python3 -c 'import os,signal,subprocess,sys,time; signal.signal(signal.SIGTERM, signal.SIG_IGN); c=subprocess.Popen(["sleep","600"]); open(sys.argv[1],"w").write("%d %d" % (os.getpid(), c.pid)); print("ready", flush=True); time.sleep(600)' "$T/$name.pid" ;;
  *) exec python3 -c 'import os,subprocess,sys,time; c=subprocess.Popen(["sleep","600"]); open(sys.argv[1],"w").write("%d %d" % (os.getpid(), c.pid)); print("ready", flush=True); time.sleep(600)' "$T/$name.pid" ;;
esac
"""


def alive(pid: int) -> bool:
    try:
        os.kill(pid, 0)
    except ProcessLookupError:
        return False
    try:  # a zombie is not alive
        return Path(f"/proc/{pid}/stat").read_text().split()[2] != "Z"
    except OSError:
        return False


class Supervised:
    def __init__(self, modes: dict[str, str], grace: float = 2):
        self.dir = tempfile.TemporaryDirectory()
        self.t = Path(self.dir.name)
        (self.t / "entrypoint").write_text(ENTRYPOINT)
        for name, mode in modes.items():
            (self.t / f"{name}.mode").write_text(mode)
        self.env = {**os.environ, "T": str(self.t), "BIZOMAT_ENTRYPOINT": str(self.t / "entrypoint"),
                    "BIZOMAT_SUPERVISE_STATE": str(self.t / "state.json"), "BIZOMAT_SUPERVISE_GRACE": str(grace)}
        self.log = open(self.t / "out.log", "wb")
        self.proc = subprocess.Popen([sys.executable, str(SUPERVISE), "run", "work", "cad"], env=self.env,
                                     stdout=self.log, stderr=subprocess.STDOUT)

    def output(self) -> str:
        return (self.t / "out.log").read_text()

    def status(self) -> dict:
        return json.loads((self.t / "state.json").read_text())["services"]

    def pids(self, name: str) -> tuple[int, int]:
        a, b = (self.t / f"{name}.pid").read_text().split()
        return int(a), int(b)

    def wait(self, cond, timeout: float = 20.0, what: str = ""):
        end = time.monotonic() + timeout
        while time.monotonic() < end:
            try:
                if cond():
                    return
            except (OSError, ValueError, KeyError):
                pass
            time.sleep(0.1)
        raise AssertionError(f"timed out waiting for {what}\n{self.output()}")

    def ctl(self, *args) -> subprocess.CompletedProcess:
        return subprocess.run([sys.executable, str(SUPERVISE), *args], env=self.env, capture_output=True, text=True)

    def close(self):
        if self.proc.poll() is None:
            self.proc.kill()
            self.proc.wait()
        self.log.close()
        self.dir.cleanup()


class SupervisorTests(unittest.TestCase):
    def start(self, **modes) -> Supervised:
        s = Supervised({"work": "serve", "cad": "serve", **modes})
        self.addCleanup(s.close)
        return s

    def test_both_start_with_their_own_name_and_prefixed_output(self):
        s = self.start()
        s.wait(lambda: s.status()["work"]["running"] and s.status()["cad"]["running"], what="both running")
        s.wait(lambda: "[work] ready" in s.output() and "[cad] ready" in s.output(), what="prefixed output")
        self.assertEqual((s.t / "work.supervised").read_text().strip(), "work")
        self.assertEqual((s.t / "cad.supervised").read_text().strip(), "cad")
        st = json.loads(s.ctl("status").stdout)
        self.assertEqual(st["services"]["work"]["starts"], 1)

    def test_a_crashing_service_restarts_alone_with_backoff(self):
        s = self.start(cad="crash")
        s.wait(lambda: s.status()["cad"]["starts"] >= 3, timeout=30, what="cad restarted twice")
        self.assertRegex(s.output(), r"cad ended \(exit code 3 after \d+ s\); starting it again in 1 s")
        self.assertRegex(s.output(), r"cad ended \(exit code 3 after \d+ s\); starting it again in 2 s")
        work_pid, _ = s.pids("work")
        self.assertTrue(alive(work_pid))
        self.assertEqual(s.status()["work"]["starts"], 1)

    def test_a_killed_service_takes_its_children_and_comes_back(self):
        s = self.start()
        s.wait(lambda: (s.t / "cad.pid").exists(), what="cad pid")
        cad, child = s.pids("cad")
        work, _ = s.pids("work")
        os.kill(cad, signal.SIGKILL)
        s.wait(lambda: not alive(child), what="cad's child stopped with it")
        s.wait(lambda: s.status()["cad"]["starts"] == 2 and s.status()["cad"]["running"], what="cad started again")
        self.assertTrue(alive(work))
        self.assertEqual(s.status()["work"]["starts"], 1)

    def test_restart_cad_restarts_only_cad(self):
        s = self.start()
        s.wait(lambda: (s.t / "cad.pid").exists() and (s.t / "work.pid").exists(), what="both pids")
        cad, cad_child = s.pids("cad")
        work, _ = s.pids("work")
        r = s.ctl("restart", "cad")
        self.assertEqual(r.returncode, 0, r.stderr)
        s.wait(lambda: s.status()["cad"]["starts"] == 2 and s.status()["cad"]["running"], what="cad restarted")
        self.assertFalse(alive(cad))
        self.assertFalse(alive(cad_child))
        self.assertTrue(alive(work))
        self.assertIn("restarting it now, as asked", s.output())

    def test_restart_work_restarts_only_work(self):
        s = self.start()
        s.wait(lambda: (s.t / "cad.pid").exists() and (s.t / "work.pid").exists(), what="both pids")
        cad, _ = s.pids("cad")
        self.assertEqual(s.ctl("restart", "work").returncode, 0)
        s.wait(lambda: s.status()["work"]["starts"] == 2 and s.status()["work"]["running"], what="work restarted")
        self.assertTrue(alive(cad))
        self.assertEqual(s.status()["cad"]["starts"], 1)

    def test_sigterm_stops_everything_and_exits_0(self):
        s = self.start()
        s.wait(lambda: (s.t / "cad.pid").exists() and (s.t / "work.pid").exists(), what="both pids")
        procs = [*s.pids("work"), *s.pids("cad")]
        t0 = time.monotonic()
        s.proc.send_signal(signal.SIGTERM)
        self.assertEqual(s.proc.wait(timeout=15), 0)
        self.assertLess(time.monotonic() - t0, 5)
        for p in procs:
            s.wait(lambda p=p: not alive(p), timeout=5, what=f"process {p} gone")
        self.assertIn("every service has stopped", s.output())

    def test_sigterm_kills_a_stubborn_service_after_the_grace_period(self):
        s = self.start(cad="stubborn")
        s.wait(lambda: (s.t / "cad.pid").exists() and "[cad] ready" in s.output(), what="cad pid")
        cad, child = s.pids("cad")
        t0 = time.monotonic()
        s.proc.send_signal(signal.SIGTERM)
        self.assertEqual(s.proc.wait(timeout=15), 0)
        self.assertGreaterEqual(time.monotonic() - t0, 1.5)
        s.wait(lambda: not alive(cad) and not alive(child), timeout=5, what="stubborn cad killed")
        self.assertIn("cad did not stop within 2 s: SIGKILL", s.output())

    def test_usage(self):
        bad = subprocess.run([sys.executable, str(SUPERVISE), "run", "work", "nope"], capture_output=True, text=True,
                             env={**os.environ, "BIZOMAT_ENTRYPOINT": "/bin/false"})
        self.assertEqual(bad.returncode, 64)
        none = subprocess.run([sys.executable, str(SUPERVISE), "status"], capture_output=True, text=True,
                              env={**os.environ, "BIZOMAT_SUPERVISE_STATE": "/nonexistent/state.json"})
        self.assertEqual(none.returncode, 1)


if __name__ == "__main__":
    unittest.main(verbosity=2)
