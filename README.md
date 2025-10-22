# Susah n Bungah — Music House Studio

Website profil sederhana untuk "Susah n Bungah", sebuah music house studio di Malang. Project ini merupakan website statis (HTML/CSS/JS) dengan satu endpoint PHP untuk formulir kontak.

Isi README ini:
- Ringkasan perubahan lokal yang sudah saya terapkan
- Cara menjalankan situs secara lokal (Windows / cmd.exe)
- File penting dan rekomendasi pengembangan selanjutnya

---

## Ringkasan perubahan yang diterapkan
- Menghapus blok "Owner: Muhammad Iqbal Fadel" dari footer di semua halaman.
- Menyatukan tampilan footer di semua halaman (judul, tagline "Music House Studio — Malang", email).
- Membuat footer lebih compact (mengurangi padding, font-size `.copy`).
- Menetapkan copyright statis di semua halaman:
	- `© 2025 Susah n Bungah — All rights reserved.`
- Menambahkan pemisah visual halus:
	- Inset top-shadow pada `.site-footer`.
	- Border-top tipis pada `.site-footer .container` (dengan sedikit variasi warna pada `services.html`).
- Menambahkan class khusus `services-footer` untuk halaman Services agar pembatas terlihat sedikit lebih gelap dan berada sedikit lebih dekat.

Perubahan utama di: `assets/css/style.css`, dan file HTML `index.html`, `about.html`, `services.html`, `contact.php`.

---

## Cara menjalankan / preview lokal (Windows - cmd.exe)

1) Buka langsung (preview statis)

 - Buka file `index.html` secara langsung di browser (drag & drop atau File -> Open).

2) Menjalankan web server cepat (untuk preview konsisten)

Jika Python terpasang (untuk preview statis):

```cmd
cd "e:\IQBAL\TUGAS KULIAH\SEMESTER 5\PEMROGRAMAN WEB\KELAS TEORI\SusahnBungah"
python -m http.server 8000
```

Buka http://localhost:8000

3) Menjalankan PHP built-in server (untuk menguji `contact.php`)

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
- `assets/css/style.css` — Styling global (perubahan footer utama diterapkan di sini)
- `assets/js/script.js` — Script interaksi (rendering paket, setYear helper, form AJAX)

---

## Troubleshooting cepat

- Jika Anda tidak melihat perubahan: lakukan hard refresh (Ctrl+F5) atau buka DevTools (F12) dan centang "Disable cache" lalu reload.
- Jika menggunakan server: pastikan server men-serve folder yang sama dan restart server bila perlu.

## Rekomendasi berikutnya

- Jika ini akan dipakai di production, pindahkan footer ke template/partial agar tidak duplikasi antar halaman.
- Konfigurasikan SMTP (PHPMailer) untuk `contact.php` agar pengiriman email bekerja.
- Tambahkan proses build (minify CSS/JS) saat deploy.

---

Jika ada yang mau Anda tambahkan atau ubah dalam README ini, beri tahu saya dan saya perbarui cepat.

