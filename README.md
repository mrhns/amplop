# Buku Amplop Digital (PWA + Supabase)

Aplikasi pencatatan dan pencarian amplop pernikahan berbasis PWA dengan database bersama Supabase dan deployment statis ke GitHub Pages.

## Fitur

- **PWA**: dapat dipasang ke layar utama (*Add to Home Screen*) dan app shell tetap terbuka saat offline.
- **Database bersama (Supabase)**: semua pengunjung dapat melihat daftar, mencari nama secara langsung, mengurutkan, dan melihat detail.
- **Akses admin aman**: tambah, edit, dan hapus amplop dilindungi oleh Row Level Security (RLS) dan login email + password admin.
- **Sesuai PRD**: form 3 input (Nama, Nominal Rupiah positif, Keterangan opsional), nama duplikat diizinkan, konfirmasi hapus, dan dashboard tanpa total/rata-rata uang.

## 1. Setup Supabase

1. Buat proyek baru di [Supabase](https://supabase.com).
2. Buka **SQL Editor**, salin isi [supabase/schema.sql](supabase/schema.sql), ganti `admin@example.com` dengan email admin yang Anda gunakan, lalu jalankan (*Run*).
3. Buka **Authentication > Providers > Email** dan pastikan Email provider aktif.
4. Buka **Authentication > Users > Add user > Create new user**, masukkan email admin (sama dengan yang ada di `schema.sql`) dan password pilihan Anda, lalu centang **Auto Confirm User**.
5. Buka **Project Settings > API** (atau **API Keys**) dan salin **Project URL** serta **anon public / publishable key** (jangan pernah gunakan `service_role` atau `sb_secret_...` key di kode klien maupun GitHub Pages).

## 2. Jalankan Lokal

1. Salin `config.example.js` menjadi `config.js`, lalu isi `supabaseUrl` dan `supabaseAnonKey`.
2. Jalankan server statis dari folder proyek:

```powershell
python -m http.server 8080
```

3. Buka `http://localhost:8080`.

> `config.js` diabaikan oleh `.gitignore` agar kredensial lokal tidak ikut ter-commit.

## 3. Deploy ke GitHub Pages

1. Push repository ini ke GitHub (branch `main`).
2. Di repository GitHub, buka **Settings > Secrets and variables > Actions > Variables** (atau **Secrets**) dan tambahkan:
   - `SUPABASE_URL`: Project URL Supabase Anda
   - `SUPABASE_ANON_KEY`: anon public key Supabase Anda
3. Buka **Settings > Pages**, pada **Build and deployment > Source** pilih **GitHub Actions**.
4. Workflow [deploy-pages.yml](.github/workflows/deploy-pages.yml) akan berjalan otomatis setiap push ke `main` dan menerbitkan situs ke `https://<username>.github.io/<nama-repo>/`.

## Batasan

- GitHub Pages hanya menyajikan berkas statis; koneksi ke Supabase tetap dibutuhkan untuk membaca data terbaru dan melakukan autentikasi/perubahan data.
- Saat offline, tampilan aplikasi dimuat dari cache Service Worker, tetapi data amplop tidak di-cache offline agar catatan bersama selalu sinkron.
