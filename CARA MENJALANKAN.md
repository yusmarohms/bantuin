# BANTUIN — Persiapan Database Tahap 1

Dokumen ini menjelaskan perubahan fondasi database pada arsip ini. Database lokal belum dijalankan/migrasi oleh pembuat arsip.

## Perubahan

- Menambahkan kolom `google_id`, `nim`, `program_studi`, `fakultas`, dan `profile_completed_at` pada `users`.
- Menambahkan `task_applications` untuk pengajuan pekerjaan.
- Menambahkan `conversations` dan `messages` untuk percakapan per pekerjaan.
- Menambahkan `notifications` dengan struktur polymorphic Laravel agar kompatibel dengan trait `Notifiable`.
- Menambahkan `wallet_transactions` sebagai ledger transaksi saldo, terhubung opsional ke task, payment, dan withdrawal.
- Menambahkan model Eloquent dan relasi dasar untuk tabel baru.
- Mempertahankan koordinat GPS yang sudah ada pada tabel `tasks`: pickup, dropoff, dan delivered.

## Catatan penting

- Ini adalah fondasi skema, bukan implementasi API lengkap untuk semua fitur.
- Status `task_applications`, jenis transaksi wallet, dan aturan alur bisnis perlu dikunci sebelum controller fitur terkait dibuat.
- Tabel notifikasi memakai `notifiable_type` dan `notifiable_id` sehingga dapat digunakan oleh sistem notification Laravel.
- Google OAuth belum diuji terhadap Google Cloud Client ID. Jangan membagikan Client Secret.
- Pembayaran Midtrans belum aktif; integrasi memerlukan kredensial sandbox milik kelompok.

## Setelah diekstrak

1. Pertahankan `.env` lokal milik sendiri. Jangan mengganti dengan `.env.example`.
2. Pastikan `DB_DATABASE=bantuin` dan kredensial sesuai MariaDB lokal.
3. Jalankan `php artisan migrate:status` untuk memastikan database masih kosong.
4. Jika database memang kosong dan sudah dipastikan tidak berisi data penting, jalankan `php artisan migrate`.
5. Jika migration gagal, berhenti dan kirim seluruh pesan error; jangan menjalankan `migrate:fresh`.

## Perintah pemeriksaan

```powershell
php artisan migrate:status
php artisan migrate
php artisan migrate:status
```
