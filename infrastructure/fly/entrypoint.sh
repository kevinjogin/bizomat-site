#!/bin/bash
# BIZOMAT platform entrypoint: bizomat-entrypoint <proxy|web|work|cad|gate>
#
# One image runs four roles; each Fly process group starts it with its role (fly.toml [processes]).
# It runs as root only long enough to:
#   1. for work and cad: check that the role's volume is mounted at /data (else refuse to start: the data would
#      be lost when the Machine is replaced; BIZOMAT_ALLOW_EPHEMERAL=1 allows a throwaway run), and give the
#      role's own directory (/data/work, /data/cad) to the role's user;
#   2. build a CLEAN environment holding only the role's own settings. Fly secrets are environment variables of
#      EVERY Machine of the app, so without this the website would hold CAD Automation's secrets. The service
#      never sees the rest: it is started with `env -i` and the allow-list below;
#   3. read the role's secret files, if any: /data/<role>/.secrets/NAME (root-owned directory, mode 0700; each
#      file root-owned, mode 0600) becomes the setting NAME. These live only on the role's own volume, so other
#      Machines never see them: the stronger option for the work and cad secrets;
#   4. exec the service as the role's unprivileged user (bzproxy, bzweb, bzwork, bzcad) with setpriv:
#      no supplementary groups but its own, no capabilities, no-new-privs. It cannot read /proc/1/environ or
#      any root-owned process's environment, and cannot regain root.
#
# CAD Automation inside the work Machine (BIZOMAT_WORK_CAD=1, fly.website.toml; docs/ops/CAD-MCP-BIZOMAT-CONSOLIDATION.md):
# `work` does not start the ERP itself but the supervisor (infrastructure/fly/supervise.py, as root), which runs this
# script twice more, once per service, with BIZOMAT_SUPERVISED=work and BIZOMAT_SUPERVISED=cad: the ERP on port 8002
# with /data/work, CAD Automation on port 8081 with /data/cad, each as its own user with its own settings, restarted on
# its own. The cad role is refused on a Machine of another group unless it is that supervised child of a work Machine.
# An image without CAD Automation (target runtime-website) then runs the ERP alone, with a warning.
#
# Maintenance: when /data/.bizomat-maintenance exists (create it with `fly ssh console`), work and cad do not
# start; the Machine stays up for a restore (infrastructure/migrate). Remove the file and restart the Machine.
# /data/.bizomat-maintenance-cad puts CAD Automation alone in maintenance (its holding page) and leaves the ERP running:
# create or remove it, then `bizomat-supervise restart cad`.
# cad then answers with its holding page (infrastructure/fly/cad-holding.py: /healthz 200 with "ok": false, every
# other request 503 "back shortly"), so the router shows a clear answer and Fly's check does not hold up a deploy.
#
# cad waits for its data: CAD Automation has no server password (CADOS#11), and a server with no account that others
# can reach offers only its setup page, where the first visitor becomes the owner. So cad never starts the CAD server
# on a volume without CAD data (/data/cad/users.json or accounts.enabled): it answers with the holding page until
# `bizomat.ps1 move cad` has put the data there. BIZOMAT_CAD_ALLOW_EMPTY=1 starts it anyway (a new, empty platform,
# whose owner then creates the owner account at once).
#
# Settings each role receives (fly.toml [env], Fly secrets, or secret files):
#   all roles  FLY_APP_NAME FLY_MACHINE_ID FLY_ALLOC_ID FLY_REGION FLY_PUBLIC_IP FLY_PRIVATE_IP FLY_IMAGE_REF
#              FLY_MACHINE_VERSION FLY_PROCESS_GROUP FLY_VM_MEMORY_MB PRIMARY_REGION BIZOMAT_VERSION TZ
#   proxy      UPSTREAM_WEB UPSTREAM_WORK UPSTREAM_CAD BIZOMAT_PREVIEW_ROUTING PROXY_*
#   web        CF_ACCOUNT_ID CF_AI_TOKEN ANTHROPIC_API_KEY TURNSTILE_SECRET_KEY WEB_*
#   work       WORK_* ; and as the app's own names: APP_URL <- WORK_APP_URL, APP_NAME <- WORK_APP_NAME,
#              ENVIRONMENT <- WORK_ENVIRONMENT, ALLOW_SIGNUP <- WORK_ALLOW_SIGNUP,
#              SESSION_TTL_HOURS <- WORK_SESSION_TTL_HOURS, CANONICAL_URL <- WORK_CANONICAL_URL,
#              GOOGLE_CLIENT_ID <- WORK_GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET <- WORK_GOOGLE_CLIENT_SECRET,
#              BREVO_API_KEY BREVO_WEBHOOK_TOKEN EMAIL_PROVIDER EMAIL_FROM_NAME EMAIL_FROM_ADDRESS EMAIL_REPLY_TO
#              APP_BASE_URL EMAIL_DAILY_LIMIT EMAIL_CRITICAL_RESERVE EMAIL_SANDBOX <- the same names with WORK_,
#              ABR_GUID <- WORK_ABR_GUID, BIZOMAT_ID_CLIENTS <- WORK_BIZOMAT_ID_CLIENTS
#              (company accounts: the register lookup and BIZOMAT sign-in, docs/company/README.md);
#              a secret file may also carry any of these app names directly
#   cad        OPENSKETCH_* ; GOOGLE_CLIENT_ID <- CAD_GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET <- CAD_GOOGLE_CLIENT_SECRET;
#              BIZOMAT_ID_CLIENT_SECRET, BIZOMAT_ID_CLIENT_ID, BIZOMAT_ID_URL (CAD's BIZOMAT sign-in client, from its secret files)
#   gate       GATE_* (staging only: the password gate; refused outside an app named *-staging; staging retired 20 Nov 2026)
# The prefixed names keep the work and cad Google sign-in clients apart (both apps read GOOGLE_CLIENT_ID).
# Fixed by this script (not overridable): PORT, HOST, the data and static directories, *_TRUST_PROXY, PATH,
# HOME, LANG, NODE_ENV.
set -euo pipefail
umask 077

say() { printf 'bizomat-entrypoint: %s\n' "$*" >&2; }
die() {
  say "$*"
  exit 1
}

usage() {
  cat >&2 <<'EOF'
usage: bizomat-entrypoint <role>
  proxy   the edge proxy (port 8080): routes every BIZOMAT host to its backend
  web     the website (port 8003)
  work    BIZOMAT Project Management (port 8002, volume /data/work)
  cad     CAD Automation (port 8001, volume /data/cad; port 8081 inside a work Machine, BIZOMAT_WORK_CAD=1)
  gate    staging only: the password gate in front of the proxy (port 8080; infrastructure/preview/gate.mjs)
EOF
}

ROLE="${1:-}"
case "$ROLE" in
  proxy | web | work | cad | gate) ;;
  help | -h | --help | "")
    usage
    exit 64
    ;;
  *)
    usage
    die "unknown role '$ROLE'"
    ;;
esac

[ "$(id -u)" = 0 ] || die "start this as root: it gives the $ROLE service its own unprivileged user"

# CAD Automation co-located in the work Machine (see the top of this file)
cad_in_work() { [ "${BIZOMAT_WORK_CAD:-}" = 1 ]; }
SUPERVISED="${BIZOMAT_SUPERVISED:-}"
case "$SUPERVISED" in
  "" | work | cad) ;;
  *) die "BIZOMAT_SUPERVISED must be work or cad, not '$SUPERVISED'" ;;
esac
if [ -n "$SUPERVISED" ] && [ "$SUPERVISED" != "$ROLE" ]; then
  die "the supervisor started '$SUPERVISED' but this is '$ROLE'"
fi

# A Machine of one process group must never run another group's service (and get its volume or settings). The one
# exception: CAD Automation as the supervised child of a work Machine that runs it (BIZOMAT_WORK_CAD=1).
if [ -n "${FLY_PROCESS_GROUP:-}" ] && [ "$FLY_PROCESS_GROUP" != "$ROLE" ]; then
  if ! { [ "$ROLE" = cad ] && [ "$FLY_PROCESS_GROUP" = work ] && [ "$SUPERVISED" = cad ] && cad_in_work; }; then
    die "this Machine is in process group '$FLY_PROCESS_GROUP' but was asked to run '$ROLE'"
  fi
fi

# The gate was the staging app's front door (the app was retired on the owner's request, 20 Nov 2026). It never runs in production:
# only in a Fly app whose name ends in -staging, or outside Fly (a local test).
if [ "$ROLE" = gate ]; then
  case "${FLY_APP_NAME:-}" in
    "" | *-staging) ;;
    *) die "the gate role runs only in a staging app (FLY_APP_NAME ending in -staging), not in '${FLY_APP_NAME}'" ;;
  esac
fi

DATA=/data
case "$ROLE" in
  proxy | gate) RUN_USER=bzproxy ;;
  web) RUN_USER=bzweb ;;
  work) RUN_USER=bzwork ;;
  cad) RUN_USER=bzcad ;;
esac
# The Dockerfile target runtime-website has no CAD Automation in it (the image the Fly app bizomat deployed while the app
# cados served /cad). Only the target runtime (fly.website.toml since CAD moved into the work Machine, fly.toml, the
# local compose stack) can run the cad role.
if [ "$ROLE" = cad ] && [ ! -x /opt/cad/venv/bin/python ]; then
  die "this image has no CAD Automation (Dockerfile target runtime-website); build the target runtime for the cad role"
fi
# work with CAD Automation: hand over to the supervisor, which starts both services through this script
if [ "$ROLE" = work ] && [ -z "$SUPERVISED" ] && cad_in_work; then
  if [ -x /opt/cad/venv/bin/python ]; then
    say "BIZOMAT_WORK_CAD=1: starting the supervisor for work (port 8002) and cad (port 8081)"
    exec /usr/local/bin/python3 /usr/local/lib/bizomat/supervise.py run work cad
  fi
  say "WARNING: BIZOMAT_WORK_CAD=1 but this image has no CAD Automation (Dockerfile target runtime-website): the ERP starts alone and bizomat.ai/cad is not served here"
fi
RUN_UID="$(id -u "$RUN_USER")" || die "user $RUN_USER is missing from the image"
RUN_GID="$(id -g "$RUN_USER")"
ROLE_DIR="$DATA/$ROLE"
# CAD Automation's port: 8001 on a cad Machine of its own (fly.toml), 8081 beside the ERP in the work Machine
CAD_PORT=8001
if [ "$ROLE" = cad ] && [ "$SUPERVISED" = cad ]; then CAD_PORT=8081; fi

# ----------------------------------------------------------------------------------------------- volume

is_mounted() {
  if command -v mountpoint >/dev/null 2>&1; then
    mountpoint -q "$1"
  else
    awk -v d="$1" '$5 == d { found = 1 } END { exit !found }' /proc/self/mountinfo
  fi
}

prepare_volume() {
  if ! is_mounted "$DATA"; then
    if [ "${BIZOMAT_ALLOW_EPHEMERAL:-}" = 1 ]; then
      say "WARNING: $DATA is not a mounted volume; $ROLE data is lost when this Machine is replaced (BIZOMAT_ALLOW_EPHEMERAL=1)"
    else
      die "$DATA is not a mounted volume, so $ROLE will not start (its data would be lost). Mount the role's volume (fly.toml [[mounts]]), or set BIZOMAT_ALLOW_EPHEMERAL=1 for a throwaway run."
    fi
  fi
  mkdir -p "$DATA"
  chown root:root "$DATA"
  chmod 0755 "$DATA"
  # where restores are uploaded (fly ssh sftp put ... /data/incoming/...): root only
  install -d -o root -g root -m 0700 "$DATA/incoming"
  if [ -L "$ROLE_DIR" ]; then die "$ROLE_DIR is a symbolic link; refusing to use it"; fi
  install -d -o "$RUN_UID" -g "$RUN_GID" -m 0700 "$ROLE_DIR"
  chown "$RUN_UID:$RUN_GID" "$ROLE_DIR"
  chmod 0700 "$ROLE_DIR"
  # Anything not owned by the role (a restore copied in as root, an older layout): give it to the role.
  # find does not follow links and chown -h changes a link itself, never what it points to.
  find "$ROLE_DIR" -xdev -path "$ROLE_DIR/.secrets" -prune -o \
    \( ! -user "$RUN_UID" -o ! -group "$RUN_GID" \) -exec chown -h "$RUN_UID:$RUN_GID" {} +
  if [ -e "$ROLE_DIR/.secrets" ] || [ -L "$ROLE_DIR/.secrets" ]; then
    if [ -L "$ROLE_DIR/.secrets" ] || [ ! -d "$ROLE_DIR/.secrets" ]; then
      die "$ROLE_DIR/.secrets must be a directory, not a link or a file"
    fi
    chown root:root "$ROLE_DIR/.secrets"
    chmod 0700 "$ROLE_DIR/.secrets"
  fi
}

# cad only: the holding page instead of the CAD server (see the top of this file), in maintenance or waiting for data
HOLD=""
case "$ROLE" in
  work | cad)
    prepare_volume
    if [ "$ROLE" = cad ] && [ -e "$DATA/.bizomat-maintenance-cad" ]; then
      say "maintenance mode for CAD Automation alone: $DATA/.bizomat-maintenance-cad exists, so the CAD server is not started (holding page)."
      HOLD=maintenance
    elif [ -e "$DATA/.bizomat-maintenance" ]; then
      say "maintenance mode: $DATA/.bizomat-maintenance exists, so $ROLE is not started."
      say "Restore or inspect the data with 'fly ssh console', then remove the file and restart this Machine."
      if [ "$ROLE" = cad ]; then HOLD=maintenance; else exec sleep infinity; fi
    elif [ "$ROLE" = cad ] && [ ! -e "$ROLE_DIR/users.json" ] && [ ! -e "$ROLE_DIR/accounts.enabled" ]; then
      if [ "${BIZOMAT_CAD_ALLOW_EMPTY:-}" = 1 ]; then
        say "WARNING: $ROLE_DIR holds no CAD data; starting an empty CAD server (BIZOMAT_CAD_ALLOW_EMPTY=1): until an owner account exists, its first visitor can create it"
      else
        say "waiting for data: $ROLE_DIR holds no CAD data (no users.json), so the CAD server is not started."
        say "bizomat.ps1 move cad puts the data there (infrastructure/migrate/cad/README.md); until then this Machine answers with a holding page."
        HOLD=waiting-for-data
      fi
    fi
    ;;
esac

# ----------------------------------------------------------------------------------------------- environment

declare -A OUT=()
set_var() { OUT["$1"]="$2"; }
pass() {
  local n
  for n in "$@"; do
    if [[ -v $n ]]; then set_var "$n" "${!n}"; fi
  done
}
pass_prefix() {
  local p n
  for p in "$@"; do
    while IFS= read -r n; do
      if [[ $n == "$p"* ]]; then set_var "$n" "${!n}"; fi
    done < <(compgen -e)
  done
}
# map SOURCE TARGET [DEFAULT]: TARGET gets SOURCE's value, else DEFAULT (if given)
map() {
  if [[ -v $1 ]]; then
    set_var "$2" "${!1}"
  elif [ "$#" -ge 3 ]; then
    set_var "$2" "$3"
  fi
}

COMMON=(FLY_APP_NAME FLY_MACHINE_ID FLY_ALLOC_ID FLY_REGION FLY_PUBLIC_IP FLY_PRIVATE_IP FLY_IMAGE_REF
  FLY_MACHINE_VERSION FLY_PROCESS_GROUP FLY_VM_MEMORY_MB PRIMARY_REGION BIZOMAT_VERSION TZ)
pass "${COMMON[@]}"

VERSION="${BIZOMAT_VERSION:-dev}"
case "$ROLE" in
  proxy)
    EXACT=(UPSTREAM_WEB UPSTREAM_WORK UPSTREAM_CAD BIZOMAT_PREVIEW_ROUTING TASKS_REDIRECT_ORIGIN)
    PREFIXES=(PROXY_)
    pass "${EXACT[@]}"
    pass_prefix "${PREFIXES[@]}"
    ;;
  gate)
    # GATE_PORT GATE_HOST GATE_UPSTREAM GATE_PASSWORD GATE_PUBLIC_ORIGIN GATE_REALM; nothing of any other role's
    PREFIXES=(GATE_)
    pass_prefix "${PREFIXES[@]}"
    ;;
  web)
    EXACT=(CF_ACCOUNT_ID CF_AI_TOKEN ANTHROPIC_API_KEY TURNSTILE_SECRET_KEY)
    PREFIXES=(WEB_)
    pass "${EXACT[@]}"
    pass_prefix "${PREFIXES[@]}"
    map WEB_VERSION WEB_VERSION "$VERSION"
    # The new UI's flag (docs/ui/README.md): the website asks Project Management for it every minute over Fly's private
    # network, at the address the proxy uses. Only the address: nothing else of the proxy's or work's settings.
    map UPSTREAM_WORK WEB_UPSTREAM_WORK
    ;;
  work)
    EXACT=(APP_URL APP_NAME ENVIRONMENT ALLOW_SIGNUP SESSION_TTL_HOURS CANONICAL_URL GOOGLE_CLIENT_ID GOOGLE_CLIENT_SECRET
      BREVO_API_KEY BREVO_WEBHOOK_TOKEN EMAIL_PROVIDER EMAIL_FROM_NAME EMAIL_FROM_ADDRESS EMAIL_REPLY_TO APP_BASE_URL
      EMAIL_DAILY_LIMIT EMAIL_CRITICAL_RESERVE EMAIL_SANDBOX ABR_GUID COMPANIES_HOUSE_API_KEY BIZOMAT_ID_CLIENTS PLATFORM_ADMIN_BOOTSTRAP CAD_URL
      STRIPE_ENVIRONMENT STRIPE_SECRET_KEY STRIPE_PUBLISHABLE_KEY STRIPE_WEBHOOK_SECRET STRIPE_WEBHOOK_SECRET_PREVIOUS
      STRIPE_PRICE_SEAT_MONTHLY STRIPE_PRICE_SEAT_ANNUAL STRIPE_PRORATION STRIPE_AUTOMATIC_TAX STRIPE_GRACE_DAYS)
    PREFIXES=(WORK_)
    pass_prefix "${PREFIXES[@]}"
    map WORK_APP_URL APP_URL "https://bizomat.ai/tasks"
    map WORK_APP_NAME APP_NAME "BIZOMAT Project Management"
    map WORK_ENVIRONMENT ENVIRONMENT "production"
    map WORK_ALLOW_SIGNUP ALLOW_SIGNUP "false"
    map WORK_SESSION_TTL_HOURS SESSION_TTL_HOURS "72"
    map WORK_CANONICAL_URL CANONICAL_URL
    map WORK_GOOGLE_CLIENT_ID GOOGLE_CLIENT_ID
    map WORK_GOOGLE_CLIENT_SECRET GOOGLE_CLIENT_SECRET
    # Email through Brevo (apps/work docs/email/brevo-setup.md): Fly secrets WORK_BREVO_API_KEY and
    # WORK_BREVO_WEBHOOK_TOKEN, settings WORK_EMAIL_*; this role alone receives them, under the names the app reads.
    map WORK_BREVO_API_KEY BREVO_API_KEY
    map WORK_BREVO_WEBHOOK_TOKEN BREVO_WEBHOOK_TOKEN
    map WORK_EMAIL_PROVIDER EMAIL_PROVIDER
    map WORK_EMAIL_FROM_NAME EMAIL_FROM_NAME
    map WORK_EMAIL_FROM_ADDRESS EMAIL_FROM_ADDRESS
    map WORK_EMAIL_REPLY_TO EMAIL_REPLY_TO
    map WORK_APP_BASE_URL APP_BASE_URL
    map WORK_EMAIL_DAILY_LIMIT EMAIL_DAILY_LIMIT
    map WORK_EMAIL_CRITICAL_RESERVE EMAIL_CRITICAL_RESERVE
    map WORK_EMAIL_SANDBOX EMAIL_SANDBOX
    # Company accounts (docs/company/README.md): Fly secrets WORK_ABR_GUID (the Australian Business Register lookup) and
    # WORK_BIZOMAT_ID_CLIENTS (the applications allowed to use BIZOMAT sign-in), under the names the app reads.
    map WORK_ABR_GUID ABR_GUID
    # Registration checks in the United Kingdom (Stage 1, R6; docs/platform/verification.md): a free Companies House key.
    map WORK_COMPANIES_HOUSE_API_KEY COMPANIES_HOUSE_API_KEY
    # The first founder, only while there is none (Stage 1, R7; docs/platform/control-centre.md).
    map WORK_PLATFORM_ADMIN_BOOTSTRAP PLATFORM_ADMIN_BOOTSTRAP
    # CAD Automation's engine for the ERP's CAD module (docs/cad/README.md): its private address on Fly's network.
    map WORK_CAD_URL CAD_URL
    map WORK_BIZOMAT_ID_CLIENTS BIZOMAT_ID_CLIENTS
    # Billing (docs/billing/README.md): Fly secrets WORK_STRIPE_* under the names the app reads; this role alone gets
    # them. Billing stays off unless all the required ones are set and of one Stripe environment. STRIPE_API_BASE (a
    # local stand-in for Stripe) is never mapped here: it is for development and tests only.
    map WORK_STRIPE_ENVIRONMENT STRIPE_ENVIRONMENT
    map WORK_STRIPE_SECRET_KEY STRIPE_SECRET_KEY
    map WORK_STRIPE_PUBLISHABLE_KEY STRIPE_PUBLISHABLE_KEY
    map WORK_STRIPE_WEBHOOK_SECRET STRIPE_WEBHOOK_SECRET
    map WORK_STRIPE_WEBHOOK_SECRET_PREVIOUS STRIPE_WEBHOOK_SECRET_PREVIOUS
    map WORK_STRIPE_PRICE_SEAT_MONTHLY STRIPE_PRICE_SEAT_MONTHLY
    map WORK_STRIPE_PRICE_SEAT_ANNUAL STRIPE_PRICE_SEAT_ANNUAL
    map WORK_STRIPE_PRORATION STRIPE_PRORATION
    map WORK_STRIPE_AUTOMATIC_TAX STRIPE_AUTOMATIC_TAX
    map WORK_STRIPE_GRACE_DAYS STRIPE_GRACE_DAYS
    # Free mode (Stage 1, owner 19 Nov 2026): billing is locked unless WORK_BIZOMAT_BILLING_LOCK is "false", so a
    # configuration that forgets the setting can never open billing. A setting named BIZOMAT_BILLING_LOCK itself is not
    # read: only this mapping sets it.
    map WORK_BIZOMAT_BILLING_LOCK BIZOMAT_BILLING_LOCK "true"
    map WORK_VERSION WORK_VERSION "$VERSION"
    ;;
  cad)
    # BIZOMAT_ID_*: CAD's own client of BIZOMAT sign-in (the secret, from its volume's secret files after the move from
    # cados; this app holds only its SHA-256, for work). Never passed to any other role.
    EXACT=(GOOGLE_CLIENT_ID GOOGLE_CLIENT_SECRET BIZOMAT_ID_CLIENT_SECRET BIZOMAT_ID_CLIENT_ID BIZOMAT_ID_URL)
    PREFIXES=(OPENSKETCH_)
    pass_prefix "${PREFIXES[@]}"
    map CAD_GOOGLE_CLIENT_ID GOOGLE_CLIENT_ID
    map CAD_GOOGLE_CLIENT_SECRET GOOGLE_CLIENT_SECRET
    # /healthz reports the CADOS commit apps/cad is a copy of (apps/cad-source.json, in the image), so it says which
    # CAD code runs, as it did on the cados app; without the pin, the platform's version
    CAD_VERSION=""
    if [ -f /app/cad/cad-source.json ]; then
      CAD_VERSION="$(python3 -c 'import json, sys; c = json.load(open(sys.argv[1]))["commit"]; print(c[:7] if len(c) == 40 else "")' /app/cad/cad-source.json 2>/dev/null || true)"
    fi
    map OPENSKETCH_VERSION OPENSKETCH_VERSION "${CAD_VERSION:-$VERSION}"
    ;;
esac

allowed_name() {
  local n="$1" x
  [[ $n =~ ^[A-Z][A-Z0-9_]{0,127}$ ]] || return 1
  for x in "${EXACT[@]}"; do [ "$n" = "$x" ] && return 0; done
  for x in "${PREFIXES[@]}"; do [[ $n == "$x"* ]] && return 0; done
  return 1
}

load_secret_files() {
  local dir="$ROLE_DIR/.secrets" f name value
  [ -d "$dir" ] || return 0
  for f in "$dir"/*; do
    [ -e "$f" ] || [ -L "$f" ] || continue
    name="${f##*/}"
    if [ -L "$f" ] || [ ! -f "$f" ]; then
      say "secret file $name skipped: not a regular file"
      continue
    fi
    if [ "$(stat -c %u "$f")" != 0 ]; then
      say "secret file $name skipped: not owned by root"
      continue
    fi
    if ! allowed_name "$name"; then
      say "secret file $name skipped: not a setting of the $ROLE role"
      continue
    fi
    chmod 0600 "$f"
    value="$(cat -- "$f")"
    set_var "$name" "$value"
    say "setting $name read from the $ROLE volume"
  done
}
case "$ROLE" in work | cad) load_secret_files ;; esac

# The address to listen on: every interface, IPv6 and IPv4 ('::' is dual-stack for Node), or 0.0.0.0 where the
# kernel has no IPv6 (some local Docker hosts). Fly's private network is IPv6; Fly's health checks use IPv4.
listen_host() {
  if [ -n "${BIZOMAT_LISTEN_HOST:-}" ]; then
    printf '%s' "$BIZOMAT_LISTEN_HOST"
  elif python3 -c 'import socket; socket.socket(socket.AF_INET6).bind(("::", 0))' 2>/dev/null; then
    printf '::'
  else
    printf '0.0.0.0'
  fi
}

BASE_PATH=/usr/local/bin:/usr/bin:/bin
case "$ROLE" in
  proxy)
    WORKDIR=/app/proxy
    CMD=(/usr/local/bin/node /app/proxy/server.mjs)
    set_var NODE_ENV production
    set_var PATH "$BASE_PATH"
    if [ -z "${OUT[PROXY_HOST]:-}" ]; then set_var PROXY_HOST "$(listen_host)"; fi
    ;;
  gate)
    WORKDIR=/app/gate
    CMD=(/usr/local/bin/node /app/gate/gate.mjs)
    [ -f "${CMD[1]}" ] || die "${CMD[1]} is missing from this image"
    set_var NODE_ENV production
    set_var PATH "$BASE_PATH"
    if [ -z "${OUT[GATE_PORT]:-}" ]; then set_var GATE_PORT 8080; fi
    if [ -z "${OUT[GATE_HOST]:-}" ]; then set_var GATE_HOST "$(listen_host)"; fi
    # The gate itself refuses to start on a reachable address without GATE_PASSWORD; say why here too.
    [ -n "${OUT[GATE_PASSWORD]:-}" ] || die "the gate needs GATE_PASSWORD (a Fly secret of the staging app), so staging is never open to everyone"
    ;;
  web)
    WORKDIR=/app/web
    CMD=(/usr/local/bin/node /app/web/dist-server/server.mjs)
    [ -f "${CMD[1]}" ] || die "${CMD[1]} is missing from this image (npm run build:server did not run)"
    set_var NODE_ENV production
    set_var PATH "$BASE_PATH"
    set_var PORT 8003
    set_var HOST "$(listen_host)"
    set_var WEB_DIST_DIR /app/web/dist
    set_var WEB_TRUST_PROXY 1
    ;;
  work)
    WORKDIR=/app/work
    CMD=(/usr/local/bin/node /app/work/dist/node/server.mjs)
    [ -f "${CMD[1]}" ] || die "${CMD[1]} is missing from this image (npm run build:node did not run)"
    set_var NODE_ENV production
    set_var PATH "$BASE_PATH"
    set_var PORT 8002
    set_var HOST "$(listen_host)"
    set_var WORK_DATA_DIR "$ROLE_DIR"
    set_var WORK_STATIC_DIR /app/work/dist/client
    set_var WORK_TRUST_PROXY 1
    ;;
  cad)
    WORKDIR=/app/cad
    # --host ::: every address. The CAD server opens one dual-stack socket for it itself (opensketch/__main__.py
    # listen_sockets: IPv6 and IPv4, or IPv4 alone where the kernel has no IPv6), so the proxy's 6PN connections,
    # Fly's IPv4 checks and the supervisor's 127.0.0.1 probe all reach it. (asyncio alone would make '::' IPv6 only;
    # and '' now means 127.0.0.1 to the CAD server, so it must not be used here.)
    CMD=(/opt/cad/venv/bin/python -m opensketch --host "${BIZOMAT_CAD_HOST:-::}" --port "$CAD_PORT" --no-browser --supervise)
    # No server password: CAD Automation signs people in with accounts (CADOS#11). What keeps a server without accounts
    # from being claimed is the wait for data above. OPENSKETCH_PASSWORD, if a server still has it, only seeds the
    # owner's old private connector address, so it moves with the data (bizomat.ps1 move cad) and is not required.
    if [ -n "$HOLD" ]; then
      # the holding page, as the same unprivileged user, on the same port; it never reads /data
      CMD=(/usr/local/bin/python3 /usr/local/lib/bizomat/cad-holding.py "$HOLD" "$CAD_PORT")
    fi
    set_var PATH "/opt/cad/venv/bin:$BASE_PATH"
    set_var OPENSKETCH_DATA "$ROLE_DIR"
    # ClamAV's signatures (opensketch/evidencescan.py), on the Machine's own disk where the cad user can write them;
    # never on the volume (they are fetched again after a Machine replacement)
    if [ -z "${OUT[OPENSKETCH_CLAMAV_DB]:-}" ]; then set_var OPENSKETCH_CLAMAV_DB "/home/$RUN_USER/clamav"; fi
    set_var PYTHONUNBUFFERED 1
    set_var PYTHONDONTWRITEBYTECODE 1
    ;;
esac
set_var HOME "/home/$RUN_USER"
set_var USER "$RUN_USER"
set_var LOGNAME "$RUN_USER"
set_var LANG C.UTF-8

# ----------------------------------------------------------------------------------------------- hardening

# Fly's in-VM API socket (/.fly/api) acts for the Machine without a token. No service needs it; keep it
# root-only so a compromised service cannot use it. BIZOMAT_KEEP_FLY_API=1 leaves it as it is.
if [ -S /.fly/api ] && [ "${BIZOMAT_KEEP_FLY_API:-}" != 1 ]; then
  chmod 0600 /.fly/api 2>/dev/null || say "could not restrict /.fly/api (continuing)"
fi

CAPS=(--inh-caps=-all --bounding-set=-all)
if ! setpriv --inh-caps=-all --bounding-set=-all true 2>/dev/null; then
  say "cannot clear the capability bounding set here (no CAP_SETPCAP); continuing with no-new-privs only"
  CAPS=(--inh-caps=-all)
fi

ENV_ARGS=()
for k in "${!OUT[@]}"; do ENV_ARGS+=("$k=${OUT[$k]}"); done

say "starting $ROLE as $RUN_USER with ${#ENV_ARGS[@]} settings${SUPERVISED:+ (supervised)}"
cd "$WORKDIR"
exec /usr/bin/env -i "${ENV_ARGS[@]}" /usr/bin/setpriv --reuid="$RUN_UID" --regid="$RUN_GID" --init-groups \
  --no-new-privs "${CAPS[@]}" -- "${CMD[@]}"
