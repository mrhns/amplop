# PRD — Aplikasi Pencatatan Amplop Pernikahan

**Versi:** 1.1  
**Status:** Revised  
**Nama Produk:** Buku Amplop Digital

## 1. Latar Belakang

Ketika menyelenggarakan acara pernikahan, keluarga biasanya menerima banyak amplop dari tamu undangan yang berisi uang.

Selama ini, ketika ingin mencari nama seseorang yang sudah memberikan amplop, keluarga harus memeriksa amplop satu per satu. Proses tersebut membutuhkan waktu dan cukup merepotkan.

Oleh karena itu, dibutuhkan aplikasi pencatatan amplop pernikahan yang dapat menyimpan nama pemberi, nominal uang, dan keterangan sehingga pengguna dapat mencari data dengan mudah tanpa harus membuka amplop fisik satu per satu.

## 2. Tujuan Aplikasi

1. Mencatat nama orang yang memberikan amplop.
2. Mencatat nominal uang dalam amplop.
3. Menambahkan keterangan tambahan untuk setiap pemberian.
4. Mempermudah pencarian nama pemberi.
5. Menampilkan daftar seluruh catatan amplop.
6. Memudahkan pengguna mengubah dan menghapus data.
7. Menyediakan penyimpanan data secara digital.

## 3. Target Pengguna

- Keluarga yang menyelenggarakan pernikahan.
- Petugas penerima amplop.
- Orang yang bertugas mencatat pemberian amplop.
- Keluarga yang ingin menyimpan arsip pemberian dari tamu.

## 4. Fitur Utama

### 4.1 Dashboard

Dashboard menampilkan ringkasan informasi pencatatan.

Informasi yang ditampilkan:

- Jumlah data amplop yang sudah dicatat.
- Jumlah nama pemberi yang sudah tercatat.
- Daftar catatan amplop terbaru.
- Tombol tambah data amplop.
- Akses cepat ke pencarian nama.

**Catatan:** Dashboard tidak perlu menampilkan total nominal uang yang diterima maupun rata-rata pemberian.

### 4.2 Tambah Data Amplop

Form tambah data dibuat sesederhana mungkin agar pengguna dapat mencatat amplop dengan cepat.

Form hanya memiliki tiga input:

| Field      | Keterangan                        | Validasi                   |
| ---------- | --------------------------------- | -------------------------- |
| Nama       | Nama orang yang memberikan amplop | Wajib diisi                |
| Nominal    | Jumlah uang dalam amplop          | Wajib diisi, angka positif |
| Keterangan | Informasi tambahan                | Opsional                   |

Contoh pengisian:

- Nama: Budi Santoso
- Nominal: Rp500.000
- Keterangan: Teman ayah

Ketentuan:

- Nama wajib diisi.
- Nominal wajib diisi.
- Nominal menggunakan format Rupiah.
- Keterangan boleh dikosongkan.
- Setelah disimpan, data langsung masuk ke daftar amplop.
- Sistem mencatat waktu pembuatan data secara otomatis sebagai metadata, bukan sebagai input pengguna.

### 4.3 Pencarian Nama

**Fitur paling penting dalam aplikasi.**

Pengguna dapat mencari nama pemberi tanpa harus membuka amplop fisik satu per satu.

Fitur pencarian:

- Pencarian berdasarkan nama.
- Hasil pencarian muncul secara langsung ketika pengguna mengetik.
- Tidak membedakan huruf besar dan kecil.
- Mendukung pencarian sebagian nama.
- Menampilkan nama, nominal, dan keterangan.

Contoh:

Pengguna mencari: `Budi`

Hasil:

| Nama         |   Nominal | Keterangan     |
| ------------ | --------: | -------------- |
| Budi Santoso | Rp500.000 | Teman ayah     |
| Budi Hartono | Rp200.000 | Tetangga       |
| Ahmad Budi   | Rp100.000 | Teman keluarga |

Dengan demikian, pengguna dapat langsung mengetahui apakah seseorang sudah tercatat.

### 4.4 Daftar Amplop

Menampilkan semua data amplop yang sudah dimasukkan.

Informasi yang ditampilkan:

- Nama pemberi.
- Nominal.
- Keterangan.

Fitur pengelolaan:

- Melihat seluruh data.
- Mencari berdasarkan nama.
- Mengurutkan berdasarkan nama.
- Mengurutkan berdasarkan nominal.
- Mengedit data.
- Menghapus data dengan konfirmasi.
- Melihat detail data.

### 4.5 Detail Amplop

Ketika pengguna memilih salah satu data, aplikasi menampilkan:

- Nama pemberi.
- Nominal uang.
- Keterangan.
- Waktu pencatatan (otomatis).

### 4.6 Edit Data Amplop

Pengguna dapat mengubah informasi apabila terjadi kesalahan pencatatan.

Field yang dapat diedit:

- Nama.
- Nominal.
- Keterangan.

### 4.7 Hapus Data Amplop

Pengguna dapat menghapus data yang tidak diperlukan.

Ketentuan:

- Sistem menampilkan konfirmasi sebelum menghapus.
- Data hanya dihapus setelah pengguna menyetujui konfirmasi.

## 5. Struktur Menu

Navigasi utama aplikasi:

1. Dashboard
2. Tambah Amplop
3. Daftar Amplop
4. Pengaturan (opsional)

## 6. Alur Penggunaan Aplikasi

1. Pengguna membuka aplikasi.
2. Pengguna masuk ke halaman Dashboard.
3. Pengguna memilih menu Tambah Amplop.
4. Pengguna mengisi nama, nominal, dan keterangan.
5. Pengguna menekan tombol Simpan.
6. Data tersimpan secara otomatis ke database.
7. Ketika ingin mencari seseorang, pengguna membuka menu Daftar Amplop.
8. Pengguna mengetik nama pada kolom pencarian.
9. Aplikasi menampilkan hasil pencarian.
10. Pengguna dapat melihat nominal dan keterangan tanpa membuka amplop fisik.

## 7. Kebutuhan UI/UX

Aplikasi harus memiliki tampilan:

- Sederhana dan minimalis.
- Mudah dipahami oleh pengguna awam.
- Responsif untuk desktop dan smartphone.
- Memiliki navigasi yang mudah diakses.
- Mengutamakan kolom pencarian.
- Menggunakan format Rupiah untuk nominal.
- Memiliki notifikasi ketika data berhasil disimpan, diedit, atau dihapus.

Halaman pencarian harus mudah ditemukan karena merupakan fitur utama aplikasi.

## 8. Struktur Database

### Tabel: envelopes

| Kolom      | Tipe Data    | Keterangan                    |
| ---------- | ------------ | ----------------------------- |
| id         | BIGINT       | Primary key                   |
| giver_name | VARCHAR(255) | Nama pemberi                  |
| amount     | BIGINT       | Nominal uang dalam Rupiah     |
| notes      | TEXT         | Keterangan tambahan, nullable |
| created_at | TIMESTAMP    | Waktu pencatatan otomatis     |
| updated_at | TIMESTAMP    | Waktu perubahan otomatis      |

**Catatan:** Tidak perlu membuat kolom kategori atau tanggal penerimaan karena keduanya tidak diperlukan dalam input utama.

## 9. Kebutuhan Fungsional

| ID    | Kebutuhan                 | Prioritas     |
| ----- | ------------------------- | ------------- |
| FR-01 | Menampilkan dashboard     | Tinggi        |
| FR-02 | Menambahkan data amplop   | Sangat Tinggi |
| FR-03 | Mencari nama pemberi      | Sangat Tinggi |
| FR-04 | Menampilkan daftar amplop | Sangat Tinggi |
| FR-05 | Mengedit data amplop      | Tinggi        |
| FR-06 | Menghapus data amplop     | Tinggi        |
| FR-07 | Melihat detail amplop     | Sedang        |
| FR-08 | Mengurutkan data          | Sedang        |

## 10. Kebutuhan Non-Fungsional

- Data tersimpan secara permanen di database.
- Pencarian memberikan hasil dengan cepat.
- Aplikasi responsif.
- Nominal hanya menerima angka positif.
- Nama wajib diisi.
- Keterangan bersifat opsional.
- Data tetap tersedia setelah aplikasi ditutup.
- Penghapusan data membutuhkan konfirmasi.

## 11. Teknologi yang Digunakan

Rekomendasi teknologi:

| Komponen      | Teknologi                         |
| ------------- | --------------------------------- |
| Backend       | Laravel                           |
| Frontend      | Blade                             |
| CSS Framework | Tailwind CSS                      |
| Database      | SQLite atau MySQL                 |
| JavaScript    | Alpine.js atau Vanilla JavaScript |

Teknologi dapat disesuaikan dengan kebutuhan pengembangan.

## 12. Prioritas Pengembangan (MVP)

### Tahap 1 — Fitur Utama

- Dashboard sederhana.
- Tambah data amplop.
- Daftar seluruh amplop.
- Pencarian nama secara langsung.
- Edit data amplop.
- Hapus data amplop.
- Detail data amplop.

### Tahap 2 — Penyempurnaan

- Pengurutan berdasarkan nama.
- Pengurutan berdasarkan nominal.
- Pagination apabila data sudah banyak.
- Backup database.
- Ekspor data Excel atau CSV.

## 13. Kriteria Keberhasilan

Aplikasi dianggap berhasil apabila:

1. Pengguna dapat mencatat amplop hanya dengan mengisi tiga input.
2. Pengguna dapat mencari nama seseorang dengan cepat.
3. Hasil pencarian menampilkan nominal dan keterangan yang sesuai.
4. Pengguna dapat mengubah dan menghapus data.
5. Data tetap tersimpan setelah aplikasi ditutup dan dibuka kembali.
6. Aplikasi mudah digunakan oleh keluarga.

## 14. Catatan Pengembangan

Fokus utama aplikasi adalah menggantikan proses pencarian amplop fisik dengan pencarian digital.

Oleh karena itu:

- Form input harus sesingkat mungkin.
- Kolom pencarian harus mudah ditemukan.
- Hasil pencarian harus mudah dibaca.
- Data nama yang sama harus tetap diperbolehkan karena bisa saja terdapat beberapa orang dengan nama identik.

**Prinsip utama aplikasi: Catat dengan cepat, cari dengan mudah, dan kelola dengan sederhana.**
