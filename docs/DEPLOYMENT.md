# Production Deployment & Operations Guide
## Nav Jyoti Sr. Sec. School — Official Production Website

This guide provides step-by-step procedures to deploy the website and administrative system to a production server (Ubuntu 22.04 / 24.04 LTS, Docker, Railway, or VPS).

---

### 1. Architecture Overview

- **Frontend**: Static React + Vite + TypeScript application compiled into optimized HTML/CSS/JS (`frontend/dist/`), served via Nginx or Cloudflare Pages / Vercel.
- **Backend**: FastAPI ASGI Python application running behind Gunicorn / Uvicorn workers.
- **Database**: Managed PostgreSQL 15+ (AWS RDS, Supabase, Neon, or local PostgreSQL instance).
- **SSL / HTTPS**: Automated Let's Encrypt certificates managed by Certbot.
- **Reverse Proxy**: Nginx handling SSL termination, HTTP/2, gzip/brotli compression, and rate limiting.

---

### 2. Domain & DNS Configuration

1. **Domain Purchase**:
   - Primary domain: e.g. `navjyotischool.edu.in` or `navjyotischool.com`.
2. **DNS Records**:
   - `A` record: `@` pointing to Server Public IP.
   - `CNAME` record: `www` pointing to `@` (or target host).
   - `MX` records: Google Workspace / school email provider for `navjyoti.samalkha@gmail.com` or custom domain mail.
   - `TXT` record (SPF): `v=spf1 include:_spf.google.com ~all`
   - `TXT` record (DMARC): `v=DMARC1; p=quarantine; rua=mailto:navjyoti.samalkha@gmail.com`

---

### 3. Server Provisioning & PostgreSQL Setup

On Ubuntu 22.04/24.04:

```bash
# Update packages
sudo apt update && sudo apt upgrade -y

# Install dependencies
sudo apt install -y python3 python3-pip python3-venv git nginx certbot python3-certbot-nginx postgresql postgresql-contrib

# Start and enable PostgreSQL
sudo systemctl enable postgresql
sudo systemctl start postgresql

# Create Database and Production User
sudo -u postgres psql << EOF
CREATE DATABASE navjyoti_db;
CREATE USER navjyoti_user WITH ENCRYPTED PASSWORD 'YOUR_STRONG_POSTGRES_PASSWORD';
GRANT ALL PRIVILEGES ON DATABASE navjyoti_db TO navjyoti_user;
ALTER DATABASE navjyoti_db OWNER TO navjyoti_user;
\q
EOF
```

---

### 4. Backend Deployment

1. **Clone repository and setup Python virtual environment**:
   ```bash
   cd /var/www
   sudo git clone <REPO_URL> navjyoti
   sudo chown -R www-data:www-data /var/www/navjyoti
   cd /var/www/navjyoti/backend
   python3 -m venv .venv
   source .venv/bin/activate
   pip install --upgrade pip
   pip install -r requirements.txt
   ```

2. **Configure Environment Variables (`backend/.env`)**:
   ```ini
   PROJECT_NAME="Nav Jyoti Sr. Sec. School API"
   VERSION="1.0.0"
   SECRET_KEY="GENERATE_A_64_CHAR_RANDOM_SECRET_STRING_HERE"
   DATABASE_URL="postgresql://navjyoti_user:YOUR_STRONG_POSTGRES_PASSWORD@localhost:5432/navjyoti_db"
   UPLOAD_DIR="/var/www/navjyoti/backend/uploads"
   MAX_UPLOAD_SIZE=10485760

   SCHOOL_NAME="Nav Jyoti Sr. Sec. School"
   SCHOOL_EMAIL="navjyoti.samalkha@gmail.com"
   SCHOOL_LOCATION="Samalkha, Karnal, Haryana, India"

   SMTP_SERVER="smtp.gmail.com"
   SMTP_PORT=587
   SMTP_USER="navjyoti.samalkha@gmail.com"
   SMTP_PASSWORD="YOUR_GOOGLE_APP_PASSWORD"
   SMTP_ENABLED=true
   ```

3. **Run Database Migrations & Initial Seeding**:
   ```bash
   export PYTHONPATH="/var/www/navjyoti/backend"
   alembic upgrade head
   python app/initial_data.py
   ```

4. **Setup Systemd Service (`/etc/systemd/system/navjyoti-backend.service`)**:
   ```ini
   [Unit]
   Description=Nav Jyoti School FastAPI Backend
   After=network.target postgresql.service

   [Service]
   User=www-data
   Group=www-data
   WorkingDirectory=/var/www/navjyoti/backend
   Environment="PATH=/var/www/navjyoti/backend/.venv/bin"
   EnvironmentFile=/var/www/navjyoti/backend/.env
   ExecStart=/var/www/navjyoti/backend/.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000 --workers 3

   Restart=always
   RestartSec=5

   [Install]
   WantedBy=multi-user.target
   ```

   Enable and start the service:
   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable navjyoti-backend
   sudo systemctl start navjyoti-backend
   sudo systemctl status navjyoti-backend
   ```

---

### 5. Frontend Deployment

1. **Build production bundles**:
   ```bash
   cd /var/www/navjyoti/frontend
   npm install
   npm run build
   ```
   The compiled assets will be placed in `/var/www/navjyoti/frontend/dist`.

---

### 6. Nginx & HTTPS Configuration

Create `/etc/nginx/sites-available/navjyoti`:

```nginx
server {
    server_name navjyotischool.edu.in www.navjyotischool.edu.in;

    root /var/www/navjyoti/frontend/dist;
    index index.html;

    # Gzip Compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_proxied expired no-cache no-store private auth;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml application/json;

    # Security Headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # Static assets caching
    location ~* \.(?:css|js|woff2?|svg|gif|png|jpg|jpeg|ico|webp)$ {
        expires 1y;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    # Frontend SPA routing
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Backend API Proxy
    location /api/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Static Uploads directory
    location /uploads/ {
        alias /var/www/navjyoti/backend/uploads/;
        expires 30d;
        add_header Cache-Control "public, max-age=2592000";
    }
}
```

Enable site and activate SSL:
```bash
sudo ln -s /etc/nginx/sites-available/navjyoti /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# Install Let's Encrypt SSL
sudo certbot --nginx -d navjyotischool.edu.in -d www.navjyotischool.edu.in
```

---

### 7. Automated Daily Database Backup Strategy

Create `/usr/local/bin/backup-navjyoti-db.sh`:

```bash
#!/bin/bash
BACKUP_DIR="/var/backups/navjyoti_db"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
FILENAME="$BACKUP_DIR/navjyoti_db_$TIMESTAMP.sql.gz"

mkdir -p $BACKUP_DIR
pg_dump -U navjyoti_user navjyoti_db | gzip > $FILENAME

# Keep only the last 30 daily backups
find $BACKUP_DIR -type f -name "navjyoti_db_*.sql.gz" -mtime +30 -exec rm {} \;

echo "Backup successful: $FILENAME"
```

Add cron job (`crontab -e`):
```cron
# Run daily database backup at 2:00 AM
0 2 * * * /bin/bash /usr/local/bin/backup-navjyoti-db.sh > /dev/null 2>&1
```

---

### 8. Disaster Recovery / Restoration

To restore from a backup:
```bash
gunzip -c /var/backups/navjyoti_db/navjyoti_db_20261118_020000.sql.gz | psql -U navjyoti_user navjyoti_db
```
