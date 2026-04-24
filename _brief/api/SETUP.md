# Pesantren OS API — Database Setup Guide

## Architecture

```
PostgreSQL: pesantren_os
│
├── public schema  ← 4 tables, created by Drizzle migrations
│   ├── platform_admin       ← Bobby & Gilang accounts
│   ├── pesantren_registry   ← one row per registered pesantren
│   ├── pesantren_config     ← white-label colors, modules, branding
│   └── user_email_index     ← global email→schema lookup for login
│
└── {schema per pesantren}  ← auto-created when you register a pesantren
    └── 150+ tables: staf, master_santri, tagihan, produk, absensi...
```

The public schema is created once via Drizzle migrations.
Each pesantren's schema is created automatically when you call `POST /platform/pesantren` or run `npm run tenant:create`.

---

## Step 1 — Install PostgreSQL

**macOS (Homebrew):**
```bash
brew install postgresql@16
brew services start postgresql@16
createdb pesantren_os
```

**Ubuntu/Debian:**
```bash
sudo apt install postgresql postgresql-contrib
sudo -u postgres createdb pesantren_os
```

**Docker (quickest for local dev):**
```bash
docker run -d \
  --name pesantren-pg \
  -e POSTGRES_DB=pesantren_os \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -p 5432:5432 \
  postgres:16
```

---

## Step 2 — Configure Environment

```bash
cd _brief/api
cp .env.example .env
```

Edit `.env`:

```env
# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/pesantren_os

# API
PORT=3001
NODE_ENV=development
CORS_ORIGINS=http://localhost:5173,http://localhost:5174,http://localhost:5175

# JWT secrets — change ALL of these to random strings in production
JWT_SECRET_PLATFORM=your-random-platform-secret
JWT_SECRET_STAF=your-random-staf-secret
JWT_SECRET_CALON_SANTRI=your-random-calon-santri-secret
JWT_SECRET_ORTU=your-random-ortu-secret
JWT_SECRET_SANTRI=your-random-santri-secret
JWT_SECRET_KARYAWAN=your-random-karyawan-secret

# Token expiry
JWT_EXPIRY_PLATFORM=8h
JWT_EXPIRY_STAF=8h
JWT_EXPIRY_PORTAL=30d

# First platform admin (used by seed:admin)
PLATFORM_ADMIN_EMAIL=bobby@kaabaverse.com
PLATFORM_ADMIN_PASSWORD=change_me_immediately
```

Generate secure secrets:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## Step 3 — Install Dependencies

```bash
npm install
```

---

## Step 4 — Generate Public Schema Migration

```bash
npm run db:generate
```

This reads `src/db/schema/registry.ts` and outputs a SQL migration file in `migrations/`.
You should see `migrations/0000_*.sql` containing `CREATE TABLE` for the 4 public tables.

---

## Step 5 — Apply Migration to PostgreSQL

```bash
npm run db:migrate
```

Output: `✓ Migrations applied successfully`

Verify:
```bash
psql $DATABASE_URL -c "\dt"
# Should show: platform_admin, pesantren_config, pesantren_registry, user_email_index
```

---

## Step 6 — Create First Platform Admin Account

```bash
# Uses PLATFORM_ADMIN_EMAIL + PLATFORM_ADMIN_PASSWORD from .env
npm run seed:admin

# Or pass values directly:
npm run seed:admin -- --email bobby@kaabaverse.com --password mypassword --nama "Bobby Chahya"

# Add a second admin (Gilang):
npm run seed:admin -- --email gilang@kaabaverse.com --password gilangpass --nama "Gilang"
```

The script is idempotent — running it twice for the same email does nothing.

---

## Step 7 — Start the API

```bash
npm run dev
# Hono running at http://localhost:3001

# Verify:
curl http://localhost:3001/health
# → {"status":"ok","service":"pesantren-os-api","version":"1.0.0",...}
```

---

## Step 8 — Register First Pesantren

This creates a new PostgreSQL schema with all 150+ tables.

**Option A — CLI:**
```bash
npm run tenant:create -- --nama "Pesantren Madinatunnajah" --kode "MDTNJ" --plan TRIAL
```

**Option B — Platform Admin UI:**
```bash
# In apps/admin/
npm run dev
# Open http://localhost:5175 → login → "Daftarkan Pesantren"
```

**Option C — API directly:**
```bash
# First get a platform token:
TOKEN=$(curl -s -X POST http://localhost:3001/platform/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"bobby@kaabaverse.com","password":"mypassword"}' | jq -r .token)

# Register pesantren:
curl -X POST http://localhost:3001/platform/pesantren \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"nama":"Pesantren Madinatunnajah","kode":"MDTNJ","planType":"TRIAL"}'
```

Verify schema created:
```bash
psql $DATABASE_URL -c "\dn"
# Shows: public, mdtnj

psql $DATABASE_URL -c "SET search_path TO mdtnj; \dt" | head -20
# Shows first 20 of 150+ tables in the tenant schema
```

---

## Step 9 — End-to-End Verification

```bash
# 1. Health check
curl http://localhost:3001/health

# 2. Platform login
curl -X POST http://localhost:3001/platform/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"bobby@kaabaverse.com","password":"mypassword"}'
# → { token, admin }

# 3. Public config endpoint (no auth)
curl "http://localhost:3001/api/auth/config?kode=MDTNJ"
# → { pesantren: {...}, config: {...} }

# 4. List all tenants (platform admin)
curl http://localhost:3001/platform/pesantren \
  -H "Authorization: Bearer $TOKEN"
# → { data: [...], total: 1 }
```

---

## Troubleshooting

**`ECONNREFUSED` on db:migrate:**
PostgreSQL is not running. Run `brew services start postgresql@16` or start your Docker container.

**`role "postgres" does not exist`:**
Your local Postgres user may be your macOS username. Use:
```
DATABASE_URL=postgresql://$(whoami)@localhost:5432/pesantren_os
```

**`database "pesantren_os" does not exist`:**
Run `createdb pesantren_os` first.

**`No migrations to run` on db:migrate:**
The `migrations/` folder is empty or missing. Run `npm run db:generate` first.

**`PROVISION_FAILED` on tenant create:**
Usually means the schema already exists. Check: `psql $DATABASE_URL -c "\dn"`
If the partial schema exists, drop it first: `psql $DATABASE_URL -c "DROP SCHEMA mdtnj CASCADE"`
