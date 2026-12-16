# GreenTrack — Smart Waste Management Platform (Laravel MVC + MySQL)

> Track Waste. Build a Greener Future.

Aplikasi web pengelolaan sampah terintegrasi berbasis **Laravel 11 (PHP MVC)** dan database **MySQL** (implementasi awal: Kota Surabaya).

- **Live Web (Wasmer Edge — Laravel + MySQL):** https://greentrack.wasmer.app
- **Repositori GitHub:** https://github.com/jafaras-01/greentrack

## Fitur Utama (Sesuai Ketentuan Project Web Framework)
1. **Framework Laravel MVC** (`app/Models`, `app/Http/Controllers`, `resources/views/app.blade.php`, `routes/web.php`, `routes/api.php`)
2. **Database MySQL** (18 tabel relasional + auto-migration & seeder data Surabaya)
3. **Authentication (Login, Register & Logout)**
4. **Multi-Role RBAC (4 Role):** `ADMIN`, `USER`, `COLLECTOR`, `WASTE_BANK`
5. **CRUD Penuh (3 Modul):** Waste Reports, Waste Pickups & Tracking, Facilities / Bank Sampah
6. **Generate Laporan PDF:** Ekspor `.pdf` resmi di Dashboard, Waste Reports, Pickups, Facilities, dan Admin Analytics
7. **Dashboard Statistik Real-Time, Pencarian & Filter, Responsif (Desktop & Mobile), dan Validasi Input**

## Akun Demo Pengujian Multi-Role
- **Admin:** `admin@greentrack.id` / `Admin123!`
- **User:** `user@greentrack.id` / `User1234!`
- **Collector:** `collector@greentrack.id` / `Collector123!`

## Menjalankan Lokal (Laragon / XAMPP / PHP + MySQL)
```powershell
composer install
copy .env.example .env
# Buat database MySQL bernama `greentrack`, sesuaikan DB_USERNAME & DB_PASSWORD di .env
php artisan migrate --seed
php artisan serve
```
Buka `http://localhost:8000`.
