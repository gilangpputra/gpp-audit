# Pesantren OS — Deployment Guide

> Ubuntu 22.04 LTS · Local Server atau AWS EC2

---

## Arsitektur Produksi

```
Internet / Browser
       │
       ▼
   Nginx (:80 / :443)
   ├── /          → apps/portal  (static files)
   ├── /panel     → apps/panel   (static files)
   └── /api/*     → API Server   (:3001, Node.js/Hono)
                         │
                         ▼
                   PostgreSQL (:5432)
```

---

## Prasyarat

| Software   | Versi Minimum | Cek              |
| ---------- | ------------- | ---------------- |
| Node.js    | 20 LTS        | `node -v`        |
| npm        | 10+           | `npm -v`         |
| PostgreSQL | 15+           | `psql --version` |
| Nginx      | 1.18+         | `nginx -v`       |
| PM2        | 5+            | `pm2 -v`         |
| Git        | 2.x           | `git --version`  |

---

## Bagian 1 — Setup Server (Ubuntu)

### 1.1 Update sistem

```bash
sudo apt update && sudo apt upgrade -y
```

### 1.2 Install Node.js 20 LTS

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
node -v   # harus v20.x.x
```

### 1.3 Install PostgreSQL

```bash
sudo apt install -y postgresql postgresql-contrib
sudo systemctl enable postgresql
sudo systemctl start postgresql
```

### 1.4 Install Nginx

```bash
sudo apt install -y nginx
sudo systemctl enable nginx
sudo systemctl start nginx
```

### 1.5 Install PM2

```bash
sudo npm install -g pm2
pm2 startup   # ikuti instruksi yang muncul
```

---

## Bagian 2 — Setup Database

```bash
# Masuk ke PostgreSQL
sudo -u postgres psql

# Buat user dan database
CREATE USER pesantren_user WITH PASSWORD 'pesantren)S2026_DEV_';
CREATE DATABASE pesantren_os OWNER pesantren_user;
GRANT ALL PRIVILEGES ON DATABASE pesantren_os TO pesantren_user;
\q

```

host all pesantren_user 0.0.0.0/0 md5

Test koneksi:

```bash
psql -U pesantren_user -d pesantren_os -h localhost
```

---

## Bagian 3 — Clone & Install Dependencies

```bash
# Clone repo (ganti dengan repo URL kamu)
git clone https://github.com/username/pesantren-os.git /var/www/pesantren-os
cd /var/www/pesantren-os

# Install semua dependencies (monorepo)
npm install
```

---

## Bagian 4 — Konfigurasi Environment API

```bash
cd /var/www/pesantren-os/_brief/api
cp .env.example .env
nano .env
```

Isi `.env` dengan nilai produksi:

```env
# Database
DATABASE_URL=postgresql://pesantren_user:ganti_password_kuat_disini@localhost:5432/pesantren_os

# Server
PORT=3001
NODE_ENV=production

# CORS — sesuaikan dengan domain kamu
CORS_ORIGINS=https://yourdomain.com,https://panel.yourdomain.com

# JWT Secrets — generate masing-masing dengan:
# openssl rand -base64 64
JWT_SECRET_PLATFORM=isi_dengan_random_string_panjang
JWT_SECRET_STAF=isi_dengan_random_string_panjang
JWT_SECRET_CALON_SANTRI=isi_dengan_random_string_panjang
JWT_SECRET_ORTU=isi_dengan_random_string_panjang
JWT_SECRET_SANTRI=isi_dengan_random_string_panjang
JWT_SECRET_KARYAWAN=isi_dengan_random_string_panjang

# JWT Expiry
JWT_EXPIRY_PLATFORM=8h
JWT_EXPIRY_STAF=8h
JWT_EXPIRY_PORTAL=30d

# Platform Admin (first run only)
PLATFORM_ADMIN_EMAIL=admin@pesantren-os.com
PLATFORM_ADMIN_PASSWORD=ganti_segera_setelah_login_pertama
```

Generate JWT secret yang aman:

```bash
openssl rand -base64 64
# Jalankan 6x, satu untuk tiap JWT_SECRET_*
```

---

## Bagian 5 — Migrasi Database & Seed

```bash
cd /var/www/pesantren-os/_brief/api

# Jalankan migrasi schema
npm run db:migrate

# Seed platform admin (hanya pertama kali)
npm run seed:admin
```

---

## Bagian 6 — Build Frontend

```bash
cd /var/www/pesantren-os

# Build Portal (calon santri / publik)
npm run build:portal

# Build Panel (staf internal)
npm run build:panel

# Build Panel (staf internal)
npm run build:admin
```

Output build:

- Portal → `apps/portal/dist/`
- Panel → `apps/panel/dist/`
- Admin → `apps/admin/dist/`

---

## Bagian 7 — Build & Jalankan API dengan PM2

```bash
cd /var/www/pesantren-os/_brief/api

# Build TypeScript ke JavaScript
npm run build

# Jalankan API via PM2
pm2 start dist/index.js --name "pesantren-api" --env production

# Simpan konfigurasi PM2 agar auto-start saat reboot
pm2 save
```

Cek status:

```bash
pm2 status
pm2 logs pesantren-api
```

---

## Bagian 8 — Konfigurasi Nginx

### Opsi A: Satu Domain (`yourdomain.com`)

```bash
sudo nano /etc/nginx/sites-available/pesantren-os
```

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    # Portal (root)
    location / {
        root /var/www/pesantren-os/apps/portal/dist;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    # Panel (/panel)
    location /panel {
        alias /var/www/pesantren-os/apps/panel/dist;
        index index.html;
        try_files $uri $uri/ /panel/index.html;
    }

    # API proxy
    location /api/ {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # File uploads
    location /uploads/ {
        proxy_pass http://localhost:3001;
        proxy_set_header Host $host;
    }

    # Gzip
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml image/svg+xml;
}
```

### Opsi B: Subdomain Terpisah

```nginx
# Portal — yourdomain.com
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    root /var/www/pesantren-os/apps/portal/dist;
    index index.html;
    location / { try_files $uri $uri/ /index.html; }

    location /api/ {
        proxy_pass http://localhost:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    location /uploads/ {
        proxy_pass http://localhost:3001;
    }

    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;
}

# Panel — panel.yourdomain.com
server {
    listen 80;
    server_name panel.yourdomain.com;

    root /var/www/pesantren-os/apps/panel/dist;
    index index.html;
    location / { try_files $uri $uri/ /index.html; }

    location /api/ {
        proxy_pass http://localhost:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    location /uploads/ {
        proxy_pass http://localhost:3001;
    }

    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;
}
```

Aktifkan config:

```bash
sudo ln -s /etc/nginx/sites-available/pesantren-os /etc/nginx/sites-enabled/
sudo nginx -t          # validasi config
sudo systemctl reload nginx
```

---

## Bagian 9 — SSL dengan Let's Encrypt (HTTPS)

> Wajib untuk produksi. Gratis via Certbot.

```bash
sudo apt install -y certbot python3-certbot-nginx

# Ganti yourdomain.com dengan domain kamu
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Kalau pakai subdomain panel:
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com -d panel.yourdomain.com
```

Certbot otomatis update config Nginx dan set auto-renewal. Cek:

```bash
sudo certbot renew --dry-run
```

---

## Bagian 10 — Setup Firewall (AWS Security Group / UFW)

### UFW (Local / Non-AWS)

```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'   # port 80 + 443
sudo ufw enable
sudo ufw status
```

### AWS EC2 Security Group

Tambahkan Inbound Rules berikut di Security Group EC2:

| Type  | Protocol | Port | Source    |
| ----- | -------- | ---- | --------- |
| SSH   | TCP      | 22   | IP kamu   |
| HTTP  | TCP      | 80   | 0.0.0.0/0 |
| HTTPS | TCP      | 443  | 0.0.0.0/0 |

> Port 3001 (API) **jangan dibuka ke publik** — cukup diakses via Nginx proxy.

---

## Bagian 11 — Deployment Update (After Code Push)

Setiap kali ada update kode, jalankan script ini:

```bash
cd /var/www/pesantren-os

# Pull kode terbaru
git pull origin main

# Install dependencies baru (jika ada)
npm install

# Rebuild frontend
npm run build:portal
npm run build:panel

# Rebuild & restart API
cd _brief/api
npm run build
pm2 restart pesantren-api

# Reload Nginx (jika ada perubahan config)
sudo systemctl reload nginx
```

Atau buat script `deploy.sh` di root:

```bash
cat > /var/www/pesantren-os/deploy.sh << 'EOF'
#!/bin/bash
set -e
cd /var/www/pesantren-os
echo ">>> Pulling latest code..."
git pull origin main
echo ">>> Installing dependencies..."
npm install
echo ">>> Building frontend..."
npm run build:portal
npm run build:panel
echo ">>> Building & restarting API..."
cd _brief/api
npm run build
pm2 restart pesantren-api
echo ">>> Done! ✅"
EOF

chmod +x /var/www/pesantren-os/deploy.sh
```

Jalankan dengan: `./deploy.sh`

---

## Bagian 12 — Konfigurasi Khusus AWS EC2

### Instance yang Direkomendasikan

| Use Case       | Instance Type | RAM  | vCPU |
| -------------- | ------------- | ---- | ---- |
| Development    | t3.small      | 2 GB | 2    |
| Produksi Awal  | t3.medium     | 4 GB | 2    |
| Produksi Aktif | t3.large      | 8 GB | 2    |

### Elastic IP

Tambahkan Elastic IP agar IP server tidak berubah setelah restart:

1. EC2 Console → Elastic IPs → Allocate
2. Associate ke instance kamu

### Storage

- Minimal 20 GB gp3 untuk `/`
- Tambah volume EBS terpisah untuk uploads jika dibutuhkan

### Domain dengan Route 53

1. Beli domain atau transfer ke Route 53
2. Buat A Record → Elastic IP kamu
3. Tunggu propagasi DNS (max 48 jam, biasanya <30 menit)

---

## Bagian 13 — Monitoring & Log

```bash
# Monitor semua proses PM2
pm2 monit

# Log API real-time
pm2 logs pesantren-api --lines 100

# Log Nginx
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# PostgreSQL log
sudo tail -f /var/log/postgresql/postgresql-15-main.log
```

---

## Bagian 14 — Backup Database

```bash
# Manual backup
pg_dump -U pesantren_user -d pesantren_os > backup_$(date +%Y%m%d_%H%M%S).sql

# Restore
psql -U pesantren_user -d pesantren_os < backup_20260101_120000.sql
```

Cron otomatis harian (simpan 7 hari terakhir):

```bash
crontab -e
# Tambahkan baris ini:
0 2 * * * pg_dump -U pesantren_user pesantren_os > /var/backups/pesantren_$(date +\%Y\%m\%d).sql && find /var/backups -name "pesantren_*.sql" -mtime +7 -delete
```

---

## Checklist Deploy

```
□ Node.js 20 terinstall
□ PostgreSQL terinstall & running
□ Database & user PostgreSQL dibuat
□ .env API diisi lengkap dengan secret yang kuat
□ npm install sukses
□ db:migrate sukses
□ seed:admin sukses
□ npm run build:portal sukses
□ npm run build:panel sukses
□ API build sukses (npm run build di _brief/api)
□ PM2 menjalankan API (pm2 status → online)
□ Nginx config valid (nginx -t)
□ Nginx running & site aktif
□ Firewall: port 80/443 terbuka, 3001 tertutup ke publik
□ SSL/HTTPS aktif (Certbot)
□ Buka browser → domain berfungsi
□ Login panel → /login berfungsi
□ Login portal → /masuk berfungsi
□ Upload file berfungsi (/uploads)
□ Backup cron aktif
□ pm2 save (agar auto-start)
```

---

## Troubleshooting

### API tidak merespons

```bash
pm2 logs pesantren-api   # cek error
pm2 restart pesantren-api
```

### Nginx 502 Bad Gateway

```bash
# Pastikan API running
pm2 status
# Cek port
ss -tlnp | grep 3001
```

### Build gagal

```bash
# Pastikan di root monorepo
cd /var/www/pesantren-os
npm install   # pastikan node_modules lengkap
npm run build:panel   # lihat error output
```

### Database connection refused

```bash
sudo systemctl status postgresql
sudo systemctl start postgresql
# Cek DATABASE_URL di .env
```

### Izin file (Permission denied)

```bash
sudo chown -R $USER:$USER /var/www/pesantren-os
```

---

_Dokumen ini dibuat untuk Pesantren OS · Stack: React + Vite + Hono + Drizzle + PostgreSQL + Nginx + PM2_
