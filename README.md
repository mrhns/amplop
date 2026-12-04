# Buku Amplop Digital (PWA + Supabase)

Aplikasi pencatatan dan pencarian amplop pernikahan berbasis PWA dengan database bersama Supabase dan deployment statis ke GitHub Pages.

## Fitur

- **PWA**: dapat dipasang ke layar utama (*Add to Home Screen*) dan app shell tetap terbuka saat offline.
- **Database bersama (Supabase)**: semua pengunjung dapat melihat daftar, mencari nama secara langsung, mengurutkan, dan melihat detail.
- **Akses admin aman**: tambah, edit, dan hapus amplop dilindungi oleh Row Level Security (RLS) dan login *magic link* email admin.
- **Sesuai PRD**: form 3 input (Nama, Nominal Rupiah positif, Keterangan opsional), nama duplikat diizinkan, konfirmasi hapus, dan dashboard tanpa total/rata-rata uang.

## 1. Setup Supabase

1. Buat proyek baru di [Supabase](https://supabase.com).
2. Buka **SQL Editor**, salin isi [supabase/schema.sql](supabase/schema.sql), ganti `admin@example.com` dengan email admin yang Anda gunakan, lalu jalankan (*Run*).
3. Buka **Authentication > Providers > Email** dan pastikan Email provider aktif.
4. Buka **Authentication > URL Configuration**:
   - **Site URL**: `https://<username>.github.io/<nama-repo>/` (atau URL custom domain Anda).
   - **Redirect URLs**: tambahkan `https://<username>.github.io/<nama-repo>/**` dan `http://localhost:8080/**` (untuk pengujian lokal).
5. Buka **Project Settings > API** dan salin **Project URL** serta **anon public key** (jangan gunakan `service_role` key di kode klien).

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
