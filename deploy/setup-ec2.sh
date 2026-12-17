#!/usr/bin/env bash
# One-time setup for an Ubuntu 22.04/24.04 EC2 instance (both instance A and B).
# Usage: bash deploy/setup-ec2.sh <instance-name>   e.g. ec2-a
# Needs backend/.env present (or MONGO_URI and JWT_SECRET exported) before pm2 starts.
set -euo pipefail
NAME="${1:?pass an instance name, e.g. ec2-a}"
REPO_DIR="$(cd "$(dirname "$0")/.." && pwd)"

if ! command -v node >/dev/null || [ "$(node -v | cut -d. -f1)" != "v20" ]; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi
sudo apt-get install -y nginx apache2-utils
command -v pm2 >/dev/null || sudo npm install -g pm2

sudo cp "$REPO_DIR/deploy/nginx-hsc.conf" /etc/nginx/sites-available/hsc
sudo ln -sf /etc/nginx/sites-available/hsc /etc/nginx/sites-enabled/hsc
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx

cd "$REPO_DIR/backend"
npm ci --omit=dev
if [ ! -f .env ]; then
  : "${MONGO_URI:?export MONGO_URI or create backend/.env}" "${JWT_SECRET:?export JWT_SECRET}"
  printf 'MONGO_URI=%s\nJWT_SECRET=%s\nPORT=5001\n' "$MONGO_URI" "$JWT_SECRET" > .env
fi
grep -q '^INSTANCE_NAME=' .env && sed -i "s/^INSTANCE_NAME=.*/INSTANCE_NAME=$NAME/" .env || echo "INSTANCE_NAME=$NAME" >> .env

cd "$REPO_DIR/frontend"
npm ci
CI=false npm run build
sudo rm -rf /var/www/hsc && sudo mkdir -p /var/www/hsc && sudo cp -r build/. /var/www/hsc/

cd "$REPO_DIR"
pm2 delete hsc-backend || true
pm2 start deploy/ecosystem.config.js
pm2 save
sudo env PATH="$PATH" pm2 startup systemd -u "$USER" --hp "$HOME" >/dev/null
sleep 3
curl -fsS http://localhost/health && echo && pm2 status
