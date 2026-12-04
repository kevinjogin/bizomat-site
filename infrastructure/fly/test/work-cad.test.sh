#!/bin/bash
# Tests of the work Machine with CAD Automation beside the ERP (BIZOMAT_WORK_CAD=1; docs/ops/CAD-MCP-BIZOMAT-CONSOLIDATION.md)
# in the built image (CI after the image build, or by hand). The image must be the target runtime (with CAD):
#   bash infrastructure/fly/test/work-cad.test.sh <image> [<runtime-website image>]
# Real services, throwaway values: the ERP's server on 8002, CAD Automation's holding page and then its server on 8081.
set -euo pipefail

IMAGE="${1:?usage: work-cad.test.sh <image> [<runtime-website image>]}"
WEBSITE_IMAGE="${2:-}"
NAME=bz-work-cad-test
VOL=bz-work-cad-test-data
passed=0
ok() {
  passed=$((passed + 1))
  printf 'work-cad: ok  %s\n' "$*"
}
bad() {
  printf 'work-cad: FAIL %s\n' "$*" >&2
  docker logs "$NAME" 2>&1 | tail -30 >&2 || true
  exit 1
}
cleanup() {
  docker rm -f "$NAME" >/dev/null 2>&1 || true
  docker volume rm "$VOL" >/dev/null 2>&1 || true
}
trap cleanup EXIT
cleanup
docker volume create "$VOL" >/dev/null

# what Fly gives the work Machine: fly.website.toml's [env] plus throwaway secrets of both services
APP_ENV=(-e FLY_APP_NAME=bizomat -e FLY_REGION=syd -e FLY_MACHINE_ID=m123 -e FLY_PROCESS_GROUP=work -e BIZOMAT_WORK_CAD=1
  -e WORK_APP_URL=https://example.test/tasks -e WORK_ENVIRONMENT=production -e WORK_ALLOW_SIGNUP=false
  -e WORK_BIZOMAT_BILLING_LOCK=true -e WORK_BREVO_API_KEY=throwaway-work-brevo -e WORK_CAD_URL=http://cados.internal:8080
  -e OPENSKETCH_PUBLIC_URL=https://bizomat.ai/cad -e OPENSKETCH_REDIRECT_HOSTS=cados.fly.dev -e OPENSKETCH_KEY_SECRET=throwaway-cad-key
  -e CAD_GOOGLE_CLIENT_SECRET=throwaway-cad-google -e CF_AI_TOKEN=throwaway-web-token -e UPSTREAM_CAD=http://cados.internal:8080)
in_box() { docker exec "$NAME" "$@"; }
# what a service holds, as root with ptrace (environ of another user's process)
env_of() { docker exec --privileged "$NAME" sh -c "tr '\\0' '\\n' < /proc/\$(pgrep -u $1 -o)/environ"; }
health() { docker exec "$NAME" python3 -c 'import sys, urllib.request
try: print(urllib.request.urlopen(sys.argv[1], timeout=3).read().decode())
except Exception as e: print("ERR", e)' "$1"; }
# the ERP answering, CAD's server answering (with its data), CAD's holding page for a reason
erp_up() { [[ "$(health http://127.0.0.1:8002/api/health)" == *'"ok"'* ]]; }
cad_up() { [[ "$(health http://127.0.0.1:8081/healthz)" == *'"ok": true'* || "$(health http://127.0.0.1:8081/healthz)" == *'"ok":true'* ]]; }
cad_holding() { [[ "$(health http://127.0.0.1:8081/healthz)" == *"\"$1\""* ]]; }
wait_for() { for _ in $(seq 1 90); do if "$@"; then return 0; fi; sleep 1; done; return 1; }
supervised() { in_box bizomat-supervise status | python3 -c 'import json,sys; s=json.load(sys.stdin)["services"][sys.argv[1]]; print(s["starts"], s["pid"], s["running"])' "$1"; }

# refusals: the cad role on a work Machine only as the supervised child, and only with BIZOMAT_WORK_CAD=1
set +e
docker run --rm -e FLY_PROCESS_GROUP=work "$IMAGE" /usr/local/bin/bizomat-entrypoint cad >/dev/null 2>&1
[ "$?" = 1 ] || bad "cad started on a work Machine without the supervisor"
docker run --rm -e FLY_PROCESS_GROUP=work -e BIZOMAT_SUPERVISED=cad "$IMAGE" /usr/local/bin/bizomat-entrypoint cad >/dev/null 2>&1
[ "$?" = 1 ] || bad "cad started as a child without BIZOMAT_WORK_CAD=1"
docker run --rm -e FLY_PROCESS_GROUP=web -e BIZOMAT_WORK_CAD=1 -e BIZOMAT_SUPERVISED=cad "$IMAGE" /usr/local/bin/bizomat-entrypoint cad >/dev/null 2>&1
[ "$?" = 1 ] || bad "cad started on a web Machine"
docker run --rm -e FLY_PROCESS_GROUP=work -e BIZOMAT_WORK_CAD=1 -e BIZOMAT_SUPERVISED=work "$IMAGE" /usr/local/bin/bizomat-entrypoint cad >/dev/null 2>&1
[ "$?" = 1 ] || bad "a child started as another service than it was asked"
set -e
ok "the cad role runs on a work Machine only as its supervised child with BIZOMAT_WORK_CAD=1"

docker run -d --name "$NAME" "${APP_ENV[@]}" -v "$VOL:/data" "$IMAGE" /usr/local/bin/bizomat-entrypoint work >/dev/null
wait_for erp_up || bad "the ERP did not answer on 8002"
wait_for cad_holding waiting-for-data || bad "CAD Automation's holding page did not answer on 8081"
ok "both services start: the ERP on 8002, CAD Automation's holding page on 8081 (no CAD data yet)"

[ "$(in_box stat -c '%U %a' /data/work)" = "bzwork 700" ] || bad "/data/work's owner or mode"
[ "$(in_box stat -c '%U %a' /data/cad)" = "bzcad 700" ] || bad "/data/cad's owner or mode"
env_of bzwork >/tmp/work.env
env_of bzcad >/tmp/cad.env
grep -q '^BREVO_API_KEY=throwaway-work-brevo$' /tmp/work.env || bad "the ERP lost its setting"
grep -q '^OPENSKETCH_KEY_SECRET=throwaway-cad-key$' /tmp/cad.env || bad "CAD lost its key secret"
grep -q '^GOOGLE_CLIENT_SECRET=throwaway-cad-google$' /tmp/cad.env || bad "CAD lost its Google secret"
grep -q '^OPENSKETCH_DATA=/data/cad$' /tmp/cad.env || bad "CAD's data folder is not /data/cad"
if grep -qE 'throwaway-cad|OPENSKETCH_|UPSTREAM_|CF_AI' /tmp/work.env; then bad "the ERP holds CAD's or another role's settings"; fi
if grep -qE 'throwaway-work|WORK_|BREVO|CF_AI|UPSTREAM_' /tmp/cad.env; then bad "CAD holds the ERP's or another role's settings"; fi
rm -f /tmp/work.env /tmp/cad.env
ok "each service runs as its own user with only its own settings and folder (bzwork /data/work, bzcad /data/cad, 0700)"

# CAD data (a throwaway owner account, made by CAD Automation's own code), then CAD restarted alone
docker exec -u bzcad -e OPENSKETCH_DATA=/data/cad -e OPENSKETCH_PUBLIC_URL=https://bizomat.ai/cad -e HOME=/home/bzcad -w /app/cad "$NAME" \
  /opt/cad/venv/bin/python -c "from opensketch import accounts; accounts.create_owner('owner@example.test', 'Owner', 'throwaway-Passw0rd-123')" ||
  bad "could not make the test account"
read -r w_starts w_pid _ <<<"$(supervised work)"
in_box bizomat-supervise restart cad >/dev/null 2>&1 || bad "bizomat-supervise restart cad"
wait_for cad_up || bad "the CAD server did not start with its data"
[ "$(supervised work)" = "$w_starts $w_pid True" ] || bad "restarting CAD restarted the ERP"
ok "with data, CAD Automation's server starts on 8081 after 'bizomat-supervise restart cad'; the ERP is not restarted"

# CAD alone in maintenance, the ERP running
in_box touch /data/.bizomat-maintenance-cad
in_box bizomat-supervise restart cad >/dev/null 2>&1
wait_for cad_holding maintenance || bad "CAD did not go into maintenance"
erp_up || bad "the ERP stopped while CAD was in maintenance"
in_box rm /data/.bizomat-maintenance-cad
in_box bizomat-supervise restart cad >/dev/null 2>&1
wait_for cad_up || bad "CAD did not come back after maintenance"
ok "/data/.bizomat-maintenance-cad holds CAD Automation alone (holding page) while the ERP keeps answering"

# one service failing never stops the other
in_box pkill -9 -f /app/work/dist/node/server.mjs
cad_up || bad "CAD stopped with the ERP"
wait_for erp_up || bad "the ERP was not restarted"
in_box pkill -9 -f 'opensketch'
erp_up || bad "the ERP stopped with CAD"
wait_for cad_up || bad "CAD was not restarted"
ok "either service killed is started again by itself; the other keeps answering"

# SIGTERM (a Machine stop or replacement): both stop cleanly, inside Fly's kill_timeout of 15 s
t0=$(date +%s)
docker stop -t 15 "$NAME" >/dev/null
[ $(($(date +%s) - t0)) -lt 14 ] || bad "the stop took the whole kill_timeout"
[ "$(docker inspect -f '{{.State.ExitCode}}' "$NAME")" = 0 ] || bad "the supervisor did not exit 0 on SIGTERM"
docker logs "$NAME" 2>&1 | grep -q 'every service has stopped' || bad "no clean stop in the log"
ok "SIGTERM stops both services and exits 0 well inside kill_timeout"

# persistence: a Machine restart keeps CAD's data and accounts
docker start "$NAME" >/dev/null
wait_for cad_up || bad "CAD did not start with its data after a restart"
wait_for erp_up || bad "the ERP did not start after a restart"
ok "after a restart both answer, CAD Automation with its data (no holding page)"

if [ -n "$WEBSITE_IMAGE" ]; then
  out="$(docker run --rm -e FLY_PROCESS_GROUP=work -e BIZOMAT_WORK_CAD=1 -e BIZOMAT_ALLOW_EPHEMERAL=1 --entrypoint /bin/bash "$WEBSITE_IMAGE" \
    -c 'timeout 10 /usr/local/bin/bizomat-entrypoint work 2>&1 | head -3' || true)"
  grep -q 'the ERP starts alone' <<<"$out" || bad "an image without CAD did not fall back to the ERP alone: $out"
  ok "an image without CAD Automation (runtime-website) runs the ERP alone, with a warning"
fi

echo "work-cad: all $passed checks passed"
