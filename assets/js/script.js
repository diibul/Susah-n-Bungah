/* script.js
   - Menyimpan data paket
   - Merender paket di services & preview
   - Menangani animasi scroll (IntersectionObserver)
   - Validasi form client-side (jQuery) & kirim AJAX ke contact.php
*/

/* ---------- DATA PAKET (array objek JS) ---------- */
const packages = [
  {
    id: 'rec-basic',
    title: 'Recording — Single (Basic)',
    duration: '2 jam',
    facilities: ['Ruang rekam 2 jam', 'Engineer on-site', '1 track raw'],
    price: 'Rp 300.000',
    img: 'assets/images/service_recording.jpg'
  },
  {
    id: 'mix-standard',
    title: 'Mixing — Standard',
    duration: '1-3 hari pengerjaan',
    facilities: ['Mixing 1 lagu', '2 revisi', 'Stem mastering ready'],
    price: 'Rp 500.000',
    img: 'assets/images/service_mixing.jpg'
  },
  {
    id: 'master-pro',
    title: 'Mastering — Pro',
    duration: '1 hari',
    facilities: ['Mastering stereo', 'Loudness target', 'Eksport WAV & MP3'],
    price: 'Rp 300.000',
    img: 'assets/images/service_mastering.jpg'
  }
];

/* ---------- RENDER PAKET KE HALAMAN SERVICES & PREVIEW ---------- */
function renderPackages() {
  // services page container
  const container = document.getElementById('packages');
  if (container) {
    container.innerHTML = packages.map(p => `
      <div class="card service-card reveal">
        <img src="${p.img}" alt="${p.title}">
        <h3>${p.title}</h3>
        <p><strong>Durasi:</strong> ${p.duration}</p>
        <p><strong>Fasilitas:</strong> ${p.facilities.join(', ')}</p>
        <p class="price">${p.price}</p>
        <a href="contact.php" class="button primary contact-link">Booking</a>
      </div>
    `).join('');
  }

  // quick preview on homepage
  const preview = document.getElementById('services-quick');
  if (preview) {
    preview.innerHTML = packages.slice(0,3).map(p => `
      <div class="card reveal">
        <img src="${p.img}" alt="${p.title}" style="height:120px; width:100%; object-fit:cover; border-radius:8px;">
        <h4>${p.title}</h4>
        <p class="muted">${p.duration} • ${p.price}</p>
        <a href="services.html" class="button outline">Detail</a>
      </div>
    `).join('');
  }
}

/* ---------- UTILITY: Set current year for footer ---------- */
function setYear() {
  const y = new Date().getFullYear();
  ['year','year-2','year-3','year-4'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = y;
  });
}

/* ---------- ANIMASI SCROLL: reveal elements saat visible ---------- */
function initScrollReveal() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('show');
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal, .fade-up').forEach(el => io.observe(el));
}

/* ---------- JQUERY: form validation & AJAX submit ---------- */
$(document).ready(function(){
  renderPackages();
  setYear();
  initScrollReveal();

  // Client-side validation before AJAX
  $('#contactForm').on('submit', function(e){
    e.preventDefault();

    const name = $('#name').val().trim();
    const email = $('#email').val().trim();
    const subject = $('#subject').val().trim();
    const message = $('#message').val().trim();
    const alertBox = $('#formAlert');

    // simple validations
    let errors = [];
    if (name.length < 2) errors.push('Nama minimal 2 karakter.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('Masukkan email valid.');
    if (subject.length < 3) errors.push('Subjek terlalu singkat.');
    if (message.length < 10) errors.push('Pesan minimal 10 karakter.');

    if (errors.length) {
      alertBox.removeClass().addClass('form-alert error').html(errors.join('<br>')).show();
      return;
    }

    alertBox.hide();
    // kirim via AJAX ke contact.php (POST)
    $.ajax({
      url: 'contact.php',
      method: 'POST',
      data: { name, email, subject, message },
      dataType: 'json',
      success: function(res) {
        if (res.success) {
          alertBox.removeClass().addClass('form-alert success').text(res.message).show();
          $('#contactForm')[0].reset();
        } else {
          let err = res.errors ? res.errors.join('<br>') : 'Terjadi kesalahan.';
          alertBox.removeClass().addClass('form-alert error').html(err).show();
        }
      },
      error: function(xhr, status, err) {
        alertBox.removeClass().addClass('form-alert error').text('Gagal mengirim ke server. Coba lagi.').show();
      }
    });
  });

  // Responsive navigation toggle
  const menuToggle = $('.menu-toggle');
  const mainNav = $('#main-nav');

  if (menuToggle.length && mainNav.length) {
    const closeMenu = () => {
      menuToggle.attr('aria-expanded', 'false');
      mainNav.removeClass('open');
    };

    menuToggle.on('click', function(){
      const expanded = $(this).attr('aria-expanded') === 'true';
      const nextState = !expanded;
      $(this).attr('aria-expanded', String(nextState));
      mainNav.toggleClass('open', nextState);
    });

    mainNav.find('a').on('click', function(){
      if (window.innerWidth <= 900) {
        closeMenu();
      }
    });

    $(window).on('resize', function(){
      if (window.innerWidth > 900) {
        closeMenu();
      }
    });
  }

  // small UX: reveal effect on hover etc. (optional)
  $('.hover-zoom').on('mouseenter', function(){ $(this).find('img').css('transform','scale(1.06)'); });
  $('.hover-zoom').on('mouseleave', function(){ $(this).find('img').css('transform','scale(1)'); });

});
