# Susah n Bungah — Music House Studio

Website profil sederhana untuk "Susah n Bungah", sebuah music house studio di Malang. Project ini merupakan website statis (HTML/CSS/JS) dengan satu endpoint PHP untuk formulir kontak (booking). Fitur pencarian musik menggunakan Deezer Public API langsung dari front-end (JSONP), sehingga dapat dibuka di Live Server / static server biasa.

Isi README ini:
- Ringkasan perubahan lokal yang sudah saya terapkan
- Cara menjalankan situs secara lokal (Windows / cmd.exe)
- File penting dan rekomendasi pengembangan selanjutnya

---

## Ringkasan perubahan yang diterapkan
- Menyatukan tampilan footer di semua halaman (judul, tagline "Music House Studio — Malang", email) dan membuatnya lebih minimal.
- Menambah section **Music Preview** yang terhubung ke Deezer Public API tanpa backend (fetch JSONP langsung dari browser).
  - Pencarian otomatis saat load (`tulus`), hasil maksimal 12 trek, hanya menampilkan yang punya preview.
  - Setiap kartu lagu memiliki hover delay 1 detik yang akan memutar preview 30 detik secara otomatis, dengan overlay ikon play/pause glassy.
  - Hanya satu lagu boleh diputar pada satu waktu; klik ulang menghentikan musik.
- Menghapus kebutuhan file proxy PHP (`api-proxy.php`) karena JSONP sudah menangani CORS.
- Menyembunyikan audio player default dan menggantinya dengan kontrol custom pada kartu.

Perubahan utama di: `assets/js/deezer.js`, `assets/css/style.css`, `index.html` (penambahan script/style Deezer), serta footer di seluruh halaman HTML.

---

## Cara menjalankan / preview lokal (Windows - cmd.exe)

### 1) Menjalankan web server cepat (untuk preview statis + Deezer JSONP)

> **Rekomendasi:** gunakan Live Server, `python -m http.server`, atau alat serupa. Pencarian Deezer membutuhkan protokol `http://` agar JSONP dieksekusi dengan benar (hindari membuka via `file://`).

Jika Python terpasang:

```cmd
cd "e:\IQBAL\TUGAS KULIAH\SEMESTER 5\PEMROGRAMAN WEB\KELAS TEORI\SusahnBungah"
python -m http.server 8000
```

Buka http://localhost:8000

### 2) Menjalankan PHP built-in server (opsional, hanya untuk testing `contact.php`)

```cmd
cd "e:\IQBAL\TUGAS KULIAH\SEMESTER 5\PEMROGRAMAN WEB\KELAS TEORI\SusahnBungah"
php -S localhost:8000
```

Kemudian buka http://localhost:8000/contact.php

> Catatan: fungsi `mail()` di `contact.php` biasanya tidak akan mengirim email pada konfigurasi lokal tanpa SMTP. Untuk pengujian gunakan PHPMailer (SMTP) atau lihat respons JSON dari endpoint saat mengirimkan form.

---

## File penting

- `index.html` — Halaman utama
- `about.html` — Halaman tentang / profil
- `services.html` — Halaman layanan (render paket via `assets/js/script.js`)
- `contact.php` — Endpoint/form contact (POST)
- `assets/css/style.css` — Styling global (footer baru, grid galeri, tampilan Music Preview)
- `assets/js/script.js` — Script interaksi (rendering paket, setYear helper, form AJAX)
- `assets/js/deezer.js` — Integrasi Deezer (pencarian JSONP, auto-play hover, kontrol kartu musik)

---

## Troubleshooting cepat

- Jika Anda tidak melihat perubahan: lakukan hard refresh (Ctrl+F5) atau buka DevTools (F12) dan centang "Disable cache" lalu reload.
- Jika menggunakan server: pastikan server men-serve folder yang sama dan restart server bila perlu.
- Streaming Deezer membutuhkan koneksi internet aktif; jika preview gagal, periksa console (F12) untuk memastikan JSONP tidak diblokir oleh ekstensi / firewall.

## Rekomendasi berikutnya

- Jika ini akan dipakai di production, pindahkan footer ke template/partial agar tidak duplikasi antar halaman.
- Konfigurasikan SMTP (PHPMailer) untuk `contact.php` agar pengiriman email bekerja.
- Tambahkan proses build (minify CSS/JS) saat deploy.

---

Jika ada yang mau Anda tambahkan atau ubah dalam README ini, beri tahu saya dan saya perbarui cepat.

