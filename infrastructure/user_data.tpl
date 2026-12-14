#!/bin/bash
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive

# Install server dependencies
apt-get update -y
apt-get install -y git curl nginx python3.14-venv xz-utils

# Install Node.js
cd /tmp
NODE_FILE=node-v22.24.0-linux-x64.tar.xz
curl -fsSLO "https://nodejs.org/dist/v22.24.0/$NODE_FILE"
curl -fsSLO https://nodejs.org/dist/v22.24.0/SHASUMS256.txt
grep " $NODE_FILE$" SHASUMS256.txt | sha256sum -c -
tar -xJf "$NODE_FILE" -C /usr/local --strip-components=1

# Clone the application
install -d -o ubuntu -g ubuntu /opt/hermestrip /var/lib/hermestrip
runuser -u ubuntu -- git clone \
    https://github.com/DReX97/HermesTrip.git /opt/hermestrip

cd /opt/hermestrip
runuser -u ubuntu -- git checkout "${release_sha}"

# Configure the Python backend
cd backend
runuser -u ubuntu -- python3.14 -m venv .venv
runuser -u ubuntu -- .venv/bin/pip install -r requirements.txt

# Build the React frontend
cd ../frontend
runuser -u ubuntu -- npm ci
runuser -u ubuntu -- npm run build

# Configure FastAPI as a system service
cat > /etc/systemd/system/hermestrip.service <<'EOF'
[Unit]
Description=HermesTrip Backend
After=network.target

[Service]
User=ubuntu
WorkingDirectory=/opt/hermestrip/backend
Environment=HERMESTRIP_DB_PATH=/var/lib/hermestrip/hermestrip.db
ExecStart=/opt/hermestrip/backend/.venv/bin/uvicorn main:app --host 127.0.0.1 --port 8000 --root-path /api
Restart=on-failure

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable --now hermestrip

# Configure Nginx
cat > /etc/nginx/sites-available/default <<'EOF'
server {
    listen ${app_port};
    server_name _;

    root /opt/hermestrip/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:8000/;
        proxy_set_header Host $host;
        add_header Cache-Control "no-store" always;
    }
}
EOF

nginx -t
systemctl enable nginx
systemctl restart nginx
