#!/usr/bin/env bash
# One-time server setup for Dota2Analyzer on Ubuntu 24.04. Run as root:
#   curl -fsSL https://raw.githubusercontent.com/jakefish18/Dota2Analyzer/main/server/bootstrap.sh | bash
# Idempotent — safe to re-run. Assumes the `deploy` user already exists with
# the GitHub Actions public key in ~/.ssh/authorized_keys.
set -euo pipefail

APP_USER=deploy
APP_DIR=/home/$APP_USER/dota2analyzer
SERVICE=dota2analyzer

if [ "$(id -u)" -ne 0 ]; then
  echo "Run as root." >&2
  exit 1
fi

export DEBIAN_FRONTEND=noninteractive

# Node 22 LTS via NodeSource (Ubuntu's own nodejs is too old for Next 15)
if ! command -v node >/dev/null 2>&1 || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 20 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
fi

apt-get update -qq
apt-get install -y rsync nginx

# Deploy target, owned by the deploy user (rsync writes here)
install -d -o "$APP_USER" -g "$APP_USER" "$APP_DIR"

# systemd service — runs the Next.js standalone server on localhost:3000
cat > /etc/systemd/system/$SERVICE.service <<EOF
[Unit]
Description=Dota2Analyzer (Next.js)
After=network.target

[Service]
User=$APP_USER
WorkingDirectory=$APP_DIR
ExecStart=/usr/bin/node server.js
Environment=NODE_ENV=production
Environment=PORT=3000
Environment=HOSTNAME=127.0.0.1
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload
systemctl enable $SERVICE

# The deploy user may restart exactly this service and nothing else
echo "$APP_USER ALL=(root) NOPASSWD: /usr/bin/systemctl restart $SERVICE" > /etc/sudoers.d/$SERVICE-deploy
chmod 440 /etc/sudoers.d/$SERVICE-deploy

# nginx on :80 -> app on localhost:3000
cat > /etc/nginx/sites-available/$SERVICE <<'EOF'
server {
    listen 80 default_server;
    server_name _;
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
EOF
ln -sf /etc/nginx/sites-available/$SERVICE /etc/nginx/sites-enabled/$SERVICE
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl enable --now nginx
systemctl reload nginx

# Open the firewall if one is active
if command -v ufw >/dev/null 2>&1 && ufw status | grep -q "Status: active"; then
  ufw allow 80/tcp
fi

# Start the app if a deploy has already landed; otherwise the first
# pipeline run will start it via `systemctl restart`.
if [ -f "$APP_DIR/server.js" ]; then
  systemctl restart $SERVICE
fi

echo "Bootstrap complete."
