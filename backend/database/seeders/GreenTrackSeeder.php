<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class GreenTrackSeeder extends Seeder
{
    public function run(): void
    {
        $now = now();

        // Roles
        $roles = [
            ['name' => 'USER', 'description' => 'Pengguna masyarakat', 'created_at' => $now, 'updated_at' => $now],
            ['name' => 'COLLECTOR', 'description' => 'Petugas penjemputan', 'created_at' => $now, 'updated_at' => $now],
            ['name' => 'WASTE_BANK', 'description' => 'Pengelola bank sampah', 'created_at' => $now, 'updated_at' => $now],
            ['name' => 'ADMIN', 'description' => 'Administrator sistem', 'created_at' => $now, 'updated_at' => $now],
        ];
        DB::table('roles')->upsert($roles, ['name'], ['description', 'updated_at']);

        // Waste Categories
        $categories = [
            ['code' => 'ORGANIC', 'name' => 'Organik', 'description' => 'Sisa makanan, kulit buah, daun', 'disposal_guide' => 'Pisahkan untuk kompos atau rumah kompos terdekat.'],
            ['code' => 'PLASTIC', 'name' => 'Plastik', 'description' => 'Botol plastik, kemasan bersih', 'disposal_guide' => 'Bilas dan keringkan sebelum disetorkan ke bank sampah.'],
            ['code' => 'PAPER', 'name' => 'Kertas', 'description' => 'Kardus, koran, kertas HVS', 'disposal_guide' => 'Pastikan kering dan lipat rapi agar mudah diangkut.'],
            ['code' => 'METAL', 'name' => 'Logam', 'description' => 'Kaleng aluminium, besi ringan', 'disposal_guide' => 'Bersihkan sisa isi dan pisahkan dari sampah basah.'],
            ['code' => 'GLASS', 'name' => 'Kaca', 'description' => 'Botol kaca, toples', 'disposal_guide' => 'Kemas dengan aman agar tidak pecah saat penjemputan.'],
            ['code' => 'ELECTRONIC', 'name' => 'Elektronik', 'description' => 'Kabel, baterai, perangkat kecil', 'disposal_guide' => 'Jangan buang ke tempat sampah biasa; serahkan ke titik e-waste.'],
            ['code' => 'TEXTILE', 'name' => 'Tekstil', 'description' => 'Kain, pakaian layak/tidak layak', 'disposal_guide' => 'Pastikan kering dan bersih sebelum disalurkan.'],
            ['code' => 'RESIDUAL', 'name' => 'Residu', 'description' => 'Sampah sulit didaur ulang', 'disposal_guide' => 'Buang pada tempat sampah residu menuju TPS.'],
        ];

        foreach ($categories as &$cat) {
            $cat['is_active'] = true;
            $cat['created_at'] = $now;
            $cat['updated_at'] = $now;
        }
        DB::table('waste_categories')->upsert($categories, ['code'], ['name', 'description', 'disposal_guide', 'updated_at']);
    }
}
