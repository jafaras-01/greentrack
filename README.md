# GreenTrack — Smart Waste Management Platform

> Track Waste. Build a Greener Future.

Monorepo untuk platform pengelolaan sampah digital **GreenTrack** (implementasi awal: Kota Surabaya).

- **Live Web (Wasmer Edge):** https://greentrack.wasmer.app
- **Live Web (Vercel):** https://greentrack-xi.vercel.app
- **Live API & AI Service (Supabase Edge):** https://zubcetsxpiabvwrsvrrt.supabase.co/functions/v1/api

## Struktur Monorepo

```text
greentrack/
├── frontend/          # React + TypeScript + Vite + Tailwind CSS + shadcn/ui
├── backend/           # Laravel (PHP 8.2+) REST API + Sanctum + PostgreSQL
├── ai-service/        # Python + FastAPI AI Waste Classification Service
├── docker-compose.yml # PostgreSQL + PostGIS untuk development lokal
└── README.md
```

## Quick Start (Development)

### 1. Database (PostgreSQL)
Jalankan PostgreSQL lokal (atau `docker compose up -d`), atau gunakan koneksi PostgreSQL cloud (Supabase / Neon) dan isi di `backend/.env`.

### 2. Backend (Laravel — Port 8000)
```powershell
cd backend
copy .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve --port=8000
```

### 3. AI Service (FastAPI — Port 8001)
```powershell
cd ai-service
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8001
```

### 4. Frontend (React + Vite — Port 5173)
```powershell
cd frontend
copy .env.example .env
npm install
npm run dev
```
