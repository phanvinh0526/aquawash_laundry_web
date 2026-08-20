#!/usr/bin/env bash
#
# AquaWash Kensington — VPS deployment script (no Docker)
#
# Deploys the app natively on a VPS: Node.js + systemd + nginx, no containers.
#
# Usage (from a cloned repo):
#   ./deploy-vps-no-docker/deploy.sh              # pull, build, deploy, restart
#   ./deploy-vps-no-docker/deploy.sh --install    # first-time: nginx + systemd + deploy
#   ./deploy-vps-no-docker/deploy.sh --certbot    # obtain TLS cert (run after --install, DNS ready)
#   ./deploy-vps-no-docker/deploy.sh --skip-deps  # skip npm ci in web root (package.json unchanged)
#
# Before first deploy with --install, edit deploy-vps-no-docker/aquawash_laundry_web.service and set:
#   RESEND_API_KEY, GOOGLE_MAPS_API_KEY, FROM_EMAIL, ADMIN_EMAIL

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

# --- Config (override via environment) ---
WEB_ROOT="${WEB_ROOT:-/var/www/aquawash_laundry_web}"
DOMAIN="${DOMAIN:-aquawashservices.com.au}"
SERVICE_NAME="${SERVICE_NAME:-aquawash_laundry_web}"
NODE_PORT="${NODE_PORT:-3000}"
GIT_REPO="${GIT_REPO:-https://github.com/phanvinh0526/aquawash_laundry_web.git}"
CLONE_DIR="${CLONE_DIR:-$HOME/aquawash_laundry_web}"

INSTALL=false
CERTBOT=false
SKIP_DEPS=false

usage() {
  sed -n '2,14p' "$0" | sed 's/^# \{0,1\}//'
  exit "${1:-0}"
}

for arg in "$@"; do
  case "$arg" in
    --install) INSTALL=true ;;
    --certbot) CERTBOT=true ;;
    --skip-deps) SKIP_DEPS=true ;;
    -h|--help) usage 0 ;;
    *) echo "Unknown option: $arg" >&2; usage 1 ;;
  esac
done

log() { printf '\n==> %s\n' "$*"; }
die() { echo "Error: $*" >&2; exit 1; }

run_root() {
  if [[ "${EUID:-$(id -u)}" -eq 0 ]]; then
    "$@"
  else
    sudo "$@"
  fi
}

require_cmd() {
  command -v "$1" >/dev/null 2>&1 || die "Missing required command: $1"
}

check_prerequisites() {
  log "Checking prerequisites"
  require_cmd git
  require_cmd npm
  require_cmd rsync
  require_cmd node

  local node_major
  node_major="$(node -p "process.versions.node.split('.')[0]")"
  if [[ "$node_major" -lt 22 ]]; then
    die "Node.js >= 22 required (found $(node -v))"
  fi

  # Resolve the absolute node path so the systemd unit doesn't rely on a
  # hardcoded /usr/bin/node (nvm/NodeSource install to different locations).
  NODE_BIN="$(command -v node)"
  [[ -x "$NODE_BIN" ]] || die "Could not resolve node executable path"
  log "Using node: $NODE_BIN ($(node -v))"

  if $INSTALL; then
    require_cmd nginx
    require_cmd systemctl
  fi
}

ensure_repo() {
  if [[ -d "$REPO_ROOT/.git" ]]; then
    log "Using repo at $REPO_ROOT"
    return
  fi

  if [[ -d "$CLONE_DIR/.git" ]]; then
    REPO_ROOT="$CLONE_DIR"
    log "Using repo at $REPO_ROOT"
    return
  fi

  log "Cloning repository to $CLONE_DIR"
  git clone "$GIT_REPO" "$CLONE_DIR"
  REPO_ROOT="$CLONE_DIR"
}

pull_and_build() {
  log "Pulling latest changes"
  cd "$REPO_ROOT"
  git pull --ff-only

  log "Installing dependencies and building"
  npm ci
  npm run build

  if [[ ! -f "$REPO_ROOT/dist/server/server.js" ]]; then
    die "Build failed: dist/server/server.js not found"
  fi
  if [[ ! -d "$REPO_ROOT/dist/client" ]]; then
    die "Build failed: dist/client not found"
  fi
}

deploy_artifacts() {
  log "Copying runtime files to $WEB_ROOT"
  run_root mkdir -p "$WEB_ROOT"

  # Sync the build output into WEB_ROOT/dist. The matching trailing slashes
  # copy the *contents* of dist/ into dist/ (preserving the dist/ level), and
  # --delete is scoped to dist/ only so node_modules is never touched.
  run_root rsync -av --delete "$REPO_ROOT/dist/" "$WEB_ROOT/dist/"

  # Copy the runtime entrypoint and manifests individually (no --delete here,
  # so production node_modules in WEB_ROOT is preserved).
  run_root cp "$REPO_ROOT/server.js" "$WEB_ROOT/server.js"
  run_root cp "$REPO_ROOT/package.json" "$WEB_ROOT/package.json"
  run_root cp "$REPO_ROOT/package-lock.json" "$WEB_ROOT/package-lock.json"

  [[ -f "$WEB_ROOT/dist/server/server.js" ]] || \
    die "Expected $WEB_ROOT/dist/server/server.js after copy — check build output"
}

install_prod_dependencies() {
  if $SKIP_DEPS; then
    log "Skipping production npm ci (--skip-deps)"
    return
  fi

  log "Installing production dependencies in $WEB_ROOT"
  cd "$WEB_ROOT"
  run_root npm ci --omit=dev
}

fix_permissions() {
  log "Setting ownership and permissions on $WEB_ROOT"
  run_root chown -R root:root "$WEB_ROOT"
  run_root find "$WEB_ROOT" -type d -exec chmod 755 {} +
  run_root find "$WEB_ROOT" -type f -exec chmod 644 {} +
  run_root setfacl -bR "$WEB_ROOT" 2>/dev/null || true
}

install_nginx() {
  local nginx_conf="$REPO_ROOT/deploy-vps-no-docker/nginx.conf"
  [[ -f "$nginx_conf" ]] || die "nginx config not found: $nginx_conf"

  log "Installing nginx site config"
  run_root cp "$nginx_conf" "/etc/nginx/sites-available/$SERVICE_NAME"
  run_root ln -sf "/etc/nginx/sites-available/$SERVICE_NAME" "/etc/nginx/sites-enabled/$SERVICE_NAME"
  run_root nginx -t
  run_root systemctl reload nginx
}

install_systemd() {
  local service_file="$REPO_ROOT/deploy-vps-no-docker/aquawash_laundry_web.service"
  local dest="/etc/systemd/system/${SERVICE_NAME}.service"

  [[ -f "$service_file" ]] || die "systemd unit not found: $service_file"

  if grep -q 're_xxxxxxxx' "$service_file" || grep -q 'your_google_maps_key' "$service_file"; then
    die "Edit $service_file and set RESEND_API_KEY and GOOGLE_MAPS_API_KEY before --install"
  fi

  log "Installing systemd unit to $dest"
  # Render the unit: point ExecStart at the detected node binary and align
  # all paths with the actual WEB_ROOT (preserving the secrets you edited in).
  local tmp_unit
  tmp_unit="$(mktemp)"
  sed -e "s#^ExecStart=/usr/bin/node #ExecStart=${NODE_BIN} #" \
      -e "s#/var/www/aquawash_laundry_web#${WEB_ROOT}#g" \
      "$service_file" > "$tmp_unit"

  echo "    ExecStart -> $(grep '^ExecStart=' "$tmp_unit")"
  run_root cp "$tmp_unit" "$dest"
  rm -f "$tmp_unit"

  run_root systemctl daemon-reload
  run_root systemctl enable "$SERVICE_NAME"
}

restart_app() {
  log "Restarting $SERVICE_NAME"
  run_root systemctl restart "$SERVICE_NAME"
  sleep 2
  run_root systemctl is-active --quiet "$SERVICE_NAME" || {
    run_root journalctl -xeu "$SERVICE_NAME" -n 40 --no-pager || true
    echo ""
    echo "Hint: if you see status=203/EXEC or 'unavailable resources', the ExecStart"
    echo "node path in /etc/systemd/system/${SERVICE_NAME}.service is wrong."
    echo "Re-run with --install to regenerate the unit (detected node: ${NODE_BIN:-unknown})."
    die "Service $SERVICE_NAME failed to start"
  }
}

run_certbot() {
  require_cmd certbot
  log "Obtaining TLS certificate for $DOMAIN"
  run_root certbot --nginx -d "$DOMAIN" -d "www.$DOMAIN"
  run_root nginx -t
  run_root systemctl reload nginx
}

verify_deployment() {
  log "Verifying deployment"
  run_root systemctl status "$SERVICE_NAME" --no-pager -l || true

  if command -v curl >/dev/null 2>&1; then
    local code
    code="$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:${NODE_PORT}/" || true)"
    if [[ "$code" == "200" ]]; then
      echo "Local health check: OK (HTTP $code on port $NODE_PORT)"
    else
      echo "Warning: local health check returned HTTP $code on port $NODE_PORT"
      run_root journalctl -u "$SERVICE_NAME" -n 20 --no-pager || true
    fi
  fi
}

main() {
  check_prerequisites
  ensure_repo
  pull_and_build
  deploy_artifacts
  install_prod_dependencies
  fix_permissions

  if $INSTALL; then
    install_nginx
    install_systemd
  fi

  if $CERTBOT; then
    run_certbot
  fi

  restart_app
  verify_deployment

  log "Deployment complete"
  echo "  Web root:  $WEB_ROOT"
  echo "  Service:   $SERVICE_NAME"
  echo "  Site:      https://$DOMAIN"
  if ! $INSTALL; then
    echo ""
    echo "If deploy-vps-no-docker/nginx.conf or deploy-vps-no-docker/aquawash_laundry_web.service changed, re-run with --install"
  fi
}

main
