"""Checks of the Fly configs the platform depends on (CI, the proxy job; Python 3.11+, no packages):

    python3 infrastructure/fly/test/check-config.py fly.toml fly.website.toml

For each file: the app is bizomat; the only public service is on the proxy group (a service on another group would
be exposed on the app's addresses); every group has a Machine size, a restart policy and a check; work and cad each
have exactly one volume of their own at /data (a Machine's volume is never shared); CAD Automation's address is
https://bizomat.ai/cad; UPSTREAM_CAD is either the old cados app or this app's cad group (bizomat.ps1 move cad switches
the running router; the file follows in a pull request, and bizomat.ps1 deploy website refuses while they differ).

fly.website.toml is what production runs (9 Nov 2026): the groups proxy, web and work only and the volume work_data.
CAD Automation is either the separate app cados or, since the consolidation (3 Dec 2026;
docs/ops/CAD-MCP-BIZOMAT-CONSOLIDATION.md), a service inside the work Machine (BIZOMAT_WORK_CAD = "1", port 8081, never
a group of its own). Then the image must contain CAD Automation (build-target runtime), the work group needs a check
on 8081 and at least 2 GB (measured: about 0.9 GB idle for both services, about 0.7 GB more per CAD job), and
UPSTREAM_CAD and WORK_CAD_URL are each either cados or the work Machine's 8081. fly.toml, the single-app plan that is
not deployed, keeps the four groups.
The staging app (fly.staging.toml) was retired on the owner's request (20 Nov 2026: no extra apps).
"""

from __future__ import annotations

import sys
import tomllib

CADOS = "http://cados.internal:8080"
CAD_GROUP = "http://cad.process.bizomat.internal:8001"
WORK_CAD = "http://work.process.bizomat.internal:8081"
WORK_CAD_MIN_MB = 2048
GROUPS = {"proxy", "web", "work", "cad"}
VOLUMES = {"work": "work_data", "cad": "cad_data"}
# Production (the Fly app bizomat as it runs): CAD Automation is the separate app cados.
PRODUCTION = "fly.website.toml"
PRODUCTION_GROUPS = {"proxy", "web", "work"}


def check(path: str) -> list[str]:
    with open(path, "rb") as fh:
        c = tomllib.load(fh)
    bad: list[str] = []
    if c.get("app") != "bizomat":
        bad.append("app is not bizomat")
    production = path.replace("\\", "/").rsplit("/", 1)[-1] == PRODUCTION
    expected = PRODUCTION_GROUPS if production else GROUPS
    groups = set(c.get("processes", {}))
    if groups != expected:
        bad.append(f"process groups {sorted(groups)}, expected {sorted(expected)}")
    if "services" in c:
        bad.append("[[services]] would be public on every group: only [http_service] on proxy")
    if c.get("http_service", {}).get("processes") != ["proxy"]:
        bad.append("[http_service] must be on the proxy group only")
    env = c.get("env", {})
    cad_in_work = env.get("BIZOMAT_WORK_CAD") == "1"
    if production:
        for name in ("UPSTREAM_CAD", "WORK_CAD_URL"):
            if env.get(name) not in (CADOS, WORK_CAD):
                bad.append(f"{name} is {env.get(name)!r}: the cados app ({CADOS}) or CAD Automation in the work Machine ({WORK_CAD})")
            elif env.get(name) == WORK_CAD and not cad_in_work:
                bad.append(f"{name} points at the work Machine's CAD Automation, but BIZOMAT_WORK_CAD is not \"1\"")
        if cad_in_work:
            if c.get("build", {}).get("build-target") != "runtime":
                bad.append("BIZOMAT_WORK_CAD = \"1\" needs the image with CAD Automation: [build] build-target = \"runtime\"")
            if not any(k.get("port") == 8081 and k.get("processes") == ["work"] for k in c.get("checks", {}).values()):
                bad.append("BIZOMAT_WORK_CAD = \"1\": the work group needs a check on port 8081 (CAD Automation)")
            work_vm = [v for v in c.get("vm", []) if v.get("processes") == ["work"]]
            mem = str(work_vm[0].get("memory", "")).lower() if work_vm else ""
            mb = int(mem[:-2]) * (1024 if mem.endswith("gb") else 1) if mem[:-2].isdigit() and mem[-2:] in ("gb", "mb") else 0
            if mb < WORK_CAD_MIN_MB:
                bad.append(f"BIZOMAT_WORK_CAD = \"1\": the work Machine needs at least {WORK_CAD_MIN_MB} MB (it has {mem or 'none'})")
    elif env.get("UPSTREAM_CAD") not in (CADOS, CAD_GROUP):
        bad.append(f"UPSTREAM_CAD is {env.get('UPSTREAM_CAD')!r}: the cados app ({CADOS}) or the cad group ({CAD_GROUP})")
    origin = "https://kevos.com" if env.get("PROXY_PRIMARY_HOST") == "kevos.com" else "https://bizomat.ai"
    if env.get("OPENSKETCH_PUBLIC_URL") != origin + "/cad":
        bad.append("OPENSKETCH_PUBLIC_URL must match the primary host and /cad mount")
    if origin == "https://kevos.com" and env.get("OPENSKETCH_MCP_URL") != origin + "/cad/mcp":
        bad.append("The CAD connector must be https://kevos.com/cad/mcp")
    if not env.get("UPSTREAM_WORK", "").startswith("http://work.process.bizomat.internal:"):
        bad.append("UPSTREAM_WORK must be the work group")
    checked = {g for k in c.get("checks", {}).values() for g in k.get("processes", [])}
    sized = {g for v in c.get("vm", []) for g in v.get("processes", [])}
    restarted = {g for r in c.get("restart", []) for g in r.get("processes", []) if r.get("policy") == "always"}
    for g in sorted(groups):
        if g not in checked:
            bad.append(f"no check for the {g} group")
        if g not in sized:
            bad.append(f"no [[vm]] size for the {g} group")
    for g in sorted({"work", "cad"} & expected):
        if g not in restarted:
            bad.append(f"the {g} group has no [[restart]] policy always")
    mounts = c.get("mounts", [])
    for g, source in VOLUMES.items():
        if g not in expected:
            if any(g in m.get("processes", []) or m.get("source") == source for m in mounts):
                bad.append(f"the volume {source} of the {g} group is not part of this configuration")
            continue
        mine = [m for m in mounts if g in m.get("processes", [])]
        if len(mine) != 1 or mine[0].get("source") != source or mine[0].get("destination") != "/data" or mine[0].get("processes") != [g]:
            bad.append(f"the {g} group needs exactly one volume {source} at /data, of its own")
    if len({m.get("source") for m in mounts}) != len(mounts):
        bad.append("two groups share a volume name")
    cad_vm = [v for v in c.get("vm", []) if v.get("processes") == ["cad"]]
    if "cad" in expected and (not cad_vm or cad_vm[0].get("size") != "performance-1x" or cad_vm[0].get("memory") != "2gb"):
        bad.append("cad keeps the cados Machine's size: performance-1x, 2gb")
    if "cad" not in expected and cad_vm:
        bad.append("a [[vm]] for the cad group, which this configuration does not run")
    return bad


def main(argv: list[str]) -> int:
    if len(argv) < 2:
        print(__doc__.strip(), file=sys.stderr)
        return 64
    failed = False
    for path in argv[1:]:
        problems = check(path)
        for p in problems:
            print(f"{path}: {p}", file=sys.stderr)
        if problems:
            failed = True
        else:
            print(f"{path} ok")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
