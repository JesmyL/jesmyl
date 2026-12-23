#!/usr/bin/env bash
set -euo pipefail
Host='jesmyl-magnitogorsk.ru'
Subdomain=''
RootDir="/var/www/$Host"
DbUser='postgres'
DbName='jesmyl'
DbPort='5432'
DbHost='127.0.0.1'
DbPassword=''

if ! command -v curl >/dev/null; then
  sudo apt update
  sudo apt install -y curl
fi

if ! command -v node >/dev/null; then
  nodesourceScript="$(mktemp)"
  curl -fsSL https://deb.nodesource.com/setup_lts.x -o "$nodesourceScript"
  sudo -E bash "$nodesourceScript"
  sudo apt install -y nodejs
fi

sudo mkdir -p "$RootDir" "$RootDir/apps/cm" "$RootDir/apps/index" "$RootDir/apps/q" "$RootDir/apps/q/blanks" "$RootDir/apps/storages/list" "$RootDir/down"
sudo chmod 755 "$RootDir"
Owner="${SUDO_USER:-${USER:?USER is not set}}"
sudo chown "$Owner:" "$RootDir"

EnvFile="$RootDir/.env.json"
if [ ! -f "$EnvFile" ]; then
  sudo tee "$EnvFile" > /dev/null <<EOF
{
  "DB_USER": "$DbUser",
  "DB_PASSWORD": "$DbPassword",
  "DB_NAME": "$DbName",
  "DB_PORT": "$DbPort",
  "DB_HOST": "$DbHost",
  "SECURE_KEY": "",
  "isProd": true,
  "subdomain": "$Subdomain",
  "VAPID_PUBLIC_KEY": "",
  "VAPID_PRIVATE_KEY": "",
  "VAPID_SUBJECT": ""
}
EOF
  if [ -z "$Subdomain" ]; then
    sudo sed -i '/"subdomain": ""/d' "$EnvFile"
  fi
fi
sudo chmod 600 "$EnvFile"
DbPassword="$(sudo node -p 'JSON.parse(require("fs").readFileSync(process.argv[1], "utf8")).DB_PASSWORD ?? ""' "$EnvFile")"

sudo apt update
sudo apt install -y postgresql postgresql-contrib certbot psmisc

sudo systemctl enable --now postgresql

if [ "$(sudo -u postgres psql -tAc "SELECT 1 FROM pg_database WHERE datname='$DbName'")" != '1' ]; then
  if [ -n "$DbPassword" ]; then
    sudo -u postgres psql -c "ALTER USER postgres WITH PASSWORD '$DbPassword';"
    sudo -u postgres psql -c "CREATE DATABASE $DbName OWNER $DbUser;"
    for pgHba in /etc/postgresql/*/main/pg_hba.conf; do
      grep -qxF 'host all all 127.0.0.1/32 md5' "$pgHba" || echo 'host all all 127.0.0.1/32 md5' | sudo tee -a "$pgHba" > /dev/null
      grep -qxF 'host all all ::1/128 md5' "$pgHba" || echo 'host all all ::1/128 md5' | sudo tee -a "$pgHba" > /dev/null
    done
    if [ "$DbPort" != '5432' ]; then
      sudo sed -i "s/#port = 5432/port = $DbPort/g" /etc/postgresql/*/main/postgresql.conf
      sudo sed -i "s/port = .*/port = $DbPort/g" /etc/postgresql/*/main/postgresql.conf
      sudo systemctl restart postgresql
    fi
    sudo systemctl restart postgresql
    echo 'postgres: database created and configured'
  else
    echo "Заполните поле DB_PASSWORD в файле $EnvFile"
  fi
else
  echo 'postgres: skipped, database already exists'
fi

UnitsChanged=0
tmpUnit="$(mktemp)"
cat > "$tmpUnit" <<EOF
[Unit]
Description=The Soki Service

[Service]
Restart=on-failure
RestartSec=5s
WorkingDirectory=$RootDir
ExecStart=node --max-old-space-size=450 $RootDir/back.index.cjs
StandardOutput=journal
StandardError=journal
LogRateLimitIntervalSec=30s
LogRateLimitBurst=1000
MemoryMax=550M
MemoryHigh=500M

[Install]
WantedBy=multi-user.target
EOF
if ! sudo cmp -s "$tmpUnit" /etc/systemd/system/jesmyl_soki.service 2>/dev/null; then
  sudo tee /etc/systemd/system/jesmyl_soki.service > /dev/null < "$tmpUnit"
  UnitsChanged=1
fi
rm -f "$tmpUnit"

tmpUnit="$(mktemp)"
cat > "$tmpUnit" <<EOF
[Unit]
Description=The Ssh Bridge Service
StartLimitIntervalSec=0

[Service]
Restart=always
RestartSec=5s
WorkingDirectory=$RootDir
ExecStart=node --max-old-space-size=250 $RootDir/ssh-bridge.index.cjs
StandardOutput=journal
StandardError=journal
LogRateLimitIntervalSec=30s
LogRateLimitBurst=1000
MemoryMax=250M
MemoryHigh=200M

[Install]
WantedBy=multi-user.target
EOF
if ! sudo cmp -s "$tmpUnit" /etc/systemd/system/jesmyl_ssh.service 2>/dev/null; then
  sudo tee /etc/systemd/system/jesmyl_ssh.service > /dev/null < "$tmpUnit"
  UnitsChanged=1
fi
rm -f "$tmpUnit"

if [ "$UnitsChanged" = '1' ]; then
  sudo systemctl daemon-reload
  sudo systemctl enable jesmyl_soki jesmyl_ssh
  sudo systemctl start jesmyl_soki 2>/dev/null || echo 'jesmyl_soki not started: back.index.cjs is not deployed yet'
  sudo systemctl start jesmyl_ssh 2>/dev/null || echo 'jesmyl_ssh not started: ssh-bridge.index.cjs is not deployed yet'
  echo 'systemd: units updated'
else
  echo 'systemd: skipped, units unchanged'
fi

tmpPkg="$(mktemp)"
cat > "$tmpPkg" <<EOF
{
  "name": "back",
  "version": "1.0.0",
  "description": "",
  "main": "index.js",
  "keywords": [],
  "author": "",
  "license": "ISC",
  "scripts": {
    "relog": "fuser -k 443/tcp & fuser -k 80/tcp & fuser -k 4446/tcp & node $RootDir/back.index.cjs",
    "re-start": "fuser -k 443/tcp & fuser -k 80/tcp & fuser -k 4446/tcp & systemctl restart jesmyl_soki",
    "ssh-restart": "fuser -k 8443/tcp & systemctl restart jesmyl_ssh",
    "re-status": "systemctl status jesmyl_soki"
  },
  "dependencies": {
    "ws": "^8.18.3",
    "postgres": "^3.4.9",
    "jsonwebtoken": "^9.0.2",
    "node-schedule": "^2.1.1",
    "web-push": "^3.6.7",
    "drizzle-orm": "^0.45.2",
    "drizzle-kit": "^0.31.10",
    "ssh2": "^1.17.0"
  }
}
EOF
if ! sudo cmp -s "$tmpPkg" "$RootDir/package.json" 2>/dev/null; then
  sudo tee "$RootDir/package.json" > /dev/null < "$tmpPkg"
  echo 'package.json: updated'
else
  echo 'package.json: unchanged'
fi
rm -f "$tmpPkg"

tmpPkg="$(mktemp)"
cat > "$tmpPkg" <<EOF
{
  "scripts": {
    "relog": "fuser -k 443/tcp & fuser -k 80/tcp & fuser -k 4446/tcp & node $RootDir/back.index.cjs",
    "re-start": "fuser -k 443/tcp & fuser -k 80/tcp & fuser -k 4446/tcp & systemctl restart jesmyl_soki",
    "ssh-restart": "fuser -k 8443/tcp & systemctl restart jesmyl_ssh",
    "re-status": "systemctl status jesmyl_soki"
  }
}
EOF
if ! sudo cmp -s "$tmpPkg" /package.json 2>/dev/null; then
  sudo tee /package.json > /dev/null < "$tmpPkg"
  echo '/package.json: updated'
else
  echo '/package.json: unchanged'
fi
rm -f "$tmpPkg"

if [ ! -d "$RootDir/node_modules" ]; then
  npm i --prefix "$RootDir"
fi

if ! swapon --show | grep -q '/swapfile'; then
  sudo fallocate -l 2G /swapfile
  sudo chmod 600 /swapfile
  sudo mkswap /swapfile
  sudo swapon /swapfile
  grep -qxF '/swapfile none swap sw 0 0' /etc/fstab || echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab > /dev/null
fi

tmpLogrotate="$(mktemp)"
cat > "$tmpLogrotate" <<'EOF'
/var/log/syslog
/var/log/mail.log
/var/log/kern.log
/var/log/auth.log
/var/log/user.log
/var/log/cron.log
{
  su root syslog
  size 50M
  rotate 2
  missingok
  notifempty
  compress
  delaycompress
  sharedscripts
  postrotate
    /usr/lib/rsyslog/rsyslog-rotate
  endscript
}
EOF
if ! sudo cmp -s "$tmpLogrotate" /etc/logrotate.d/rsyslog 2>/dev/null; then
  sudo tee /etc/logrotate.d/rsyslog > /dev/null < "$tmpLogrotate"
  sudo logrotate -f /etc/logrotate.d/rsyslog || true
  sudo sed -i 's/#SystemMaxUse=/SystemMaxUse=100M/g' /etc/systemd/journald.conf || true
  sudo sed -i 's/SystemMaxUse=.*/SystemMaxUse=100M/g' /etc/systemd/journald.conf || true
  sudo systemctl restart systemd-journald || true
  sudo journalctl --vacuum-size=100M || true
  echo 'logrotate: updated'
else
  echo 'logrotate: skipped, unchanged'
fi
rm -f "$tmpLogrotate"

if [ ! -f "/etc/letsencrypt/live/$Host/fullchain.pem" ]; then
  sudo certbot certonly --standalone --non-interactive --agree-tos --register-unsafely-without-email -d "$Host"
fi
if [ -n "$Subdomain" ] && [ ! -f "/etc/letsencrypt/live/$Subdomain.$Host/fullchain.pem" ]; then
  sudo certbot certonly --standalone --non-interactive --agree-tos --register-unsafely-without-email -d "$Subdomain.$Host"
fi

Crontab="$(crontab -l 2>/dev/null || true)"
if ! printf '%s\n' "$Crontab" | grep -qF 'certbot renew'; then
  printf '%s\n%s\n' "$Crontab" '0 3 * * 1 certbot renew --pre-hook "systemctl stop jesmyl_soki" --post-hook "systemctl start jesmyl_soki"' | crontab -
fi
Crontab="$(crontab -l 2>/dev/null || true)"
if ! printf '%s\n' "$Crontab" | grep -qF 'watchdog.index.cjs'; then
  printf '%s\n%s\n' "$Crontab" "4,14,24,34,44,54 * * * * node $RootDir/watchdog.index.cjs >> $RootDir/watchdog.log 2>&1" | crontab -
fi

nodeVersion="$(node -v)"
npmVersion="$(npm -v)"
echo "Server ready: node $nodeVersion, npm $npmVersion"
