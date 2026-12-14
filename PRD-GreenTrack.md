# PRODUCT REQUIREMENTS DOCUMENT (PRD)

# GreenTrack — Smart Waste Management Platform

| Informasi         | Detail                                           |
| ----------------- | ------------------------------------------------ |
| Nama Produk       | GreenTrack                                       |
| Tagline           | Track Waste. Build a Greener Future.             |
| Versi Dokumen     | 1.0                                              |
| Tanggal           | 12 Desember 2026                                 |
| Status            | Initial Product Specification                    |
| Platform          | Responsive Web Application                       |
| Implementasi Awal | Surabaya, Indonesia                              |
| Kategori          | Environmental Technology / Waste Management      |
| Arsitektur        | Full-stack, REST API, AI Microservice            |
| Target Pengguna   | Masyarakat, Collector, Waste Bank, Administrator |

---

# 1. PROJECT OVERVIEW

## 1.1. Deskripsi Produk

GreenTrack adalah platform digital pengelolaan sampah berbasis web yang dirancang untuk membantu masyarakat melakukan pemilahan, pengumpulan, pelaporan, dan pengelolaan sampah secara lebih terstruktur.

GreenTrack mengintegrasikan teknologi Artificial Intelligence (AI), Geographic Information System (GIS), data analytics, dan gamification untuk menciptakan ekosistem pengelolaan sampah yang menghubungkan masyarakat dengan petugas pengangkut sampah serta bank sampah.

Platform ini menyediakan satu sistem terintegrasi yang memungkinkan pengguna mengidentifikasi kategori sampah melalui gambar, mengajukan penjemputan, menemukan lokasi fasilitas pengelolaan sampah, dan memantau kontribusi mereka terhadap lingkungan.

GreenTrack memiliki empat jenis pengguna utama:

1. **User / Masyarakat:** Individu yang melakukan pemilahan dan pengumpulan sampah.
2. **Collector / Petugas:** Petugas yang menerima dan melaksanakan permintaan penjemputan.
3. **Waste Bank / Bank Sampah:** Pengelola fasilitas yang menerima, mencatat, dan mengelola sampah dari masyarakat.
4. **Administrator:** Pengelola sistem yang memiliki kewenangan untuk mengatur keseluruhan platform.

## 1.2. Vision Statement

Menjadi platform pengelolaan sampah digital yang menghubungkan masyarakat, petugas, dan fasilitas daur ulang melalui teknologi yang transparan, terintegrasi, dan mudah digunakan.

## 1.3. Mission Statement

- Meningkatkan kesadaran masyarakat terhadap pentingnya pemilahan sampah.
- Mempermudah masyarakat menemukan fasilitas pengelolaan sampah.
- Mengoptimalkan proses pengumpulan dan penjemputan sampah.
- Memanfaatkan AI untuk membantu proses identifikasi sampah.
- Membangun sistem pencatatan pengelolaan sampah yang transparan.
- Meningkatkan partisipasi masyarakat melalui sistem penghargaan.

## 1.4. Product Goals

| ID    | Tujuan                                | Indikator Keberhasilan                                  |
| ----- | ------------------------------------- | ------------------------------------------------------- |
| PG-01 | Mempermudah identifikasi sampah       | Pengguna dapat mengklasifikasikan sampah melalui gambar |
| PG-02 | Meningkatkan partisipasi masyarakat   | Tersedia sistem pelaporan dan aktivitas pengguna        |
| PG-03 | Mempermudah pengumpulan sampah        | Tersedia sistem pickup dan tracking status              |
| PG-04 | Memperluas akses fasilitas daur ulang | Tersedia peta lokasi fasilitas                          |
| PG-05 | Meningkatkan transparansi pengelolaan | Semua transaksi dan aktivitas memiliki riwayat          |
| PG-06 | Meningkatkan motivasi pengguna        | Tersedia Green Points dan achievement                   |
| PG-07 | Mendukung pengambilan keputusan       | Tersedia dashboard analitik untuk administrator         |

---

# 2. BACKGROUND & PROBLEM STATEMENT

## 2.1. Latar Belakang

Permasalahan sampah merupakan salah satu tantangan lingkungan yang membutuhkan keterlibatan masyarakat, pemerintah, dan pihak pengelola secara berkelanjutan.

Berdasarkan Surat Edaran Menteri Lingkungan Hidup Nomor 01 Tahun 2025 tentang Hari Peduli Sampah Nasional, data timbulan sampah Indonesia pada 2023 mencapai 56,63 juta ton per tahun. Dari jumlah tersebut, 39,01% telah dikelola, sedangkan 60,99% belum terkelola.

Sumber: Kementerian Lingkungan Hidup, Surat Edaran Nomor 01 Tahun 2025.

[https://sipsn.menlhk.go.id/download/HPSN2025/SE%20HPSN%202025.pdf](https://sipsn.menlhk.go.id/download/HPSN2025/SE%20HPSN%202025.pdf)

Di Kota Surabaya, pengelolaan sampah telah didukung oleh berbagai fasilitas dan program masyarakat.

Berdasarkan Laporan Keterangan Pertanggungjawaban Wali Kota Surabaya Tahun Anggaran 2025:

- Terdapat 670 bank sampah yang tersebar di 670 RW pada 114 kelurahan.
- Bank sampah masyarakat berhasil mereduksi sampah rumah tangga sebesar 1.935,32 ton pada 2025.
- Terdapat 190 TPS yang melayani 154 kelurahan.
- Terdapat 27 rumah kompos.
- Terdapat 12 TPS 3R.

Sumber: Pemerintah Kota Surabaya, LKPJ Tahun Anggaran 2025.

[https://ppid.surabaya.go.id/web/content/14138](https://ppid.surabaya.go.id/web/content/14138)

Selain itu, Pemerintah Kota Surabaya terus mendorong pemilahan sampah dari rumah tangga. Dalam pemberitaan Pemkot Surabaya pada 2026, disebutkan bahwa timbulan sampah kota mencapai sekitar 1.800 ton per hari, sementara sekitar 200 ton dikelola melalui pemilahan masyarakat, TPS 3R, dan bank sampah.

Sumber: Pemerintah Kota Surabaya.

[https://www.surabaya.go.id/id/berita/25493/wali-kota-eri-instruksikan-asn-surabaya-pilah-sampah-dari-rumah](https://www.surabaya.go.id/id/berita/25493/wali-kota-eri-instruksikan-asn-surabaya-pilah-sampah-dari-rumah)

Data tersebut memperlihatkan bahwa Surabaya telah memiliki ekosistem pengelolaan sampah yang cukup luas. GreenTrack dirancang sebagai sistem pendukung digital untuk membantu masyarakat mengakses dan memanfaatkan ekosistem tersebut.

## 2.2. Identifikasi Masalah

GreenTrack berfokus pada enam permasalahan utama.

### Problem 1 — Kesulitan Mengidentifikasi Jenis Sampah

Sebagian masyarakat belum mengetahui kategori sampah dan cara pengelolaan yang sesuai.

**Dampak:**

- Sampah yang seharusnya dapat didaur ulang berpotensi tercampur.
- Proses pemilahan menjadi kurang optimal.
- Masyarakat membutuhkan panduan yang mudah dipahami.

**Solusi GreenTrack:**

AI Waste Classification yang membantu pengguna mengenali kategori sampah berdasarkan foto.

### Problem 2 — Informasi Fasilitas Pengelolaan Belum Terpusat

Informasi lokasi bank sampah dan fasilitas pengolahan tersebar di berbagai sumber.

**Dampak:**

- Pengguna kesulitan menemukan fasilitas terdekat.
- Pengguna tidak mengetahui jenis sampah yang diterima.
- Informasi operasional fasilitas sulit diperoleh.

**Solusi GreenTrack:**

Recycling Center Locator berbasis peta interaktif.

### Problem 3 — Proses Penjemputan Belum Terintegrasi

Pengajuan penjemputan sampah membutuhkan proses komunikasi antara masyarakat dan petugas.

**Dampak:**

- Pengajuan dapat sulit dipantau.
- Status penjemputan tidak terdokumentasi secara terpusat.
- Petugas membutuhkan sistem pengelolaan tugas.

**Solusi GreenTrack:**

Waste Pickup Management dengan penugasan dan status tracking.

### Problem 4 — Pencatatan Bank Sampah Membutuhkan Sistem Terstruktur

Penerimaan sampah, pencatatan berat, dan pengelolaan aktivitas bank sampah membutuhkan pencatatan yang konsisten.

**Dampak:**

- Riwayat setoran sulit ditelusuri.
- Data sampah berpotensi tidak konsisten.
- Pengelola kesulitan membuat laporan.

**Solusi GreenTrack:**

Waste Bank Management dengan pencatatan setoran dan transaksi.

### Problem 5 — Kurangnya Transparansi Kontribusi Pengguna

Masyarakat membutuhkan informasi mengenai kontribusi nyata dari aktivitas pengelolaan sampah.

**Dampak:**

- Pengguna sulit melihat perkembangan aktivitasnya.
- Motivasi melakukan pemilahan dapat menurun.
- Kontribusi lingkungan tidak terdokumentasi.

**Solusi GreenTrack:**

Personal Environmental Dashboard dan Green Points.

### Problem 6 — Pengelolaan Data Membutuhkan Monitoring Terpusat

Administrator membutuhkan gambaran keseluruhan aktivitas platform.

**Dampak:**

- Monitoring aktivitas membutuhkan proses manual.
- Performa pengumpulan sulit dianalisis.
- Data operasional sulit digunakan untuk pengambilan keputusan.

**Solusi GreenTrack:**

Centralized Admin Dashboard dan Analytics.

## 2.3. Problem-Solution Mapping

| Permasalahan               | Solusi                | Modul             |
| -------------------------- | --------------------- | ----------------- |
| Kesulitan mengenali sampah | AI klasifikasi gambar | AI Classification |
| Sulit menemukan fasilitas  | Peta fasilitas        | Recycling Locator |
| Pickup tidak terpantau     | Sistem penjemputan    | Pickup Management |
| Pencatatan bank sampah     | Digital waste records | Waste Bank        |
| Kontribusi tidak terukur   | Poin dan statistik    | Green Points      |
| Monitoring tidak terpusat  | Dashboard analitik    | Admin Analytics   |

---

# 3. PRODUCT SCOPE

## 3.1. In Scope

Fitur yang termasuk dalam pengembangan GreenTrack:

1. Responsive landing page.
2. Authentication dan authorization.
3. Role-based access control.
4. User profile management.
5. AI waste classification.
6. Waste report management.
7. Waste pickup request.
8. Pickup assignment.
9. Pickup tracking.
10. Recycling center locator.
11. Waste bank management.
12. Waste deposit management.
13. Green Points.
14. Achievement dan leaderboard.
15. Notification system.
16. Admin dashboard.
17. Analytics dan reporting.
18. Audit log.
19. Image upload dan management.
20. Educational content management.

## 3.2. Out of Scope

Fitur berikut tidak menjadi bagian implementasi versi pertama:

- Integrasi langsung dengan sistem internal pemerintah.
- Integrasi IoT dengan sensor tempat sampah.
- Pembayaran digital dan dompet elektronik.
- Marketplace penjualan produk daur ulang.
- Sistem navigasi kendaraan secara real-time.
- Prediksi timbulan sampah menggunakan model forecasting kompleks.
- Aplikasi native Android dan iOS.
- Integrasi otomatis dengan sistem operasional TPA Benowo.

## 3.3. Target Implementasi

Area implementasi awal adalah Kota Surabaya.

Data lokasi akan menggunakan data fasilitas yang telah diverifikasi atau data simulasi untuk kebutuhan demonstrasi.

GreenTrack tidak boleh mengklaim bahwa seluruh lokasi fasilitas yang ditampilkan merupakan fasilitas resmi atau aktif tanpa proses verifikasi.

---

# 4. USER PERSONAS

## 4.1. Persona 1 — Masyarakat

**Nama persona:** Environmental Citizen

**Karakteristik:**

- Menggunakan smartphone untuk aktivitas sehari-hari.
- Ingin berkontribusi dalam pengurangan sampah.
- Tidak selalu memahami kategori sampah.
- Membutuhkan akses fasilitas yang mudah.

**Goals:**

- Mengetahui kategori sampah.
- Mengajukan penjemputan.
- Menemukan bank sampah.
- Mendapatkan informasi kontribusi lingkungan.

**Pain Points:**

- Bingung menentukan kategori sampah.
- Tidak mengetahui lokasi pengumpulan.
- Tidak mengetahui status penjemputan.

## 4.2. Persona 2 — Petugas

**Nama persona:** Waste Collector

**Karakteristik:**

- Bertanggung jawab terhadap pengambilan sampah.
- Menggunakan smartphone ketika bekerja.
- Membutuhkan informasi tugas yang jelas.

**Goals:**

- Melihat tugas penjemputan.
- Mengetahui alamat dan detail sampah.
- Memperbarui status pekerjaan.
- Mencatat hasil pengumpulan.

**Pain Points:**

- Pengajuan penjemputan tidak terorganisir.
- Informasi lokasi kurang jelas.
- Sulit mencatat riwayat pekerjaan.

## 4.3. Persona 3 — Bank Sampah

**Nama persona:** Waste Bank Operator

**Karakteristik:**

- Mengelola penerimaan sampah.
- Mencatat jenis dan berat sampah.
- Membutuhkan laporan operasional.

**Goals:**

- Mengelola data setoran.
- Memantau volume sampah.
- Mengelola informasi fasilitas.
- Melihat aktivitas pengguna.

**Pain Points:**

- Pencatatan manual.
- Kesulitan membuat rekap.
- Riwayat setoran sulit ditelusuri.

## 4.4. Persona 4 — Administrator

**Nama persona:** System Administrator

**Karakteristik:**

- Mengelola seluruh sistem.
- Memantau aktivitas pengguna.
- Mengelola data master.

**Goals:**

- Mengontrol seluruh aktivitas.
- Memastikan data valid.
- Memantau statistik platform.
- Mengelola hak akses pengguna.

---

# 5. USER ROLES & PERMISSIONS

## 5.1. Role Definition

GreenTrack menggunakan Role-Based Access Control (RBAC).

| Role       | Deskripsi             |
| ---------- | --------------------- |
| USER       | Pengguna masyarakat   |
| COLLECTOR  | Petugas penjemputan   |
| WASTE_BANK | Pengelola bank sampah |
| ADMIN      | Administrator sistem  |

## 5.2. Permission Matrix

| Modul              | User     | Collector       | Waste Bank    | Admin  |
| ------------------ | -------- | --------------- | ------------- | ------ |
| Dashboard          | Personal | Operational     | Facility      | Global |
| Profile            | Own      | Own             | Own           | All    |
| AI Classification  | Yes      | Yes             | Yes           | Yes    |
| Waste Reports      | Own      | Assigned        | Facility      | All    |
| Pickup Request     | Create   | View assigned   | View relevant | Manage |
| Pickup Status      | View own | Update assigned | View relevant | Manage |
| Facility Locator   | View     | View            | View          | Manage |
| Deposit Management | View own | No              | Manage        | Manage |
| Green Points       | View own | No              | Verify/manage | Manage |
| Leaderboard        | View     | View            | View          | Manage |
| Notifications      | Personal | Personal        | Personal      | System |
| Analytics          | Personal | Operational     | Facility      | Global |
| User Management    | No       | No              | Limited       | Full   |

## 5.3. Authorization Rules

- Setiap akun hanya dapat mengakses fitur sesuai role.
- User hanya dapat mengubah data miliknya.
- Collector hanya dapat mengubah tugas yang ditugaskan kepadanya.
- Waste Bank hanya dapat mengelola fasilitas dan transaksi miliknya.
- Admin memiliki akses pengelolaan seluruh data.
- Semua endpoint yang membutuhkan autentikasi wajib memvalidasi token.
- Perubahan status penting harus dicatat dalam audit log.

---

# 6. FUNCTIONAL REQUIREMENTS

Functional requirements menggunakan kode FR agar mudah dijadikan checklist development.

## 6.1. Authentication & Account Management

| ID         | Requirement                                                              | Priority |
| ---------- | ------------------------------------------------------------------------ | -------- |
| FR-AUTH-01 | Sistem menyediakan registrasi akun menggunakan nama, email, dan password | Must     |
| FR-AUTH-02 | Sistem menyediakan login menggunakan email dan password                  | Must     |
| FR-AUTH-03 | Sistem menyediakan logout                                                | Must     |
| FR-AUTH-04 | Sistem menyediakan verifikasi email                                      | Should   |
| FR-AUTH-05 | Sistem menyediakan fitur lupa password                                   | Must     |
| FR-AUTH-06 | Sistem menyediakan reset password                                        | Must     |
| FR-AUTH-07 | Sistem menyimpan role pengguna                                           | Must     |
| FR-AUTH-08 | Sistem menyediakan pengelolaan profil                                    | Must     |
| FR-AUTH-09 | Sistem membatasi akses berdasarkan role                                  | Must     |
| FR-AUTH-10 | Sistem menyediakan penonaktifan akun                                     | Should   |

**Business Rules:**

- Email harus unik.
- Password harus disimpan menggunakan hashing.
- Registrasi publik hanya menghasilkan role USER.
- Role COLLECTOR, WASTE_BANK, dan ADMIN diberikan melalui proses administrasi.
- Akun yang dinonaktifkan tidak dapat melakukan login.

## 6.2. User Dashboard

| ID         | Requirement                                              | Priority |
| ---------- | -------------------------------------------------------- | -------- |
| FR-DASH-01 | Menampilkan total sampah yang berhasil dikelola pengguna | Must     |
| FR-DASH-02 | Menampilkan jumlah pickup                                | Must     |
| FR-DASH-03 | Menampilkan total Green Points                           | Must     |
| FR-DASH-04 | Menampilkan aktivitas terbaru                            | Must     |
| FR-DASH-05 | Menampilkan statistik sampah berdasarkan kategori        | Should   |
| FR-DASH-06 | Menampilkan achievement pengguna                         | Should   |
| FR-DASH-07 | Menampilkan rekomendasi aktivitas lingkungan             | Could    |

Dashboard harus mengambil data aktual dari database, bukan angka statis.

## 6.3. AI Waste Classification

**Deskripsi:**

Fitur untuk membantu pengguna mengidentifikasi jenis sampah berdasarkan gambar yang diunggah.

### Supported Categories

| Kode       | Kategori   | Contoh                            |
| ---------- | ---------- | --------------------------------- |
| ORGANIC    | Organik    | Sisa makanan, kulit buah          |
| PLASTIC    | Plastik    | Botol plastik, kemasan            |
| PAPER      | Kertas     | Kardus, koran                     |
| METAL      | Logam      | Kaleng aluminium                  |
| GLASS      | Kaca       | Botol kaca                        |
| ELECTRONIC | Elektronik | Kabel, perangkat elektronik kecil |
| TEXTILE    | Tekstil    | Kain, pakaian                     |
| RESIDUAL   | Residu     | Sampah yang sulit didaur ulang    |

### Functional Requirements

| ID       | Requirement                                               | Priority |
| -------- | --------------------------------------------------------- | -------- |
| FR-AI-01 | Pengguna dapat mengunggah gambar sampah                   | Must     |
| FR-AI-02 | Sistem memvalidasi format dan ukuran gambar               | Must     |
| FR-AI-03 | Sistem mengirim gambar ke AI Classification Service       | Must     |
| FR-AI-04 | AI mengembalikan prediksi kategori                        | Must     |
| FR-AI-05 | Sistem menampilkan confidence score                       | Must     |
| FR-AI-06 | Sistem memberikan panduan pengelolaan                     | Must     |
| FR-AI-07 | Pengguna dapat mengoreksi hasil klasifikasi               | Should   |
| FR-AI-08 | Sistem menyimpan riwayat klasifikasi                      | Must     |
| FR-AI-09 | Sistem menampilkan pesan jika gambar tidak dapat dikenali | Must     |

### AI Processing Flow

1. Pengguna membuka halaman Waste Classification.
2. Pengguna mengambil foto atau mengunggah gambar.
3. Frontend melakukan validasi file.
4. Backend menerima gambar.
5. Backend mengirim gambar ke AI service.
6. AI melakukan preprocessing.
7. Model memprediksi kategori sampah.
8. AI mengembalikan kategori dan confidence score.
9. Backend menyimpan hasil klasifikasi.
10. Frontend menampilkan hasil dan rekomendasi.

### Confidence Rules

Confidence score digunakan sebagai indikator tingkat keyakinan model, bukan jaminan kebenaran.

| Confidence | Sistem                                                         |
| ---------- | -------------------------------------------------------------- |
| >= 85%     | Menampilkan prediksi dengan keyakinan tinggi                   |
| 60–84,99%  | Menampilkan prediksi dengan peringatan                         |
| < 60%      | Meminta pengguna memeriksa atau memilih kategori secara manual |

Apabila confidence berada di bawah threshold, sistem tidak boleh memberikan klaim klasifikasi yang pasti.

### AI Model Requirements

- Model image classification menggunakan Python.
- Model harus memiliki label kelas yang sesuai dengan kategori GreenTrack.
- Model harus memiliki mekanisme evaluasi menggunakan data validasi dan pengujian.
- Dataset harus memiliki izin penggunaan yang sesuai.
- Sistem harus dapat mencatat model version.
- Model harus dapat diperbarui tanpa mengubah keseluruhan frontend.

Untuk implementasi awal, model dapat menggunakan transfer learning dari arsitektur MobileNet atau EfficientNet.

## 6.4. Waste Report Management

Fitur untuk mencatat dan mengelola aktivitas sampah.

| ID          | Requirement                          | Priority |
| ----------- | ------------------------------------ | -------- |
| FR-WASTE-01 | User dapat membuat laporan sampah    | Must     |
| FR-WASTE-02 | User dapat memilih kategori sampah   | Must     |
| FR-WASTE-03 | User dapat memasukkan estimasi berat | Must     |
| FR-WASTE-04 | User dapat mengunggah foto           | Must     |
| FR-WASTE-05 | User dapat menentukan lokasi         | Must     |
| FR-WASTE-06 | User dapat melihat riwayat laporan   | Must     |
| FR-WASTE-07 | Admin dapat memverifikasi laporan    | Must     |
| FR-WASTE-08 | Sistem menyimpan status verifikasi   | Must     |

Status laporan:

- PENDING
- VERIFIED
- REJECTED

Laporan yang belum diverifikasi tidak boleh langsung dianggap sebagai sampah yang berhasil dikelola dalam statistik dampak lingkungan.

## 6.5. Waste Pickup Management

Fitur penjemputan sampah yang menghubungkan user dan collector.

### User Requirements

| ID         | Requirement                                         | Priority |
| ---------- | --------------------------------------------------- | -------- |
| FR-PICK-01 | User dapat membuat permintaan pickup                | Must     |
| FR-PICK-02 | User dapat memilih kategori sampah                  | Must     |
| FR-PICK-03 | User dapat memasukkan estimasi berat                | Must     |
| FR-PICK-04 | User dapat menentukan alamat pickup                 | Must     |
| FR-PICK-05 | User dapat menentukan waktu pickup                  | Must     |
| FR-PICK-06 | User dapat melihat status pickup                    | Must     |
| FR-PICK-07 | User dapat membatalkan permintaan sesuai aturan     | Must     |
| FR-PICK-08 | User dapat memberikan rating setelah pickup selesai | Should   |

### Collector Requirements

| ID        | Requirement                                                            | Priority |
| --------- | ---------------------------------------------------------------------- | -------- |
| FR-COL-01 | Collector dapat melihat tugas yang diberikan                           | Must     |
| FR-COL-02 | Collector dapat melihat detail pickup                                  | Must     |
| FR-COL-03 | Collector dapat menerima atau menolak tugas sesuai kebijakan penugasan | Must     |
| FR-COL-04 | Collector dapat memperbarui status pickup                              | Must     |
| FR-COL-05 | Collector dapat memasukkan berat aktual                                | Must     |
| FR-COL-06 | Collector dapat mengunggah bukti pengambilan                           | Must     |
| FR-COL-07 | Collector dapat melihat riwayat tugas                                  | Must     |

### Pickup Status

| Status     | Keterangan              |
| ---------- | ----------------------- |
| PENDING    | Permintaan dibuat       |
| APPROVED   | Permintaan disetujui    |
| ASSIGNED   | Petugas ditugaskan      |
| ON_THE_WAY | Petugas menuju lokasi   |
| COLLECTED  | Sampah berhasil diambil |
| COMPLETED  | Proses pickup selesai   |
| CANCELLED  | Permintaan dibatalkan   |
| REJECTED   | Permintaan ditolak      |

### Business Rules

- Pickup hanya dapat dibuat oleh user aktif.
- Pickup harus memiliki lokasi dan jadwal.
- Collector hanya dapat memperbarui pickup yang menjadi tugasnya.
- Berat aktual wajib dimasukkan sebelum pickup diselesaikan.
- Bukti pengambilan wajib diunggah sebelum status COMPLETED.
- Setiap perubahan status harus memiliki timestamp.
- Pickup yang sudah selesai tidak dapat diubah kembali oleh user.
- Poin diberikan setelah proses diverifikasi.

## 6.6. Recycling Center Locator

Fitur pencarian lokasi fasilitas pengelolaan sampah.

| ID        | Requirement                                          | Priority |
| --------- | ---------------------------------------------------- | -------- |
| FR-MAP-01 | Sistem menampilkan peta interaktif                   | Must     |
| FR-MAP-02 | Sistem menampilkan lokasi bank sampah                | Must     |
| FR-MAP-03 | Sistem menampilkan TPS dan TPS 3R yang terverifikasi | Must     |
| FR-MAP-04 | User dapat mencari fasilitas berdasarkan nama        | Must     |
| FR-MAP-05 | User dapat memfilter fasilitas berdasarkan kategori  | Must     |
| FR-MAP-06 | Sistem menampilkan jarak dari posisi pengguna        | Should   |
| FR-MAP-07 | Sistem menampilkan detail fasilitas                  | Must     |
| FR-MAP-08 | Admin dapat mengelola data lokasi                    | Must     |
| FR-MAP-09 | Waste Bank dapat mengelola profil fasilitasnya       | Must     |

### Facility Categories

- BANK_SAMPAH
- TPS
- TPS_3R
- RECYCLING_CENTER
- COMPOSTING_CENTER

### Facility Information

Setiap fasilitas memiliki:

- Nama fasilitas.
- Jenis fasilitas.
- Alamat.
- Latitude.
- Longitude.
- Jam operasional.
- Nomor kontak.
- Kategori sampah yang diterima.
- Status operasional.
- Foto fasilitas.
- Deskripsi.

Peta menggunakan Leaflet dengan OpenStreetMap sebagai penyedia peta awal.

GreenTrack harus tetap dapat menampilkan daftar fasilitas apabila layanan peta sedang tidak tersedia.

## 6.7. Waste Bank Management

Fitur untuk mengelola operasional bank sampah.

| ID       | Requirement                                          | Priority |
| -------- | ---------------------------------------------------- | -------- |
| FR-WB-01 | Waste Bank dapat mengelola profil fasilitas          | Must     |
| FR-WB-02 | Waste Bank dapat melihat daftar setoran              | Must     |
| FR-WB-03 | Waste Bank dapat mencatat setoran sampah             | Must     |
| FR-WB-04 | Waste Bank dapat menentukan kategori sampah          | Must     |
| FR-WB-05 | Waste Bank dapat mencatat berat aktual               | Must     |
| FR-WB-06 | Waste Bank dapat mencatat nilai setoran jika berlaku | Should   |
| FR-WB-07 | Waste Bank dapat melihat riwayat transaksi           | Must     |
| FR-WB-08 | Waste Bank dapat membuat laporan operasional         | Must     |
| FR-WB-09 | Waste Bank dapat mengelola jam operasional           | Should   |

### Deposit Status

- PENDING
- RECEIVED
- VERIFIED
- REJECTED

### Deposit Record

Setiap transaksi setoran menyimpan:

- Nomor transaksi.
- User.
- Waste Bank.
- Kategori sampah.
- Berat aktual.
- Tanggal setoran.
- Petugas penerima.
- Foto bukti.
- Status transaksi.
- Catatan.

Nilai setoran uang merupakan data opsional dan tidak menjadi fitur pembayaran digital.

## 6.8. Green Points & Reward System

Fitur gamifikasi untuk meningkatkan partisipasi masyarakat.

| ID          | Requirement                                                | Priority |
| ----------- | ---------------------------------------------------------- | -------- |
| FR-POINT-01 | Sistem memberikan poin berdasarkan aktivitas terverifikasi | Must     |
| FR-POINT-02 | User dapat melihat saldo poin                              | Must     |
| FR-POINT-03 | User dapat melihat riwayat poin                            | Must     |
| FR-POINT-04 | Sistem menyediakan achievement                             | Should   |
| FR-POINT-05 | Sistem menyediakan leaderboard                             | Should   |
| FR-POINT-06 | Admin dapat mengelola aturan poin                          | Must     |
| FR-POINT-07 | Sistem mencegah pemberian poin ganda                       | Must     |

### Initial Point Configuration

Konfigurasi awal berikut merupakan aturan simulasi yang dapat diubah admin:

| Aktivitas                         | Poin |
| --------------------------------- | ---: |
| Pickup selesai dan diverifikasi   |   20 |
| Setoran bank sampah terverifikasi |   15 |
| Laporan sampah terverifikasi      |    5 |
| Mengikuti environmental challenge |   10 |

Poin tidak boleh diberikan hanya berdasarkan estimasi berat atau laporan yang belum diverifikasi.

### Achievement Examples

- First Collection — Menyelesaikan aktivitas pertama.
- Green Starter — Mendapatkan 100 poin.
- Recycling Enthusiast — Melakukan 10 aktivitas terverifikasi.
- Eco Champion — Mendapatkan 500 poin.
- Consistent Contributor — Aktif selama empat minggu.

### Point Integrity

Sistem harus menggunakan ledger transaksi poin.

Setiap penambahan atau pengurangan poin harus memiliki:

- User ID.
- Jumlah poin.
- Jenis aktivitas.
- Referensi transaksi.
- Timestamp.
- Status transaksi.

Poin tidak boleh diubah secara langsung tanpa pencatatan transaksi.

## 6.9. Notification System

| ID          | Requirement                                 | Priority |
| ----------- | ------------------------------------------- | -------- |
| FR-NOTIF-01 | Sistem mengirim notifikasi pickup           | Must     |
| FR-NOTIF-02 | Sistem mengirim notifikasi perubahan status | Must     |
| FR-NOTIF-03 | Sistem mengirim notifikasi setoran          | Must     |
| FR-NOTIF-04 | Sistem mengirim notifikasi poin             | Must     |
| FR-NOTIF-05 | User dapat menandai notifikasi telah dibaca | Must     |
| FR-NOTIF-06 | Sistem menyediakan notification history     | Must     |

Jenis notifikasi:

- Pickup Created.
- Pickup Approved.
- Collector Assigned.
- Collector On The Way.
- Pickup Completed.
- Deposit Verified.
- Points Earned.
- Account Notification.
- System Announcement.

Implementasi awal menggunakan in-app notification. Email dan push notification dapat menjadi pengembangan berikutnya.

## 6.10. Educational Content

GreenTrack menyediakan halaman edukasi mengenai pemilahan dan pengelolaan sampah.

Fitur:

- Artikel edukasi.
- Panduan pemilahan sampah.
- Panduan daur ulang.
- Tips pengurangan sampah.
- Kategori artikel.
- Search dan filter artikel.
- Admin content management.

Konten harus memiliki sumber atau proses review sebelum dipublikasikan.

## 6.11. Admin Dashboard & Analytics

Administrator memiliki akses terhadap statistik keseluruhan sistem.

### Dashboard Metrics

- Total registered users.
- Active users.
- Total collectors.
- Total waste banks.
- Total pickup requests.
- Completed pickups.
- Total verified waste weight.
- Total deposits.
- Total points distributed.
- Waste distribution by category.
- Pickup completion rate.

### Analytics

Sistem menyediakan visualisasi:

1. Grafik pengumpulan sampah per bulan.
2. Distribusi sampah berdasarkan kategori.
3. Grafik pickup berdasarkan status.
4. Aktivitas pengguna.
5. Performa collector.
6. Performa waste bank.
7. Statistik kontribusi lingkungan.

Semua statistik harus dihitung berdasarkan transaksi dan data yang valid.

---

# 7. USER FLOW

## 7.1. Registration & Login Flow

1. Pengguna membuka landing page.
2. Pengguna memilih Register.
3. Pengguna mengisi nama, email, dan password.
4. Sistem melakukan validasi.
5. Sistem menyimpan akun dengan role USER.
6. Pengguna melakukan login.
7. Sistem membuat sesi autentikasi.
8. Pengguna diarahkan ke dashboard sesuai role.

## 7.2. AI Waste Classification Flow

1. User membuka menu AI Classification.
2. User memilih gambar.
3. Sistem memvalidasi file.
4. Sistem mengirim gambar ke backend.
5. Backend memanggil AI service.
6. Model melakukan klasifikasi.
7. Sistem menerima kategori dan confidence score.
8. Sistem menampilkan hasil.
9. User dapat menyimpan hasil atau mengoreksi kategori.
10. Riwayat klasifikasi disimpan.

## 7.3. Waste Pickup Flow

1. User membuka menu Waste Pickup.
2. User memilih Create Pickup.
3. User memilih kategori sampah.
4. User memasukkan estimasi berat.
5. User menentukan lokasi pickup.
6. User menentukan jadwal.
7. User mengirim permintaan.
8. Sistem menyimpan pickup dengan status PENDING.
9. Admin atau mekanisme penugasan memverifikasi permintaan.
10. Collector ditugaskan.
11. Collector memperbarui status menjadi ON_THE_WAY.
12. Collector mengambil sampah.
13. Collector memasukkan berat aktual dan bukti.
14. Pickup diverifikasi dan diselesaikan.
15. Sistem memberikan poin.
16. User menerima notifikasi.

## 7.4. Waste Bank Deposit Flow

1. User membuka Recycling Center Locator.
2. User memilih bank sampah.
3. User melihat kategori sampah yang diterima.
4. User melakukan setoran langsung.
5. Waste Bank membuka menu Deposit Management.
6. Waste Bank mencatat transaksi.
7. Waste Bank memasukkan kategori dan berat aktual.
8. Sistem menyimpan transaksi.
9. Transaksi diverifikasi.
10. Sistem memberikan poin jika memenuhi aturan.
11. User menerima notifikasi.

## 7.5. Collector Flow

1. Collector login.
2. Collector membuka dashboard.
3. Collector melihat tugas yang ditugaskan.
4. Collector membuka detail pickup.
5. Collector melihat alamat dan informasi sampah.
6. Collector memperbarui status pekerjaan.
7. Collector mengunggah bukti.
8. Collector memasukkan berat aktual.
9. Sistem memperbarui status.
10. Admin atau sistem memverifikasi penyelesaian.
11. Tugas masuk ke riwayat pekerjaan.

## 7.6. Admin Flow

1. Admin login.
2. Sistem menampilkan admin dashboard.
3. Admin melihat ringkasan aktivitas.
4. Admin memeriksa laporan sampah.
5. Admin mengelola akun dan role.
6. Admin mengelola lokasi fasilitas.
7. Admin mengelola collector.
8. Admin memantau pickup.
9. Admin mengelola konfigurasi poin.
10. Admin menghasilkan laporan analitik.

---

# 8. BUSINESS RULES

## 8.1. General Rules

- Semua aktivitas penting harus memiliki identitas pengguna.
- Semua timestamp disimpan menggunakan UTC dan ditampilkan dalam zona waktu Asia/Jakarta.
- Data yang sudah diverifikasi tidak boleh diubah tanpa proses koreksi.
- Setiap perubahan data penting dicatat dalam audit log.
- Semua data transaksi harus memiliki status yang jelas.

## 8.2. Waste Rules

- Berat sampah harus lebih besar dari nol.
- Berat sampah menggunakan satuan kilogram.
- Kategori sampah harus berasal dari kategori yang terdaftar.
- Gambar harus sesuai dengan format yang diizinkan.
- Data sampah yang belum diverifikasi tidak dihitung dalam total sampah terkelola.

## 8.3. Pickup Rules

- User hanya dapat membuat pickup untuk dirinya sendiri.
- Pickup wajib memiliki alamat dan koordinat lokasi.
- Pickup harus memiliki jadwal.
- Collector hanya dapat menangani tugas yang diberikan kepadanya.
- Status pickup harus mengikuti transisi yang diizinkan.
- Pembatalan pickup harus mencatat alasan.
- Pickup selesai membutuhkan berat aktual dan bukti.

## 8.4. Reward Rules

- Poin diberikan hanya untuk aktivitas yang memenuhi syarat.
- Satu transaksi tidak boleh menghasilkan poin lebih dari satu kali.
- Poin yang sudah diberikan memiliki referensi transaksi.
- Koreksi poin harus menghasilkan transaksi ledger baru.
- Poin tidak boleh diberikan untuk aktivitas yang ditolak atau dibatalkan.

---

# 9. DATABASE REQUIREMENTS

## 9.1. Database Technology

Database utama menggunakan PostgreSQL.

Alasan pemilihan:

- Mendukung relasi data yang kompleks.
- Mendukung transaksi database.
- Mendukung JSONB untuk data fleksibel.
- Mendukung PostGIS untuk kebutuhan geografis.
- Memiliki integritas data yang kuat.

## 9.2. Database Entities

| Entity                    | Fungsi                               |
| ------------------------- | ------------------------------------ |
| users                     | Menyimpan akun                       |
| user_profiles             | Menyimpan profil                     |
| roles                     | Menyimpan role                       |
| waste_categories          | Menyimpan kategori sampah            |
| waste_classifications     | Menyimpan hasil AI                   |
| waste_reports             | Menyimpan laporan sampah             |
| facilities                | Menyimpan lokasi fasilitas           |
| facility_categories       | Menyimpan jenis fasilitas            |
| facility_waste_categories | Relasi fasilitas dan kategori sampah |
| pickup_requests           | Menyimpan permintaan pickup          |
| pickup_assignments        | Menyimpan penugasan petugas          |
| pickup_status_histories   | Riwayat perubahan status             |
| waste_deposits            | Menyimpan setoran bank sampah        |
| waste_deposit_items       | Detail kategori dan berat setoran    |
| collectors                | Data tambahan petugas                |
| waste_bank_profiles       | Data pengelola fasilitas             |
| point_transactions        | Ledger poin                          |
| achievements              | Master achievement                   |
| user_achievements         | Achievement pengguna                 |
| notifications             | Data notifikasi                      |
| articles                  | Konten edukasi                       |
| article_categories        | Kategori artikel                     |
| reviews                   | Rating dan ulasan                    |
| audit_logs                | Catatan aktivitas sistem             |

## 9.3. Database Relationship

Relasi utama:

- User memiliki satu role.
- User memiliki satu profile.
- User dapat memiliki banyak waste reports.
- User dapat memiliki banyak waste classifications.
- User dapat membuat banyak pickup requests.
- Pickup request dapat memiliki satu atau lebih assignment sesuai kebutuhan desain.
- Collector dapat memiliki banyak assignment.
- Pickup request memiliki banyak status history.
- Facility memiliki banyak waste categories melalui tabel penghubung.
- Waste bank mengelola satu atau lebih facility.
- User dapat memiliki banyak waste deposits.
- Waste deposit memiliki banyak deposit items.
- User memiliki banyak point transactions.
- User dapat memperoleh banyak achievements.
- User memiliki banyak notifications.

## 9.4. Core Database Schema

### Table: users

| Field             | Type         | Constraint   |
| ----------------- | ------------ | ------------ |
| id                | BIGINT       | PK           |
| name              | VARCHAR(150) | NOT NULL     |
| email             | VARCHAR(255) | UNIQUE       |
| password          | VARCHAR(255) | NOT NULL     |
| role_id           | BIGINT       | FK           |
| is_active         | BOOLEAN      | DEFAULT TRUE |
| email_verified_at | TIMESTAMP    | NULL         |
| created_at        | TIMESTAMP    |              |
| updated_at        | TIMESTAMP    |              |

### Table: user_profiles

| Field      | Type          | Constraint       |
| ---------- | ------------- | ---------------- |
| id         | BIGINT        | PK               |
| user_id    | BIGINT        | FK, UNIQUE       |
| phone      | VARCHAR(30)   | NULL             |
| avatar     | TEXT          | NULL             |
| address    | TEXT          | NULL             |
| city       | VARCHAR(100)  | DEFAULT Surabaya |
| district   | VARCHAR(100)  | NULL             |
| latitude   | DECIMAL(10,7) | NULL             |
| longitude  | DECIMAL(10,7) | NULL             |
| created_at | TIMESTAMP     |                  |
| updated_at | TIMESTAMP     |                  |

### Table: waste_categories

| Field          | Type         | Constraint   |
| -------------- | ------------ | ------------ |
| id             | BIGINT       | PK           |
| code           | VARCHAR(50)  | UNIQUE       |
| name           | VARCHAR(100) | NOT NULL     |
| description    | TEXT         | NULL         |
| disposal_guide | TEXT         | NULL         |
| is_active      | BOOLEAN      | DEFAULT TRUE |

### Table: waste_classifications

| Field                 | Type         | Constraint |
| --------------------- | ------------ | ---------- |
| id                    | BIGINT       | PK         |
| user_id               | BIGINT       | FK         |
| image_path            | TEXT         | NOT NULL   |
| predicted_category_id | BIGINT       | FK, NULL   |
| corrected_category_id | BIGINT       | FK, NULL   |
| confidence_score      | DECIMAL(5,4) | NULL       |
| model_version         | VARCHAR(100) | NULL       |
| classification_status | VARCHAR(30)  | NOT NULL   |
| created_at            | TIMESTAMP    |            |

### Table: waste_reports

| Field               | Type          | Constraint      |
| ------------------- | ------------- | --------------- |
| id                  | BIGINT        | PK              |
| user_id             | BIGINT        | FK              |
| category_id         | BIGINT        | FK              |
| estimated_weight    | DECIMAL(10,2) | NOT NULL        |
| image_path          | TEXT          | NULL            |
| description         | TEXT          | NULL            |
| latitude            | DECIMAL(10,7) | NULL            |
| longitude           | DECIMAL(10,7) | NULL            |
| verification_status | VARCHAR(30)   | DEFAULT PENDING |
| verified_by         | BIGINT        | FK, NULL        |
| created_at          | TIMESTAMP     |                 |
| updated_at          | TIMESTAMP     |                 |

### Table: facilities

| Field               | Type          | Constraint                   |
| ------------------- | ------------- | ---------------------------- |
| id                  | BIGINT        | PK                           |
| owner_user_id       | BIGINT        | FK, NULL                     |
| name                | VARCHAR(200)  | NOT NULL                     |
| type                | VARCHAR(50)   | NOT NULL                     |
| address             | TEXT          | NOT NULL                     |
| latitude            | DECIMAL(10,7) | NOT NULL                     |
| longitude           | DECIMAL(10,7) | NOT NULL                     |
| phone               | VARCHAR(30)   | NULL                         |
| operating_hours     | JSONB         | NULL                         |
| operational_status  | VARCHAR(30)   | DEFAULT PENDING_VERIFICATION |
| verification_status | VARCHAR(30)   | DEFAULT PENDING              |
| description         | TEXT          | NULL                         |
| created_at          | TIMESTAMP     |                              |
| updated_at          | TIMESTAMP     |                              |

### Table: facility_waste_categories

| Field            | Type   | Constraint |
| ---------------- | ------ | ---------- |
| facility_id      | BIGINT | FK         |
| category_id      | BIGINT | FK         |
| acceptance_notes | TEXT   | NULL       |

Primary key: facility_id + category_id.

### Table: pickup_requests

| Field            | Type          | Constraint      |
| ---------------- | ------------- | --------------- |
| id               | BIGINT        | PK              |
| user_id          | BIGINT        | FK              |
| category_id      | BIGINT        | FK              |
| estimated_weight | DECIMAL(10,2) | NOT NULL        |
| actual_weight    | DECIMAL(10,2) | NULL            |
| pickup_address   | TEXT          | NOT NULL        |
| latitude         | DECIMAL(10,7) | NOT NULL        |
| longitude        | DECIMAL(10,7) | NOT NULL        |
| scheduled_at     | TIMESTAMP     | NOT NULL        |
| status           | VARCHAR(30)   | DEFAULT PENDING |
| notes            | TEXT          | NULL            |
| evidence_path    | TEXT          | NULL            |
| completed_at     | TIMESTAMP     | NULL            |
| created_at       | TIMESTAMP     |                 |
| updated_at       | TIMESTAMP     |                 |

### Table: pickup_assignments

| Field             | Type        | Constraint |
| ----------------- | ----------- | ---------- |
| id                | BIGINT      | PK         |
| pickup_request_id | BIGINT      | FK         |
| collector_id      | BIGINT      | FK         |
| assigned_by       | BIGINT      | FK         |
| assigned_at       | TIMESTAMP   |            |
| accepted_at       | TIMESTAMP   | NULL       |
| completed_at      | TIMESTAMP   | NULL       |
| assignment_status | VARCHAR(30) | NOT NULL   |

### Table: pickup_status_histories

| Field             | Type        | Constraint |
| ----------------- | ----------- | ---------- |
| id                | BIGINT      | PK         |
| pickup_request_id | BIGINT      | FK         |
| changed_by        | BIGINT      | FK         |
| old_status        | VARCHAR(30) | NULL       |
| new_status        | VARCHAR(30) | NOT NULL   |
| notes             | TEXT        | NULL       |
| created_at        | TIMESTAMP   |            |

### Table: waste_deposits

| Field             | Type          | Constraint      |
| ----------------- | ------------- | --------------- |
| id                | BIGINT        | PK              |
| user_id           | BIGINT        | FK              |
| facility_id       | BIGINT        | FK              |
| transaction_code  | VARCHAR(50)   | UNIQUE          |
| total_weight      | DECIMAL(10,2) | NOT NULL        |
| transaction_value | DECIMAL(12,2) | NULL            |
| status            | VARCHAR(30)   | DEFAULT PENDING |
| received_by       | BIGINT        | FK, NULL        |
| verified_at       | TIMESTAMP     | NULL            |
| created_at        | TIMESTAMP     |                 |

### Table: waste_deposit_items

| Field       | Type          | Constraint |
| ----------- | ------------- | ---------- |
| id          | BIGINT        | PK         |
| deposit_id  | BIGINT        | FK         |
| category_id | BIGINT        | FK         |
| weight      | DECIMAL(10,2) | NOT NULL   |
| unit_price  | DECIMAL(12,2) | NULL       |
| subtotal    | DECIMAL(12,2) | NULL       |

### Table: point_transactions

| Field            | Type        | Constraint |
| ---------------- | ----------- | ---------- |
| id               | BIGINT      | PK         |
| user_id          | BIGINT      | FK         |
| transaction_type | VARCHAR(30) | NOT NULL   |
| reference_type   | VARCHAR(50) | NOT NULL   |
| reference_id     | BIGINT      | NOT NULL   |
| points           | INTEGER     | NOT NULL   |
| description      | TEXT        | NULL       |
| created_at       | TIMESTAMP   |            |

Gunakan unique constraint pada kombinasi user, jenis aktivitas, dan referensi transaksi untuk mencegah poin ganda.

### Table: achievements

| Field             | Type         | Constraint   |
| ----------------- | ------------ | ------------ |
| id                | BIGINT       | PK           |
| name              | VARCHAR(150) | NOT NULL     |
| description       | TEXT         | NULL         |
| icon_path         | TEXT         | NULL         |
| requirement_type  | VARCHAR(50)  | NOT NULL     |
| requirement_value | INTEGER      | NOT NULL     |
| is_active         | BOOLEAN      | DEFAULT TRUE |

### Table: user_achievements

| Field          | Type      | Constraint |
| -------------- | --------- | ---------- |
| id             | BIGINT    | PK         |
| user_id        | BIGINT    | FK         |
| achievement_id | BIGINT    | FK         |
| unlocked_at    | TIMESTAMP |            |

Unique constraint: user_id + achievement_id.

### Table: notifications

| Field        | Type         | Constraint |
| ------------ | ------------ | ---------- |
| id           | BIGINT       | PK         |
| user_id      | BIGINT       | FK         |
| title        | VARCHAR(200) | NOT NULL   |
| message      | TEXT         | NOT NULL   |
| type         | VARCHAR(50)  | NOT NULL   |
| reference_id | BIGINT       | NULL       |
| read_at      | TIMESTAMP    | NULL       |
| created_at   | TIMESTAMP    |            |

### Table: audit_logs

| Field       | Type         | Constraint |
| ----------- | ------------ | ---------- |
| id          | BIGINT       | PK         |
| user_id     | BIGINT       | FK, NULL   |
| action      | VARCHAR(100) | NOT NULL   |
| entity_type | VARCHAR(100) | NOT NULL   |
| entity_id   | BIGINT       | NULL       |
| old_values  | JSONB        | NULL       |
| new_values  | JSONB        | NULL       |
| ip_address  | INET         | NULL       |
| created_at  | TIMESTAMP    |            |

## 9.5. Database Design Rules

- Gunakan foreign key untuk menjaga integritas relasi.
- Gunakan index pada foreign key dan kolom yang sering digunakan untuk pencarian.
- Gunakan soft delete untuk entitas yang membutuhkan riwayat.
- Jangan menyimpan password dalam bentuk plaintext.
- Gunakan transaksi database pada proses yang melibatkan beberapa tabel.
- Gunakan decimal/numeric untuk berat dan nilai uang.
- Gunakan JSONB hanya untuk data fleksibel seperti jam operasional.
- Gunakan UUID atau ID publik terpisah apabila ID internal tidak ingin diekspos.
- Gunakan PostGIS apabila fitur pencarian lokasi berkembang menjadi kebutuhan geospasial kompleks.

---

# 10. API REQUIREMENTS

## 10.1. API Architecture

GreenTrack menggunakan RESTful API.

Base URL development:

`http://localhost:8000/api/v1`

Format komunikasi menggunakan JSON, kecuali proses upload gambar yang menggunakan multipart/form-data.

### Standard Response

Success:

```json
{
  "success": true,
  "message": "Data retrieved successfully",
  "data": {},
  "meta": null
}
```

Error:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "email": [
      "The email field is required."
    ]
  }
}
```

HTTP Status:

| Code | Keterangan            |
| ---- | --------------------- |
| 200  | OK                    |
| 201  | Created               |
| 204  | No Content            |
| 400  | Bad Request           |
| 401  | Unauthorized          |
| 403  | Forbidden             |
| 404  | Not Found             |
| 409  | Conflict              |
| 422  | Validation Error      |
| 429  | Too Many Requests     |
| 500  | Internal Server Error |
| 503  | Service Unavailable   |

## 10.2. Authentication API

| Method | Endpoint              | Fungsi               |
| ------ | --------------------- | -------------------- |
| POST   | /auth/register        | Registrasi           |
| POST   | /auth/login           | Login                |
| POST   | /auth/logout          | Logout               |
| GET    | /auth/me              | Informasi user aktif |
| POST   | /auth/forgot-password | Request reset        |
| POST   | /auth/reset-password  | Reset password       |
| GET    | /profile              | Detail profil        |
| PUT    | /profile              | Update profil        |

## 10.3. Dashboard API

| Method | Endpoint              | Fungsi               |
| ------ | --------------------- | -------------------- |
| GET    | /dashboard/user       | User dashboard       |
| GET    | /dashboard/collector  | Collector dashboard  |
| GET    | /dashboard/waste-bank | Waste bank dashboard |
| GET    | /dashboard/admin      | Admin dashboard      |
| GET    | /dashboard/analytics  | Analytics data       |

## 10.4. AI Classification API

| Method | Endpoint                         | Fungsi                        |
| ------ | -------------------------------- | ----------------------------- |
| POST   | /classifications                 | Upload dan klasifikasi gambar |
| GET    | /classifications                 | Riwayat klasifikasi           |
| GET    | /classifications/{id}            | Detail klasifikasi            |
| PATCH  | /classifications/{id}/correction | Koreksi kategori              |
| DELETE | /classifications/{id}            | Hapus riwayat milik user      |

Request:

`POST /api/v1/classifications`

Content-Type: multipart/form-data

Field:

- image: File gambar.

Example response:

```json
{
  "success": true,
  "message": "Classification completed",
  "data": {
    "id": 102,
    "predicted_category": "PLASTIC",
    "confidence": 0.93,
    "model_version": "greentrack-waste-v1",
    "guide": "Pisahkan dari sampah organik dan bersihkan sebelum disetorkan."
  }
}
```

## 10.5. Waste Report API

| Method | Endpoint                   | Fungsi           |
| ------ | -------------------------- | ---------------- |
| GET    | /waste-reports             | Daftar laporan   |
| POST   | /waste-reports             | Membuat laporan  |
| GET    | /waste-reports/{id}        | Detail laporan   |
| PUT    | /waste-reports/{id}        | Update laporan   |
| DELETE | /waste-reports/{id}        | Hapus laporan    |
| PATCH  | /waste-reports/{id}/verify | Verifikasi admin |

## 10.6. Pickup API

| Method | Endpoint               | Fungsi                    |
| ------ | ---------------------- | ------------------------- |
| GET    | /pickups               | Daftar pickup sesuai role |
| POST   | /pickups               | Membuat pickup            |
| GET    | /pickups/{id}          | Detail pickup             |
| PATCH  | /pickups/{id}/cancel   | Membatalkan pickup        |
| PATCH  | /pickups/{id}/assign   | Menugaskan collector      |
| PATCH  | /pickups/{id}/status   | Memperbarui status        |
| POST   | /pickups/{id}/evidence | Upload bukti              |
| GET    | /pickups/{id}/history  | Riwayat status            |
| GET    | /collector/tasks       | Daftar tugas collector    |

## 10.7. Facility API

| Method | Endpoint                    | Fungsi                 |
| ------ | --------------------------- | ---------------------- |
| GET    | /facilities                 | Daftar fasilitas       |
| POST   | /facilities                 | Membuat fasilitas      |
| GET    | /facilities/{id}            | Detail fasilitas       |
| PUT    | /facilities/{id}            | Update fasilitas       |
| DELETE | /facilities/{id}            | Menghapus fasilitas    |
| GET    | /facilities/nearby          | Fasilitas terdekat     |
| GET    | /facilities/{id}/categories | Kategori yang diterima |

Parameter pencarian nearby:

- latitude
- longitude
- radius
- category

## 10.8. Waste Bank API

| Method | Endpoint              | Fungsi                |
| ------ | --------------------- | --------------------- |
| GET    | /deposits             | Daftar setoran        |
| POST   | /deposits             | Membuat setoran       |
| GET    | /deposits/{id}        | Detail setoran        |
| PATCH  | /deposits/{id}/verify | Verifikasi setoran    |
| PATCH  | /deposits/{id}/reject | Menolak setoran       |
| GET    | /waste-bank/analytics | Statistik bank sampah |

## 10.9. Green Points API

| Method | Endpoint         | Fungsi               |
| ------ | ---------------- | -------------------- |
| GET    | /points/balance  | Saldo poin           |
| GET    | /points/history  | Riwayat poin         |
| GET    | /achievements    | Daftar achievement   |
| GET    | /achievements/my | Achievement pengguna |
| GET    | /leaderboard     | Leaderboard          |

## 10.10. Notification API

| Method | Endpoint                 | Fungsi              |
| ------ | ------------------------ | ------------------- |
| GET    | /notifications           | Daftar notifikasi   |
| PATCH  | /notifications/{id}/read | Tandai dibaca       |
| PATCH  | /notifications/read-all  | Tandai semua dibaca |
| DELETE | /notifications/{id}      | Hapus notifikasi    |

## 10.11. Admin API

| Method | Endpoint                 | Fungsi               |
| ------ | ------------------------ | -------------------- |
| GET    | /admin/users             | Daftar pengguna      |
| PATCH  | /admin/users/{id}/role   | Mengubah role        |
| PATCH  | /admin/users/{id}/status | Mengubah status akun |
| GET    | /admin/collectors        | Daftar petugas       |
| GET    | /admin/waste-banks       | Daftar bank sampah   |
| GET    | /admin/audit-logs        | Audit log            |
| GET    | /admin/reports           | Laporan sistem       |
| GET    | /admin/analytics         | Analitik global      |
| GET    | /admin/point-rules       | Aturan poin          |
| PUT    | /admin/point-rules       | Mengubah aturan poin |

## 10.12. API Security Rules

- Semua endpoint privat harus membutuhkan autentikasi.
- Endpoint harus menerapkan authorization berdasarkan role dan kepemilikan data.
- Input harus divalidasi di backend.
- File upload harus divalidasi berdasarkan MIME type dan ukuran.
- API harus memiliki rate limiting.
- Error tidak boleh membocorkan stack trace atau informasi sensitif.
- Endpoint perubahan status harus memvalidasi transisi status.
- Operasi pemberian poin harus idempotent.
- Endpoint admin harus memiliki proteksi akses khusus.

---

# 11. AI SYSTEM ARCHITECTURE

## 11.1. AI Service Overview

AI Waste Classification akan dibangun sebagai layanan terpisah menggunakan Python dan FastAPI.

Laravel berfungsi sebagai backend utama, sedangkan FastAPI bertanggung jawab menjalankan model machine learning.

Pemisahan ini memungkinkan pengembangan model AI secara independen dari aplikasi utama.

## 11.2. AI Processing Architecture

```text
User
  |
  v
React Frontend
  |
  v
Laravel API
  |
  v
Image Validation
  |
  v
AI Classification Service
  |
  v
Image Preprocessing
  |
  v
Classification Model
  |
  v
Prediction + Confidence
  |
  v
Laravel API
  |
  v
PostgreSQL
  |
  v
Frontend Result
```

## 11.3. AI Service Endpoint

`POST /predict`

Request:

```json
{
  "image_url": "https://storage.example.com/sample.jpg"
}
```

Response:

```json
{
  "success": true,
  "prediction": {
    "category": "PLASTIC",
    "confidence": 0.93,
    "model_version": "greentrack-waste-v1"
  }
}
```

Endpoint AI harus dilindungi dengan autentikasi service-to-service. URL gambar hanya boleh berasal dari storage yang telah diverifikasi.

## 11.4. Model Evaluation

Model tidak hanya dinilai berdasarkan akurasi keseluruhan.

Metrik evaluasi:

- Accuracy.
- Precision.
- Recall.
- F1-Score.
- Confusion Matrix.
- Per-Class Performance.

Target awal evaluasi internal:

- Accuracy minimal 85% pada test set yang representatif.
- F1-score per kelas dipantau untuk mencegah kelas tertentu memiliki performa buruk.
- Model tidak boleh dipublikasikan hanya berdasarkan hasil training.
- Dataset harus dipisahkan menjadi training, validation, dan test set.

Target tersebut merupakan sasaran engineering awal, bukan jaminan performa model di kondisi penggunaan nyata.

## 11.5. AI Failure Handling

Jika layanan AI mengalami gangguan:

1. Sistem menampilkan pesan bahwa klasifikasi belum dapat dilakukan.
2. Gambar tidak boleh hilang sebelum proses selesai jika penyimpanannya berhasil.
3. Pengguna dapat mencoba kembali.
4. Pengguna dapat memilih kategori secara manual.
5. Backend mencatat kegagalan untuk keperluan monitoring.

---

# 12. SYSTEM ARCHITECTURE

## 12.1. Technology Stack

| Layer                | Technology                         |
| -------------------- | ---------------------------------- |
| Frontend             | React                              |
| Programming Language | TypeScript                         |
| Build Tool           | Vite                               |
| Styling              | Tailwind CSS                       |
| UI Components        | shadcn/ui                          |
| Backend              | Laravel                            |
| Backend Language     | PHP                                |
| API                  | RESTful API                        |
| Authentication       | Laravel Sanctum                    |
| Database             | PostgreSQL                         |
| GIS                  | PostGIS                            |
| AI Service           | Python + FastAPI                   |
| ML Framework         | PyTorch                            |
| Map                  | Leaflet + OpenStreetMap            |
| Charts               | Recharts                           |
| File Storage         | Cloudinary / S3-compatible storage |
| Testing Frontend     | Vitest + React Testing Library     |
| Testing Backend      | PHPUnit / Pest                     |
| API Testing          | Postman                            |
| Deployment Frontend  | Vercel / Nginx                     |
| Deployment Backend   | VPS + Nginx                        |
| Version Control      | Git + GitHub                       |

## 12.2. High-Level Architecture

```text
                  GREEN TRACK USERS
                         |
                         v
                 REACT FRONTEND
                         |
                    HTTPS / API
                         |
                         v
                  LARAVEL BACKEND
                         |
        +----------------+----------------+
        |                |                |
        v                v                v
   PostgreSQL       AI Service       File Storage
        |           FastAPI           Images
        |                |
        |                v
        |          ML Classification
        |
        v
    Application Data

External Services:
- OpenStreetMap
- Leaflet
- Email Provider (optional)
```

## 12.3. Backend Structure

Backend Laravel menggunakan pemisahan tanggung jawab:

- Controllers: menerima HTTP request.
- Requests: melakukan validasi input.
- Services: menjalankan business logic.
- Models: mengelola entitas database.
- Policies: mengatur authorization.
- Resources: memformat response API.
- Jobs: menjalankan pekerjaan asynchronous.
- Events: menangani perubahan aktivitas.
- Notifications: mengirim notifikasi.

Contoh struktur folder:

```text
backend/
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   ├── Requests/
│   │   └── Resources/
│   ├── Models/
│   ├── Services/
│   ├── Policies/
│   ├── Jobs/
│   ├── Events/
│   └── Notifications/
├── database/
│   ├── migrations/
│   ├── seeders/
│   └── factories/
├── routes/
│   └── api.php
├── tests/
├── storage/
└── composer.json
```

## 12.4. Frontend Structure

Frontend menggunakan pendekatan modular berdasarkan fitur.

```text
frontend/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   └── shared/
│   ├── features/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── classification/
│   │   ├── waste-reports/
│   │   ├── pickups/
│   │   ├── facilities/
│   │   ├── waste-bank/
│   │   ├── rewards/
│   │   ├── notifications/
│   │   └── admin/
│   ├── hooks/
│   ├── lib/
│   ├── services/
│   ├── routes/
│   ├── types/
│   ├── utils/
│   ├── App.tsx
│   └── main.tsx
├── package.json
└── vite.config.ts
```

## 12.5. Deployment Architecture

Development:

- Frontend: localhost:5173.
- Backend: localhost:8000.
- AI Service: localhost:8001.
- Database: PostgreSQL local instance.

Production:

- Frontend menggunakan HTTPS.
- Backend menggunakan HTTPS.
- AI Service tidak diekspos secara publik tanpa autentikasi.
- Database hanya dapat diakses oleh backend.
- File disimpan di object storage.
- Environment variables digunakan untuk konfigurasi rahasia.

---

# 13. UI/UX DESIGN REQUIREMENTS

## 13.1. Design Direction

GreenTrack menggunakan desain modern SaaS dengan pendekatan:

**Modern Eco-Tech Dashboard**

Karakter visual:

- Clean.
- Minimalist.
- Modern.
- Friendly.
- Data-driven.
- Environment-focused.

UI harus terlihat profesional dan tetap mudah digunakan oleh masyarakat umum.

## 13.2. Color Palette

| Nama           | Hex     | Penggunaan         |
| -------------- | ------- | ------------------ |
| Primary Green  | #16A34A | Tombol utama, CTA  |
| Dark Green     | #14532D | Sidebar, heading   |
| Light Green    | #DCFCE7 | Background section |
| Accent Lime    | #A3E635 | Highlight          |
| Background     | #F8FAFC | Background halaman |
| Surface        | #FFFFFF | Card               |
| Text Primary   | #0F172A | Teks utama         |
| Text Secondary | #64748B | Teks pendukung     |
| Warning        | #F59E0B | Peringatan         |
| Danger         | #DC2626 | Error              |

## 13.3. Typography

Rekomendasi:

- Font utama: Inter.
- Heading: Semibold atau Bold.
- Body: Regular.
- Button: Medium.

## 13.4. Layout Principles

### Desktop

- Sidebar navigasi di sebelah kiri.
- Topbar berisi search, notification, dan profile.
- Main content menggunakan grid.
- Dashboard menggunakan cards dan charts.
- Table memiliki filter dan pagination.

### Mobile

- Navigasi menggunakan bottom navigation atau mobile drawer.
- Dashboard cards tersusun vertikal.
- Form menggunakan layout satu kolom.
- Peta dapat dibuka secara penuh.
- Tombol utama mudah dijangkau.
- Semua tabel harus memiliki alternatif tampilan responsif.

## 13.5. Navigation Structure

### Public Navigation

- Home
- About
- How It Works
- Recycling Centers
- Education
- Login
- Register

### User Navigation

- Dashboard
- AI Classification
- Waste Reports
- Waste Pickup
- Recycling Map
- Green Points
- History
- Education
- Profile
- Settings

### Collector Navigation

- Dashboard
- My Tasks
- Pickup History
- Notifications
- Profile

### Waste Bank Navigation

- Dashboard
- Facility Profile
- Waste Deposits
- Deposit History
- Waste Analytics
- Notifications
- Profile

### Admin Navigation

- Dashboard
- User Management
- Collector Management
- Waste Bank Management
- Facility Management
- Waste Reports
- Pickup Management
- Deposit Management
- Reward Management
- Article Management
- Analytics
- Audit Logs
- Settings

## 13.6. Main Page Requirements

### Landing Page

Section:

1. Hero section.
2. Problem statement.
3. How GreenTrack Works.
4. Main features.
5. Environmental impact.
6. Recycling center preview.
7. Educational content preview.
8. Call to action.
9. Footer.

### User Dashboard

Section:

1. Welcome message.
2. Environmental summary.
3. Quick actions.
4. Waste statistics.
5. Recent activities.
6. Green Points.
7. Recent notifications.

### AI Classification Page

Section:

1. Page heading.
2. Image upload area.
3. Image preview.
4. Analyze button.
5. Loading state.
6. Classification result.
7. Confidence indicator.
8. Waste management guide.
9. Save and correction actions.

### Pickup Page

Section:

1. Pickup request form.
2. Category selector.
3. Weight estimate.
4. Location selection.
5. Schedule selector.
6. Notes.
7. Request confirmation.
8. Pickup history.

### Recycling Map Page

Section:

1. Interactive map.
2. Facility markers.
3. Search field.
4. Category filters.
5. Nearby facility list.
6. Facility details.
7. Operating hours.
8. Accepted waste categories.

### Admin Dashboard

Section:

1. Global statistics.
2. Waste collection chart.
3. Pickup monitoring.
4. Category distribution.
5. User activity.
6. Facility performance.
7. Recent system activities.

## 13.7. UX States

Semua halaman yang mengambil data dari backend harus menyediakan:

- Loading state.
- Empty state.
- Error state.
- Success state.
- Disabled state.
- Confirmation dialog untuk aksi penting.

Contoh empty state:

"Belum ada aktivitas pengumpulan sampah. Mulai kontribusi pertamamu bersama GreenTrack."

Contoh error state:

"Gagal memuat data. Periksa koneksi internet dan coba kembali."

## 13.8. UI/UX Prototype & Design System (Figma)

Prototype interaktif dan Design System awal untuk GreenTrack telah dirancang di Figma mengikuti pendekatan **Modern Eco-Tech Dashboard**, palet warna pada Bagian 13.2, serta tipografi Inter pada Bagian 13.3.

- **Figma File:** [GreenTrack — UI/UX Prototype](https://www.figma.com/design/kXmCzzBv7SfTxe6VCT8bOB)

### Struktur File Figma

| Page | Konten | Keterangan |
| ---- | ------ | ---------- |
| `Design System` | Color Variables (16 token), Spacing & Radius Variables (9 token), Core Components (`Button / Primary`, `Button / Secondary`, `Badge / Verified`, `Card / KPI Stat`) | Fondasi token dan komponen reusable |
| `Prototype Screens` | 6 layar utama Desktop (1440px) | Referensi visual implementasi frontend |

### Daftar Layar Prototype (v1.0)

1. **01 — Landing Page:** Navbar, Hero Section + Surabaya Impact Card, *How It Works*, 6 Modul Utama, dan Footer.
2. **02 — User Dashboard:** Sidebar navigasi, KPI Summary, statistik kategori sampah, kartu *Achievement & Target*, dan tabel aktivitas terbaru.
3. **03 — AI Waste Classification:** Panel upload & pratinjau foto, hasil prediksi kategori + confidence score (`greentrack-waste-v1`), panduan pengelolaan, dan aksi koreksi manual.
4. **04 — Waste Pickup & Tracking:** Form pengajuan pickup, status stepper aktif (`PENDING` → `COMPLETED`), dan riwayat penjemputan.
5. **05 — Recycling Center Locator:** Filter kategori fasilitas, peta interaktif Surabaya (OpenStreetMap), detail fasilitas terverifikasi, dan daftar fasilitas terdekat.
6. **06 — Admin Dashboard & Analytics:** KPI global Surabaya, grafik pengumpulan sampah bulanan, monitoring status pickup harian, dan audit log sistem.

---

# 14. NON-FUNCTIONAL REQUIREMENTS

## 14.1. Performance

| ID          | Requirement                                                                               |
| ----------- | ----------------------------------------------------------------------------------------- |
| NFR-PERF-01 | API umum memiliki target response time P95 di bawah 500 ms pada beban uji yang ditentukan |
| NFR-PERF-02 | Dashboard harus menggunakan pagination untuk dataset besar                                |
| NFR-PERF-03 | Gambar harus dikompresi sebelum atau selama proses upload                                 |
| NFR-PERF-04 | Proses AI memiliki loading indicator                                                      |
| NFR-PERF-05 | Query database harus menggunakan index yang sesuai                                        |
| NFR-PERF-06 | Proses berat dapat dijalankan melalui background job                                      |

Target performa merupakan sasaran pengujian pada lingkungan yang ditentukan, bukan jaminan pada semua perangkat dan jaringan.

## 14.2. Security

| ID         | Requirement                                                   |
| ---------- | ------------------------------------------------------------- |
| NFR-SEC-01 | Password harus menggunakan hashing yang aman                  |
| NFR-SEC-02 | Sistem harus menerapkan RBAC                                  |
| NFR-SEC-03 | Semua endpoint privat membutuhkan autentikasi                 |
| NFR-SEC-04 | Sistem harus mencegah akses data lintas pengguna tanpa izin   |
| NFR-SEC-05 | Upload gambar harus divalidasi                                |
| NFR-SEC-06 | Sistem harus menerapkan rate limiting                         |
| NFR-SEC-07 | Sistem harus menggunakan HTTPS di production                  |
| NFR-SEC-08 | Secret key tidak boleh disimpan di repository                 |
| NFR-SEC-09 | Sistem harus mencatat aktivitas administratif                 |
| NFR-SEC-10 | Sistem harus memiliki proteksi terhadap SQL injection dan XSS |

## 14.3. Reliability

- Sistem harus menangani kegagalan AI service.
- Sistem harus menangani kegagalan upload.
- Sistem harus mencegah transaksi poin ganda.
- Sistem harus menjaga konsistensi status pickup.
- Sistem harus menyediakan backup database.
- Sistem harus memiliki mekanisme logging error.

## 14.4. Scalability

- Backend harus menggunakan modular architecture.
- AI service harus dapat dikembangkan secara terpisah.
- Query harus mendukung pagination.
- File storage harus dapat dipindahkan ke layanan object storage.
- Database harus mendukung pertumbuhan data transaksi.

## 14.5. Usability

- Aplikasi harus mudah digunakan pengguna nonteknis.
- Form harus memiliki label dan validasi yang jelas.
- Navigasi harus konsisten.
- Pesan error harus mudah dipahami.
- Aksi penting harus memiliki konfirmasi.

## 14.6. Compatibility

Browser yang ditargetkan:

- Google Chrome.
- Microsoft Edge.
- Mozilla Firefox.
- Safari.

Resolusi minimum desain:

- Mobile: 360 px.
- Tablet: 768 px.
- Desktop: 1280 px.

## 14.7. Accessibility

- Kontras warna harus memadai.
- Form harus memiliki label.
- Navigasi dapat digunakan dengan keyboard.
- Gambar informatif memiliki alternative text.
- Status tidak boleh dibedakan hanya melalui warna.

## 14.8. Privacy

- Lokasi pribadi hanya digunakan untuk kebutuhan layanan yang relevan.
- Lokasi pengguna tidak boleh dipublikasikan tanpa persetujuan.
- Foto pengguna tidak boleh digunakan untuk pelatihan model tanpa dasar izin yang sesuai.
- Pengguna dapat meminta penghapusan akun sesuai kebijakan penyimpanan data.
- Informasi sensitif tidak boleh muncul pada halaman publik.

---

# 15. DATA VALIDATION & ERROR HANDLING

## 15.1. Registration Validation

| Field                 | Rule                            |
| --------------------- | ------------------------------- |
| Name                  | Required, maksimal 150 karakter |
| Email                 | Required, valid email, unique   |
| Password              | Required, minimal 8 karakter    |
| Password Confirmation | Harus sama dengan password      |

## 15.2. Image Validation

| Rule              | Ketentuan                        |
| ----------------- | -------------------------------- |
| Format            | JPG, JPEG, PNG, WebP             |
| Maximum Size      | 5 MB                             |
| Empty File        | Rejected                         |
| Invalid MIME      | Rejected                         |
| Unsupported Image | Menampilkan error                |
| AI Failure        | Retry atau manual classification |

## 15.3. Waste Validation

- Category wajib dipilih.
- Weight harus positif.
- Location wajib untuk pickup.
- Image bersifat wajib jika diperlukan oleh proses verifikasi.
- User tidak boleh mengirim transaksi kosong.

## 15.4. Pickup Validation

- Jadwal tidak boleh berada di masa lalu.
- Lokasi harus memiliki koordinat valid.
- Status harus mengikuti aturan transisi.
- Collector harus aktif.
- Berat aktual harus positif.
- Bukti pengambilan wajib sebelum penyelesaian.

---

# 16. TESTING STRATEGY

## 16.1. Unit Testing

Pengujian unit untuk:

- Authentication.
- Waste classification processing.
- Point calculation.
- Pickup status validation.
- Weight validation.
- Permission checks.
- Deposit calculations.

## 16.2. Integration Testing

Pengujian integrasi untuk:

- Frontend dengan backend.
- Backend dengan PostgreSQL.
- Backend dengan AI service.
- Backend dengan object storage.
- Backend dengan notification service.

## 16.3. End-to-End Testing

Skenario:

1. User register dan login.
2. User mengklasifikasikan sampah.
3. User membuat pickup.
4. Admin menugaskan collector.
5. Collector menyelesaikan pickup.
6. User menerima poin.
7. Waste Bank menerima setoran.
8. Admin melihat data analytics.

## 16.4. Security Testing

- Percobaan akses tanpa token.
- Percobaan akses data user lain.
- Percobaan akses fitur admin dari user biasa.
- Percobaan upload file tidak valid.
- Percobaan manipulasi status pickup.
- Percobaan duplikasi transaksi poin.

## 16.5. Performance Testing

- API response time.
- Concurrent login.
- Concurrent pickup creation.
- Dashboard query performance.
- Image upload performance.
- AI inference performance.

---

# 17. ACCEPTANCE CRITERIA

Acceptance criteria digunakan sebagai dasar bahwa suatu fitur dapat dinyatakan selesai.

## 17.1. Authentication

**AC-AUTH-01**

Given pengguna belum memiliki akun,

When pengguna mengisi data registrasi yang valid,

Then sistem membuat akun baru dengan role USER.

**AC-AUTH-02**

Given pengguna memiliki akun aktif,

When pengguna memasukkan email dan password yang benar,

Then sistem memberikan akses ke dashboard.

**AC-AUTH-03**

Given pengguna tidak memiliki izin admin,

When pengguna mencoba mengakses endpoint admin,

Then sistem mengembalikan HTTP 403.

## 17.2. AI Classification

**AC-AI-01**

Given pengguna mengunggah gambar dengan format yang didukung,

When pengguna menjalankan klasifikasi,

Then sistem mengembalikan prediksi kategori, confidence score, dan panduan pengelolaan jika model berhasil melakukan prediksi.

**AC-AI-02**

Given pengguna mengunggah file yang tidak didukung,

When file diproses,

Then sistem menolak file dan menampilkan pesan validasi.

**AC-AI-03**

Given AI menghasilkan confidence di bawah threshold,

When hasil ditampilkan,

Then sistem memberikan peringatan dan memungkinkan pengguna melakukan koreksi manual.

**AC-AI-04**

Given AI service sedang tidak tersedia,

When pengguna meminta klasifikasi,

Then sistem menampilkan pesan kegagalan tanpa merusak data pengguna.

## 17.3. Waste Reports

**AC-WASTE-01**

Given user telah login,

When user membuat laporan dengan data valid,

Then sistem menyimpan laporan dengan status PENDING.

**AC-WASTE-02**

Given laporan belum diverifikasi,

When dashboard menghitung total sampah terkelola,

Then laporan tersebut tidak dimasukkan ke total terverifikasi.

## 17.4. Pickup

**AC-PICK-01**

Given user telah login,

When user mengirim pickup request dengan data lengkap,

Then sistem menyimpan permintaan dengan status PENDING.

**AC-PICK-02**

Given pickup telah ditugaskan kepada collector,

When collector memperbarui status,

Then sistem menyimpan perubahan dan riwayat status.

**AC-PICK-03**

Given pickup belum memiliki berat aktual dan bukti,

When collector mencoba menyelesaikan pickup,

Then sistem menolak proses penyelesaian.

**AC-PICK-04**

Given pickup telah selesai dan diverifikasi,

When sistem memproses reward,

Then sistem memberikan poin satu kali sesuai konfigurasi.

## 17.5. Recycling Center

**AC-MAP-01**

Given data fasilitas telah tersedia,

When user membuka halaman map,

Then sistem menampilkan fasilitas berdasarkan koordinat.

**AC-MAP-02**

Given user memilih fasilitas,

When detail fasilitas dibuka,

Then sistem menampilkan nama, alamat, kategori yang diterima, dan status verifikasi.

## 17.6. Waste Bank

**AC-WB-01**

Given Waste Bank memiliki akun aktif,

When operator membuat setoran baru,

Then sistem menyimpan data transaksi dengan status PENDING.

**AC-WB-02**

Given transaksi telah diverifikasi,

When transaksi ditampilkan pada dashboard,

Then berat aktual masuk dalam laporan operasional.

## 17.7. Green Points

**AC-POINT-01**

Given user menyelesaikan aktivitas yang memenuhi syarat,

When transaksi diverifikasi,

Then sistem membuat point transaction.

**AC-POINT-02**

Given suatu aktivitas telah mendapatkan poin,

When proses pemberian poin dijalankan kembali,

Then sistem tidak membuat transaksi poin duplikat.

## 17.8. Admin Dashboard

**AC-ADMIN-01**

Given admin login,

When admin membuka dashboard,

Then sistem menampilkan statistik dari data database.

**AC-ADMIN-02**

Given terdapat data pickup dan setoran yang telah diverifikasi,

When admin membuka analytics,

Then sistem menampilkan agregasi berdasarkan kategori dan periode.

---

# 18. PROJECT DEVELOPMENT ROADMAP

Pengembangan dibagi menjadi beberapa fase.

## Phase 1 — Foundation & Setup

Target:

- Membuat repository.
- Setup React.
- Setup Laravel.
- Setup PostgreSQL.
- Setup AI service.
- Konfigurasi environment.
- Membuat design system.
- Membuat database migration.

Deliverable:

- Project skeleton.
- Database awal.
- Landing page dasar.
- Struktur backend dan frontend.

## Phase 2 — Authentication & User Management

Target:

- Registrasi.
- Login.
- Logout.
- Role management.
- Profile.
- Authorization.
- Protected routes.

Deliverable:

- Sistem autentikasi berjalan.
- Role-based dashboard.

## Phase 3 — Waste Management

Target:

- Waste categories.
- Waste reports.
- Image upload.
- Waste history.
- Admin verification.

Deliverable:

- Sistem laporan sampah.

## Phase 4 — AI Integration

Target:

- Dataset preparation.
- Model training.
- Model evaluation.
- FastAPI service.
- Laravel integration.
- Classification history.

Deliverable:

- AI classification berjalan.

## Phase 5 — Pickup Management

Target:

- Pickup creation.
- Collector assignment.
- Status tracking.
- Evidence upload.
- Pickup history.
- Notification integration.

Deliverable:

- Sistem penjemputan terintegrasi.

## Phase 6 — Recycling Center & Waste Bank

Target:

- Facility management.
- Interactive map.
- Nearby search.
- Deposit management.
- Waste Bank dashboard.

Deliverable:

- Sistem fasilitas dan bank sampah.

## Phase 7 — Gamification & Analytics

Target:

- Point transactions.
- Achievement.
- Leaderboard.
- User dashboard.
- Admin analytics.

Deliverable:

- Reward system dan reporting.

## Phase 8 — Testing & Deployment

Target:

- Unit testing.
- Integration testing.
- E2E testing.
- Security testing.
- Responsive testing.
- Production deployment.
- Documentation.

Deliverable:

- GreenTrack production-ready release.

---

# 19. PROJECT SUCCESS METRICS

Indikator keberhasilan awal untuk mengukur kualitas implementasi:

| Metric             | Target                                              |
| ------------------ | --------------------------------------------------- |
| Registration Flow  | Berhasil tanpa error pada skenario valid            |
| Role Authorization | Seluruh akses ilegal ditolak                        |
| AI Classification  | Memenuhi target evaluasi model                      |
| Pickup Completion  | Status dan riwayat konsisten                        |
| Reward Integrity   | Tidak ada poin ganda                                |
| API Reliability    | Memenuhi target pengujian                           |
| Responsive Design  | Berfungsi pada mobile, tablet, desktop              |
| Dashboard Accuracy | Sesuai data transaksi terverifikasi                 |
| Test Coverage      | Target awal minimal 70% pada business logic backend |

Target ini merupakan sasaran proyek dan harus divalidasi melalui pengujian.

---

# 20. RISKS & MITIGATION

| Risiko                             | Dampak                   | Mitigasi                         |
| ---------------------------------- | ------------------------ | -------------------------------- |
| Dataset AI kurang beragam          | Klasifikasi tidak akurat | Evaluasi dataset dan model       |
| AI service down                    | Klasifikasi gagal        | Retry dan manual input           |
| Data fasilitas tidak akurat        | Pengguna salah lokasi    | Verifikasi dan tanggal pembaruan |
| Collector tidak memperbarui status | Tracking tidak akurat    | Status monitoring dan reminder   |
| Manipulasi poin                    | Reward tidak valid       | Ledger dan idempotency           |
| Upload gambar besar                | Performa menurun         | Compression dan storage          |
| Kebocoran data                     | Risiko privasi           | RBAC, HTTPS, logging             |
| Query dashboard berat              | Respons lambat           | Index, pagination, caching       |
| Penggunaan lokasi tanpa izin       | Risiko privasi           | Consent dan kontrol lokasi       |

---

# 21. ASSUMPTIONS & DEPENDENCIES

## 21.1. Assumptions

- Pengguna memiliki akses internet.
- Pengguna memiliki perangkat dengan browser modern.
- Pengguna memberikan data yang benar.
- Collector memiliki akses ke akun GreenTrack.
- Waste Bank bersedia menggunakan pencatatan digital.
- Data fasilitas Surabaya tersedia untuk proses awal.
- AI model memiliki dataset yang memadai.
- Penggunaan peta mengikuti ketentuan penyedia layanan.

## 21.2. Dependencies

- PostgreSQL.
- Laravel Framework.
- React.
- Python.
- AI model dan dataset.
- OpenStreetMap.
- Leaflet.
- Object storage.
- Email provider jika verifikasi email diaktifkan.

---

# 22. MVP DEFINITION & RELEASE STRATEGY

Walaupun tujuan pengembangan adalah Full System, implementasi sebaiknya menggunakan incremental delivery agar setiap modul dapat diuji sebelum modul berikutnya dikembangkan.

### Release 1 — Core Platform

- Authentication.
- RBAC.
- User Dashboard.
- Waste Reports.
- Facility Management.
- Basic Admin Dashboard.

### Release 2 — Operational System

- AI Classification.
- Pickup Management.
- Collector Dashboard.
- Waste Bank Dashboard.
- Deposit Management.

### Release 3 — Engagement & Analytics

- Green Points.
- Achievement.
- Leaderboard.
- Notification.
- Advanced Analytics.
- Educational Content.

### Release 4 — Stabilization

- Security audit.
- Performance optimization.
- E2E testing.
- Deployment.
- Documentation.

---

# 23. FINAL PRODUCT DEFINITION

GreenTrack merupakan aplikasi pengelolaan sampah berbasis web responsif yang mengintegrasikan masyarakat, petugas, bank sampah, dan administrator ke dalam satu ekosistem digital.

Produk ini memiliki enam kemampuan utama:

1. **AI-Powered Classification:** Membantu mengenali jenis sampah melalui gambar.
2. **Smart Waste Management:** Mengelola laporan dan aktivitas sampah.
3. **Pickup & Tracking:** Menghubungkan masyarakat dengan petugas.
4. **Recycling Center Locator:** Menampilkan lokasi fasilitas pengelolaan sampah.
5. **Green Rewards:** Mendorong partisipasi masyarakat melalui poin dan achievement.
6. **Data Analytics:** Menyediakan informasi operasional untuk pengambilan keputusan.

GreenTrack diharapkan dapat menjadi solusi digital yang mendukung pengelolaan sampah berbasis masyarakat, khususnya di Kota Surabaya.

**Final Product Principle:**

> GreenTrack bukan hanya aplikasi untuk mencatat sampah, tetapi platform yang membantu menghubungkan aktivitas masyarakat dengan proses pengelolaan sampah yang lebih terukur, transparan, dan berkelanjutan.

---

# 24. DEFINITION OF DONE

Project dinyatakan selesai apabila:

- [x] Seluruh role dapat login dan mengakses dashboard masing-masing.
- [ ] Seluruh fitur memiliki backend dan database yang terintegrasi.
- [ ] AI classification dapat memproses gambar dan memberikan hasil.
- [ ] User dapat membuat waste report.
- [ ] User dapat mengajukan pickup.
- [ ] Collector dapat menyelesaikan tugas.
- [ ] Waste Bank dapat mencatat setoran.
- [ ] Fasilitas dapat ditampilkan pada peta.
- [ ] Green Points dapat diberikan secara otomatis setelah verifikasi.
- [ ] Admin dapat mengelola seluruh sistem.
- [ ] Dashboard menampilkan data aktual.
- [ ] Sistem memiliki validasi dan error handling.
- [ ] Hak akses telah diuji.
- [ ] Aplikasi responsif pada desktop dan mobile.
- [ ] Seluruh acceptance criteria utama telah terpenuhi.
- [ ] Aplikasi telah memiliki dokumentasi instalasi dan penggunaan.

**END OF DOCUMENT**
