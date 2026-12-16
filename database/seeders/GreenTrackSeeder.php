<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class GreenTrackSeeder extends Seeder
{
    public function run(): void
    {
        $now = now();

        // 1. Roles
        $roles = [
            ['name' => 'USER', 'description' => 'Pengguna masyarakat', 'created_at' => $now, 'updated_at' => $now],
            ['name' => 'COLLECTOR', 'description' => 'Petugas penjemputan', 'created_at' => $now, 'updated_at' => $now],
            ['name' => 'WASTE_BANK', 'description' => 'Pengelola bank sampah', 'created_at' => $now, 'updated_at' => $now],
            ['name' => 'ADMIN', 'description' => 'Administrator sistem', 'created_at' => $now, 'updated_at' => $now],
        ];
        DB::table('roles')->upsert($roles, ['name'], ['description', 'updated_at']);

        // 2. Waste Categories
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

        // 3. Multi-Role Demo Accounts
        $roleMap = DB::table('roles')->pluck('id', 'name');
        $demoUsers = [
            ['name' => 'Admin GreenTrack Surabaya', 'email' => 'admin@greentrack.id', 'password' => Hash::make('Admin123!'), 'role' => 'ADMIN'],
            ['name' => 'Petugas Collector Surabaya', 'email' => 'collector@greentrack.id', 'password' => Hash::make('Collector123!'), 'role' => 'COLLECTOR'],
            ['name' => 'Warga Surabaya Demo', 'email' => 'user@greentrack.id', 'password' => Hash::make('User1234!'), 'role' => 'USER'],
        ];

        foreach ($demoUsers as $du) {
            $exists = DB::table('users')->where('email', $du['email'])->first();
            if (!$exists) {
                $uid = DB::table('users')->insertGetId([
                    'name' => $du['name'],
                    'email' => $du['email'],
                    'password' => $du['password'],
                    'role_id' => $roleMap[$du['role']],
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
                DB::table('user_profiles')->insert([
                    'user_id' => $uid,
                    'city' => 'Surabaya',
                    'district' => 'Wonokromo',
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }
        }

        // 4. Surabaya Recycling Facilities
        if (DB::table('facilities')->count() === 0) {
            DB::table('facilities')->insert([
                [
                    'name' => 'Bank Sampah Induk Surabaya (BSIS)',
                    'type' => 'BANK_SAMPAH',
                    'address' => 'Jl. Ngagel Timur No. 26, Gubeng, Surabaya',
                    'latitude' => -7.2845000,
                    'longitude' => 112.7562000,
                    'phone' => '031-5023456',
                    'operational_status' => 'ACTIVE',
                    'verification_status' => 'VERIFIED',
                    'description' => 'Fasilitas bank sampah induk wilayah Surabaya Pusat & Timur.',
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'name' => 'TPS 3R Jambangan',
                    'type' => 'TPS_3R',
                    'address' => 'Jl. Jambangan Baru Selatan, Jambangan, Surabaya',
                    'latitude' => -7.3214000,
                    'longitude' => 112.7153000,
                    'phone' => '031-8289100',
                    'operational_status' => 'ACTIVE',
                    'verification_status' => 'VERIFIED',
                    'description' => 'Pengolahan sampah Reduce, Reuse, Recycle kawasan Jambangan.',
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'name' => 'Rumah Kompos Bratang',
                    'type' => 'COMPOSTING_CENTER',
                    'address' => 'Jl. Manyar Kertoarjo, Gubeng, Surabaya',
                    'latitude' => -7.2912000,
                    'longitude' => 112.7618000,
                    'phone' => '031-5941122',
                    'operational_status' => 'ACTIVE',
                    'verification_status' => 'VERIFIED',
                    'description' => 'Pengolahan sampah organik kota menjadi kompos.',
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'name' => 'Bank Sampah Bintang Mangrove',
                    'type' => 'BANK_SAMPAH',
                    'address' => 'Jl. Wonorejo Timur, Rungkut, Surabaya',
                    'latitude' => -7.3108000,
                    'longitude' => 112.8015000,
                    'phone' => '0812-3456-7890',
                    'operational_status' => 'ACTIVE',
                    'verification_status' => 'VERIFIED',
                    'description' => 'Bank sampah komunitas kawasan ekowisata mangrove Surabaya.',
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'name' => 'TPS 3R Sutorejo',
                    'type' => 'TPS_3R',
                    'address' => 'Jl. Labansari, Mulyorejo, Surabaya',
                    'latitude' => -7.2638000,
                    'longitude' => 112.7884000,
                    'phone' => '031-5928877',
                    'operational_status' => 'ACTIVE',
                    'verification_status' => 'VERIFIED',
                    'description' => 'Fasilitas pemilahan terpadu wilayah Surabaya Timur.',
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'name' => 'Pusat Daur Ulang Rungkut',
                    'type' => 'RECYCLING_CENTER',
                    'address' => 'Jl. Rungkut Industri Raya, Tenggilis Mejoyo, Surabaya',
                    'latitude' => -7.3295000,
                    'longitude' => 112.7689000,
                    'phone' => '031-8432211',
                    'operational_status' => 'ACTIVE',
                    'verification_status' => 'VERIFIED',
                    'description' => 'Pusat daur ulang plastik, kertas, kaca, dan logam.',
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
            ]);
        }

        // 5. Initial Demo Reports, Pickups & Green Points for Warga Surabaya Demo
        $demoUser = DB::table('users')->where('email', 'user@greentrack.id')->first();
        $adminUser = DB::table('users')->where('email', 'admin@greentrack.id')->first();
        $catMap = DB::table('waste_categories')->pluck('id', 'code');

        if ($demoUser && DB::table('waste_reports')->where('user_id', $demoUser->id)->count() === 0) {
            $repId = DB::table('waste_reports')->insertGetId([
                'user_id' => $demoUser->id,
                'category_id' => $catMap['PLASTIC'],
                'estimated_weight' => 3.50,
                'description' => 'Botol plastik PET bersih hasil pilahan rumah tangga',
                'verification_status' => 'VERIFIED',
                'verified_by' => $adminUser?->id,
                'created_at' => $now,
                'updated_at' => $now,
            ]);

            DB::table('waste_reports')->insert([
                [
                    'user_id' => $demoUser->id,
                    'category_id' => $catMap['PAPER'],
                    'estimated_weight' => 5.20,
                    'description' => 'Kardus kemasan dan kertas HVS kering',
                    'verification_status' => 'VERIFIED',
                    'verified_by' => $adminUser?->id,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'user_id' => $demoUser->id,
                    'category_id' => $catMap['ORGANIC'],
                    'estimated_weight' => 2.00,
                    'description' => 'Sisa sayur dan buah untuk kompos rumah tangga',
                    'verification_status' => 'PENDING',
                    'verified_by' => null,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
            ]);

            $pickupId = DB::table('pickup_requests')->insertGetId([
                'user_id' => $demoUser->id,
                'category_id' => $catMap['PAPER'],
                'estimated_weight' => 6.00,
                'actual_weight' => 6.20,
                'pickup_address' => 'Jl. Raya Darmo No. 45, Wonokromo, Surabaya',
                'latitude' => -7.2891000,
                'longitude' => 112.7382000,
                'scheduled_at' => now()->addDays(2),
                'status' => 'COMPLETED',
                'notes' => 'Sudah diikat rapi di teras depan',
                'completed_at' => $now,
                'created_at' => $now,
                'updated_at' => $now,
            ]);

            DB::table('pickup_requests')->insert([
                'user_id' => $demoUser->id,
                'category_id' => $catMap['PLASTIC'],
                'estimated_weight' => 4.00,
                'actual_weight' => null,
                'pickup_address' => 'Jl. Ngagel Jaya Selatan No. 18, Gubeng, Surabaya',
                'latitude' => -7.2915000,
                'longitude' => 112.7554000,
                'scheduled_at' => now()->addDays(3),
                'status' => 'PENDING',
                'notes' => 'Mohon hubungi saat petugas tiba',
                'completed_at' => null,
                'created_at' => $now,
                'updated_at' => $now,
            ]);

            DB::table('point_transactions')->insertOrIgnore([
                [
                    'user_id' => $demoUser->id,
                    'transaction_type' => 'REPORT_VERIFIED',
                    'reference_type' => 'waste_report',
                    'reference_id' => $repId,
                    'points' => 5,
                    'description' => 'Verifikasi laporan sampah plastik 3.5 kg',
                    'created_at' => $now,
                ],
                [
                    'user_id' => $demoUser->id,
                    'transaction_type' => 'PICKUP_COMPLETED',
                    'reference_type' => 'pickup_request',
                    'reference_id' => $pickupId,
                    'points' => 20,
                    'description' => 'Penjemputan sampah kertas 6.2 kg selesai',
                    'created_at' => $now,
                ],
            ]);
        }
    }
}
