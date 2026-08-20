# Native VPS deployment

This deployment runs AquaWash Kensington directly on a VPS with Node.js, systemd, nginx, and certbot.

## Prerequisites

- Node.js 22+, npm, git, rsync, nginx, systemd, and certbot
- DNS for `aquawashservices.com.au` and `www.aquawashservices.com.au` pointing to the VPS
- A private-repository deployment key or other GitHub authentication on the VPS

## First installation

```bash
git clone https://github.com/phanvinh0526/aquawash_laundry_web.git ~/aquawash_laundry_web
cd ~/aquawash_laundry_web
```

Set production credentials in `deploy-vps-no-docker/aquawash_laundry_web.service`, then install:

```bash
./deploy-vps-no-docker/deploy.sh --install
./deploy-vps-no-docker/deploy.sh --certbot
```

The script installs the systemd unit, proxies the application through nginx, requests a certificate for the apex and `www` domains, and deploys the built application to `/var/www/aquawash_laundry_web`.

## Redeploy

```bash
cd ~/aquawash_laundry_web
./deploy-vps-no-docker/deploy.sh
```

Use `--skip-deps` only when `package.json` and `package-lock.json` have not changed.

## Configuration

Override the script defaults with `WEB_ROOT`, `DOMAIN`, `SERVICE_NAME`, `NODE_PORT`, `GIT_REPO`, and `CLONE_DIR`. The defaults target `aquawashservices.com.au` and the `aquawash_laundry_web` systemd service.
