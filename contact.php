<?php
// contact.php
// Jika request POST — proses pengiriman; jika GET — tampilkan form (HTML)

// ===== Helper function =====
function sanitize($s) {
    return htmlspecialchars(trim($s), ENT_QUOTES, 'UTF-8');
}

// Jika POST (AJAX)
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    header('Content-Type: application/json; charset=utf-8');

    // Ambil dan sanitize input
    $name = isset($_POST['name']) ? sanitize($_POST['name']) : '';
    $email = isset($_POST['email']) ? filter_var($_POST['email'], FILTER_SANITIZE_EMAIL) : '';
    $subject = isset($_POST['subject']) ? sanitize($_POST['subject']) : 'Pesan dari website';
    $message = isset($_POST['message']) ? sanitize($_POST['message']) : '';

    // Validasi sederhana
    $errors = [];
    if (mb_strlen($name) < 2) $errors[] = 'Nama terlalu pendek.';
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $errors[] = 'Email tidak valid.';
    if (mb_strlen($message) < 10) $errors[] = 'Pesan terlalu pendek (minimal 10 karakter).';

    if (!empty($errors)) {
        echo json_encode(['success' => false, 'errors' => $errors]);
        exit;
    }

    // Sampaikan email ke alamat perusahaan
    $to = 'SusahnBungah@gmail.com'; // alamat perusahaan
    $full_subject = '[Website Contact] ' . $subject;
    $body = "Nama: $name\nEmail: $email\n\nPesan:\n$message\n";
    $headers = "From: $name <$email>\r\nReply-To: $email\r\n";

    // PERHATIAN: fungsi mail() membutuhkan konfigurasi mail pada server.
    // Di localhost (XAMPP) biasanya tidak langsung bekerja tanpa konfigurasi SMTP.
    $mail_sent = @mail($to, $full_subject, $body, $headers);

    if ($mail_sent) {
        echo json_encode(['success' => true, 'message' => 'Pesan berhasil dikirim. Terima kasih!']);
    } else {
        // Jika mail() gagal (sering terjadi di local dev), kembalikan failure
        // (User dapat mengatur SMTP atau menggunakan PHPMailer untuk SMTP)
        echo json_encode(['success' => false, 'errors' => ['Gagal mengirim email dari server. Periksa konfigurasi mail (php.ini) atau gunakan SMTP.']]);
    }
    exit;
}

// Jika bukan POST -> tampilkan halaman contact (HTML)
?>
<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Contact / Booking — Susah n Bungah</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="assets/css/style.css">
  <script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>
  <script defer src="assets/js/script.js"></script>
</head>
<body>
  <header class="site-header small">
    <div class="container header-inner">
      <a href="index.html" class="logo">Susah n Bungah</a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="main-nav" aria-label="Toggle navigation">
        <span></span>
        <span></span>
        <span></span>
      </button>
      <nav class="main-nav" id="main-nav">
        <a href="index.html">Home</a>
        <a href="about.html">About</a>
        <a href="services.html">Services</a>
        <a href="contact.php" class="active cta">Booking</a>
      </nav>
    </div>
  </header>

  <main>
    <section class="section container contact-section">
      <h1>Booking & Contact</h1>
      <p class="muted">Isi form ini untuk menanyakan ketersediaan studio atau request booking.</p>

      <div class="grid contact-grid">
        <div class="card">
          <h3>Contact Info</h3>
          <p><strong>Email:</strong> <a href="mailto:SusahnBungah@gmail.com">SusahnBungah@gmail.com</a></p>
          <p><strong>Alamat:</strong> Malang, Jawa Timur</p>
        </div>

        <div class="card">
          <form id="contactForm" method="post" action="contact.php">
            <div class="form-row">
              <label for="name">Nama</label>
              <input type="text" id="name" name="name" placeholder="Nama lengkap" required>
            </div>
            <div class="form-row">
              <label for="email">Email</label>
              <input type="email" id="email" name="email" placeholder="email@domain.com" required>
            </div>
            <div class="form-row">
              <label for="subject">Subjek</label>
              <input type="text" id="subject" name="subject" placeholder="Booking / Pertanyaan singkat" required>
            </div>
            <div class="form-row">
              <label for="message">Pesan</label>
              <textarea id="message" name="message" rows="6" placeholder="Tulis pesan atau detail booking..." required></textarea>
            </div>

            <div class="form-row">
              <button type="submit" class="button primary">Kirim Pesan</button>
              <button type="reset" class="button outline">Reset</button>
            </div>

            <div id="formAlert" class="form-alert" style="display:none;"></div>
          </form>
        </div>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <div class="footer-brand">
        <h4 class="footer-title">Susah n Bungah</h4>
        <p class="footer-tagline">Music House Studio — Malang</p>
      </div>
      <div class="footer-meta">
        <a class="footer-mail" href="mailto:SusahnBungah@gmail.com">SusahnBungah@gmail.com</a>
        <p class="footer-copy">© 2025 Susah n Bungah — All rights reserved.</p>
      </div>
    </div>
  </footer>

</body>
</html>
