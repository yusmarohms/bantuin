# BANTUIN: Panduan Instalasi dan Menjalankan Aplikasi

Cara untuk menginstal, mengonfigurasi, dan menjalankan aplikasi BANTUIN

## 1. Persyaratan Sistem

Pastikan perangkat sudah memiliki software berikut:

| Software | Keterangan |
|---|---|
| PHP | 8.3 atau versi kompatibel |
| Composer | Dependency manager PHP |
| Node.js | Untuk menjalankan React dan Vite |
| npm | Dependency manager JavaScript |
| MySQL / MariaDB | Database aplikasi |
| Git | Untuk mengambil repository |

Disarankan menggunakan XAMPP untuk menjalankan MySQL/MariaDB secara lokal.

## 2. Clone Repository

Buka terminal dan jalankan:

```bash
git clone https://github.com/yusmarohms/bantuin.git
```

Masuk ke folder project:

```bash
cd bantuin
```

Struktur folder project:

```text
BANTUIN/
│
├── backend/              # Backend Laravel
│
├── frontend/             # Frontend React
│
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## 3. Persiapan Database

1. Buka XAMPP.
2. Jalankan MySQL.
3. Buka phpMyAdmin melalui:

   http://localhost/phpmyadmin

4. Buat database baru dengan nama:

```text
bantuin
```

Database menggunakan MySQL/MariaDB.

## 4. Konfigurasi dan Menjalankan Backend

Backend menggunakan Laravel.

### A. Masuk ke folder backend

Buka terminal pertama dari folder utama project:

```bash
cd backend
```

### B. Instalasi dependency

```bash
composer install
```

Tunggu sampai proses instalasi selesai.

### C. Membuat file environment

Salin file `.env.example` menjadi `.env`.

Untuk Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

### D. Konfigurasi database

Buka file `backend/.env`, kemudian sesuaikan konfigurasi database:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=bantuin
DB_USERNAME=root
DB_PASSWORD=
```

Sesuaikan username dan password dengan konfigurasi MySQL/MariaDB di perangkat masing-masing.

### E. Generate application key

```bash
php artisan key:generate
```

### F. Menjalankan migration

```bash
php artisan migrate
```

Perintah ini akan membuat tabel-tabel yang dibutuhkan aplikasi.

### G. Membuat akun pengujian

Jalankan:

```bash
php artisan db:seed
```

Seeder akan membuat akun pengujian berikut:

| Nama | Email | Password |
|---|---|---|
| Postman Tester | postman-test@example.com | BantuinTest123! |
| Andi Pratama | andi@example.com | BantuinTest123! |
| Siti Amelia | siti@example.com | BantuinTest123! |
| Budi Santoso | budi@example.com | BantuinTest123! |

Catatan:
- Akun dibuat menggunakan Laravel Seeder.
- Akun dengan email yang sama akan diperbarui, bukan dibuat berulang kali.
- Semua akun demo bukan administrator.
- Status verifikasi kampus mengikuti konfigurasi Seeder.
- Akun demo digunakan untuk keperluan pengujian aplikasi.

### H. Menjalankan server Laravel

```bash
php artisan serve
```

Backend berjalan pada:

http://127.0.0.1:8000

Biarkan terminal backend tetap berjalan.

## 5. Konfigurasi dan Menjalankan Frontend

Frontend menggunakan React.js dan Vite.

### A. Buka terminal kedua

Pastikan terminal berada di folder utama project, kemudian jalankan:

```bash
cd frontend
```

### B. Instalasi dependency

```bash
npm install
```

Tunggu hingga proses instalasi selesai.

### C. Konfigurasi API

Buat file `.env.local` di dalam folder `frontend`.

Isi dengan:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Konfigurasi tersebut digunakan agar frontend dapat berkomunikasi dengan backend Laravel.

### D. Menjalankan frontend

```bash
npm run dev
```

Frontend berjalan pada:

http://localhost:5173

Biarkan terminal frontend tetap berjalan.

## 6. Mengakses Aplikasi

Pastikan backend dan frontend berjalan secara bersamaan.

| Komponen | Alamat |
|---|---|
| Frontend React | http://localhost:5173 |
| Backend Laravel | http://127.0.0.1:8000 |
| phpMyAdmin | http://localhost/phpmyadmin |
| Database | localhost:3306 |

Buka browser dan akses:

http://localhost:5173

## 7. Pengujian Login

Gunakan salah satu akun demo yang sudah dibuat melalui Seeder.

Contoh:

**Akun 1 — Postman Tester**

```text
Email    : postman-test@example.com
Password : BantuinTest123!
```

**Akun 2 — Andi Pratama**

```text
Email    : andi@example.com
Password : BantuinTest123!
```

**Akun 3 — Siti Amelia**

```text
Email    : siti@example.com
Password : BantuinTest123!
```

**Akun 4 — Budi Santoso**

```text
Email    : budi@example.com
Password : BantuinTest123!
```

Setiap akun dapat digunakan untuk menguji proses login dan interaksi antar pengguna sesuai fitur yang tersedia.

## 8. Menjalankan Kembali Aplikasi

Jika aplikasi sudah pernah diinstal sebelumnya, langkah menjalankannya cukup sederhana:

1. Jalankan MySQL melalui XAMPP.
2. Buka terminal pertama dan jalankan backend:

```bash
cd backend
php artisan serve
```

3. Buka terminal kedua dan jalankan frontend:

```bash
cd frontend
npm run dev
```

4. Buka browser:

http://localhost:5173

Tidak perlu menjalankan `composer install`, `npm install`, atau migration berulang kali jika instalasi dan konfigurasi sudah selesai.

## 9. Mengambil Perubahan Terbaru dari GitHub

Untuk mendapatkan versi terbaru aplikasi:

```bash
git pull origin main
```

Jika terdapat perubahan pada dependency, jalankan kembali perintah instalasi yang sesuai:

Backend:

```bash
cd backend
composer install
```

Frontend:

```bash
cd frontend
npm install
```

Jika terdapat migration baru:

```bash
cd backend
php artisan migrate
```

## 10. Menyimpan Perubahan ke GitHub

Untuk mengunggah perubahan project:

```bash
git add .
git commit -m "Deskripsi perubahan"
git push origin main
```

## 11. Catatan Penting

- Backend dan frontend harus dijalankan secara bersamaan.
- Database MySQL/MariaDB harus aktif sebelum menjalankan backend.
- File `.env` dan `.env.local` tidak disertakan dalam repository.
- Jangan mengunggah password database, API key, atau token autentikasi ke GitHub.
- Jangan menjalankan `php artisan migrate:fresh` pada database yang berisi data penting karena perintah tersebut menghapus tabel dan membuatnya kembali.
- Akun demo hanya digunakan untuk pengujian dan tidak ditujukan untuk penggunaan produksi.

---

**BANTUIN — Student Task and Service Platform**

Repository: https://github.com/yusmarohms/bantuin
