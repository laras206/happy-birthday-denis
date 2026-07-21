/* ==============================================
   BIRTHDAY WEBSITE - SCRIPT UTAMA
   Semua logika website ada di file ini
   ============================================== */

/* ==============================================
   1. KONFIGURASI - PIN, playlist, dan gambar
   Ganti nilai di sini untuk menyesuaikan konten
   ============================================== */

// PIN rahasia untuk membuka kado (6 digit)
const CORRECT_PIN = '250706';

// Playlist musik - sesuaikan nama file di folder music/
const playlist = [
  { title: 'Until I Found You', src: 'music/until-i-found-you.mp3', img: 'images/6.jpg' },
  { title: 'Blue', src: 'music/blue.mp3', img: 'images/8.jpg' },
  { title: 'Angel Baby', src: 'music/angel-baby.mp3', img: 'images/7.jpg' }
];

// Data galeri - menggunakan foto lokal dari folder images/
const galleryData = [
  { src: 'images/1.jpg', caption: 'Our beautiful journey begins' },
  { src: 'images/2.jpg', caption: 'Laughter is our love language' },
  { src: 'images/3.jpg', caption: 'Moments worth a thousand words' },
  { src: 'images/4.jpg', caption: 'Together is my favorite place' },
  { src: 'images/5.jpg', caption: 'Making memories, one day at a time' }
];

// Teks yang akan ditampilkan dengan typing effect
const TYPING_TEXT = 'Happy Birthday Danis \uD83E\uDD0D';

/* ==============================================
   2. ELEMEN DOM - Referensi ke semua elemen HTML
   ============================================== */
const loadingScreen = document.getElementById('loading-screen');
const lockScreen = document.getElementById('lock-screen');
const pinPopup = document.getElementById('pin-popup');
const popupOk = document.getElementById('popup-ok');
const pinDotsContainer = document.getElementById('pin-dots');
const keypad = document.getElementById('keypad');
const giftAnimation = document.getElementById('gift-animation');
const mainContent = document.getElementById('main-content');
const typingTextEl = document.getElementById('typing-text');
const heroSubtitle = document.querySelector('.hero-subtitle');
const scrollIndicator = document.querySelector('.scroll-indicator');
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.getElementById('lightbox-caption');
const lightboxClose = document.getElementById('lightbox-close');
const lightboxPrev = document.getElementById('lightbox-prev');
const lightboxNext = document.getElementById('lightbox-next');
const musicPlayer = document.getElementById('music-player');
const musicToggle = document.getElementById('music-toggle');
const trackNameEl = document.getElementById('track-name');
const progressContainer = document.getElementById('progress-container');
const progressFill = document.getElementById('progress-fill');
const musicPrev = document.getElementById('music-prev');
const musicNext = document.getElementById('music-next');
const closeGiftBtn = document.getElementById('close-gift');
const confettiCanvas = document.getElementById('confetti-canvas');
const lockTimeEl = document.getElementById('lock-time');
const lockDateEl = document.getElementById('lock-date');
const sakuraContainer = document.getElementById('sakura-container');
const iconPlay = musicToggle.querySelector('.icon-play');
const iconPause = musicToggle.querySelector('.icon-pause');

/* ==============================================
   3. STATE - Variabel status aplikasi
   ============================================== */
let pinInput = '';               // PIN yang sedang diketik
let isPinChecked = false;        // Mencegah pengecekan ganda
let currentLightboxIndex = 0;    // Indeks foto di lightbox
let currentTrack = 0;            // Indeks lagu saat ini
let isPlaying = false;           // Status musik
let confettiActive = false;      // Status animasi confetti
let confettiPieces = [];         // Array partikel confetti
let confettiAnimId = null;       // ID animasi confetti
const audio = new Audio();       // Objek Audio untuk musik

/* ==============================================
   4. LOADING SCREEN - Logika layar loading
   ============================================== */
function initLoading() {
  // Tampilkan loading selama 3 detik, lalu tampilkan lock screen
  setTimeout(() => {
    loadingScreen.classList.add('hidden');
    setTimeout(() => {
      loadingScreen.style.display = 'none';
      showLockScreen();
    }, 600);
  }, 3000);
}

/* ==============================================
   5. LOCK SCREEN - Jam, tanggal, dan logika PIN
   ============================================== */

// Update jam dan tanggal di lock screen setiap detik
function updateLockTime() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  lockTimeEl.textContent = hours + ':' + minutes;

  const options = { weekday: 'long', month: 'long', day: 'numeric' };
  lockDateEl.textContent = now.toLocaleDateString('en-US', options);
}

// Tampilkan lock screen
function showLockScreen() {
  updateLockTime();
  setInterval(updateLockTime, 1000);
  lockScreen.classList.add('active');
}

// Sembunyikan lock screen dengan transisi
function hideLockScreen() {
  lockScreen.classList.remove('active');
  setTimeout(() => {
    lockScreen.style.display = 'none';
  }, 600);
}

// Update tampilan titik indikator PIN
function updatePinDots() {
  const dots = pinDotsContainer.querySelectorAll('.dot');
  dots.forEach((dot, i) => {
    if (i < pinInput.length) {
      dot.classList.add('filled');
    } else {
      dot.classList.remove('filled');
    }
  });
}

// Reset PIN dan titik indikator
function resetPin() {
  pinInput = '';
  isPinChecked = false;
  updatePinDots();
}

// Handle penekanan tombol keypad
function handleKeyPress(num) {
  // Abaikan jika sedang mengecek atau lock screen tidak aktif
  if (isPinChecked) return;
  if (!lockScreen.classList.contains('active')) return;

  if (num === 'backspace') {
    pinInput = pinInput.slice(0, -1);
    updatePinDots();
  } else if (pinInput.length < 6) {
    pinInput += num;
    updatePinDots();

    // Jika sudah 6 digit, cek PIN
    if (pinInput.length === 6) {
      isPinChecked = true;
      setTimeout(checkPin, 350);
    }
  }
}

// Validasi PIN
function checkPin() {
  if (pinInput === CORRECT_PIN) {
    // PIN benar - buka kado
    hideLockScreen();
    setTimeout(showGiftAnimation, 700);
  } else {
    // PIN salah - tampilkan popup dan shake
    showPinPopup();
    lockScreen.classList.add('shake');
    setTimeout(() => {
      lockScreen.classList.remove('shake');
    }, 500);
  }
}

/* ==============================================
   6. PIN POPUP - Popup error saat PIN salah
   ============================================== */
function showPinPopup() {
  pinPopup.classList.add('active');
}

function hidePinPopup() {
  pinPopup.classList.remove('active');
  resetPin();
}

// Event: tombol "Try Again" pada popup
popupOk.addEventListener('click', hidePinPopup);

// Event: klik keypad
keypad.addEventListener('click', (e) => {
  const key = e.target.closest('.key');
  if (!key) return;
  const num = key.getAttribute('data-num');
  if (num) handleKeyPress(num);
});

// Event: keyboard untuk input PIN (opsional, untuk testing di laptop)
document.addEventListener('keydown', (e) => {
  if (!lockScreen.classList.contains('active')) return;
  if (pinPopup.classList.contains('active')) {
    if (e.key === 'Enter' || e.key === ' ') hidePinPopup();
    return;
  }

  if (e.key >= '0' && e.key <= '9') {
    handleKeyPress(e.key);
  } else if (e.key === 'Backspace') {
    handleKeyPress('backspace');
  }
});

/* ==============================================
   7. GIFT BOX ANIMATION - Animasi kado terbuka
   ============================================== */
function showGiftAnimation() {
  giftAnimation.classList.add('active');
  /* 
   Timeline:
   0s     - kado muncul
   1.5s   - kado mulai ditekan
   3.7s   - tutup mulai terbuka
   4.2s   - cahaya keluar
   4.5s   - confetti
   7s     - pindah ke konten utama
  */
  setTimeout(startConfetti, 4500);

  setTimeout(() => {
    giftAnimation.classList.remove('active');
    setTimeout(() => {
      giftAnimation.style.display = 'none';
      showMainContent();
    }, 500);
  }, 7000);
}

/* ==============================================
   8. CONFETTI - Efek confetti dengan canvas
   ============================================== */
function startConfetti() {
  const ctx = confettiCanvas.getContext('2d');
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
  confettiActive = true;
  confettiPieces = [];

  // Warna confetti sesuai tema
  const colors = ['#FFB6C1', '#FF69B4', '#FFC0CB', '#FDF5E6', '#FFFFFF', '#FFD700', '#E8A0BF'];

  // Buat 180 partikel confetti
  for (let i = 0; i < 180; i++) {
    const shape = Math.random(); // Menentukan bentuk: 0-0.5 persegi, 0.5-0.8 lingkaran, 0.8-1 segitiga
    confettiPieces.push({
      x: Math.random() * confettiCanvas.width,
      y: Math.random() * confettiCanvas.height - confettiCanvas.height,
      w: Math.random() * 10 + 5,
      h: Math.random() * 6 + 3,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: (Math.random() - 0.5) * 4,
      vy: Math.random() * 3 + 2,
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 12,
      shape: shape
    });
  }

  // Loop animasi confetti
  function animateConfetti() {
    if (!confettiActive) return;

    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

    confettiPieces.forEach(p => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation * Math.PI / 180);
      ctx.fillStyle = p.color;

      if (p.shape < 0.5) {
        // Persegi panjang
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      } else if (p.shape < 0.8) {
        // Lingkaran
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(1, p.w / 2.5), 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Segitiga
        ctx.beginPath();
        ctx.moveTo(0, -p.h / 2);
        ctx.lineTo(-p.w / 2, p.h / 2);
        ctx.lineTo(p.w / 2, p.h / 2);
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();

      // Update posisi
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotSpeed;
      p.vy += 0.04; // Gravitasi ringan

      // Recycle partikel yang sudah jatuh di bawah layar
      if (p.y > confettiCanvas.height + 60) {
        p.y = -60;
        p.x = Math.random() * confettiCanvas.width;
        p.vy = Math.random() * 3 + 2;
        p.vx = (Math.random() - 0.5) * 4;
      }
    });

    confettiAnimId = requestAnimationFrame(animateConfetti);
  }

  animateConfetti();

  // Hentikan confetti setelah 5 detik
  setTimeout(stopConfetti, 5000);
}

function stopConfetti() {
  confettiActive = false;
  if (confettiAnimId) {
    cancelAnimationFrame(confettiAnimId);
    confettiAnimId = null;
  }
  // Bersihkan canvas
  const ctx = confettiCanvas.getContext('2d');
  ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
}

// Resize canvas confetti saat ukuran window berubah
window.addEventListener('resize', () => {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
});

/* ==============================================
   9. MAIN CONTENT - Tampilkan konten utama
   ============================================== */
function showMainContent() {
  document.body.classList.remove('no-scroll');
  mainContent.classList.add('visible');
  musicPlayer.classList.add('visible');

  // Mulai typing effect
  setTimeout(startTypingEffect, 400);

  // Inisialisasi scroll animation observer
  initScrollAnimations();

  // Inisialisasi notifikasi Spotify
  initSpotifyNotifObserver();

  // Coba auto-play musik pertama
  loadTrack(0);
  tryAutoPlay();
}

/* ==============================================
   10. TYPING EFFECT - Efek mengetik di hero
   ============================================== */
function startTypingEffect() {
  const text = TYPING_TEXT;
  let charIndex = 0;
  typingTextEl.innerHTML = '<span class="typing-cursor"></span>';

  function typeNextChar() {
    if (charIndex < text.length) {
      // Tambahkan karakter sebelum kursor
      const cursor = typingTextEl.querySelector('.typing-cursor');
      const charSpan = document.createTextNode(text[charIndex]);
      typingTextEl.insertBefore(charSpan, cursor);
      charIndex++;

      // Kecepatan mengetik bervariasi untuk efek natural
      let delay = 80 + Math.random() * 60;
      // Jeda lebih lama di spasi
      if (text[charIndex - 1] === ' ') delay = 200;
      setTimeout(typeNextChar, delay);
    } else {
      // Selesai mengetik - tampilkan subtitle dan scroll indicator
      setTimeout(() => {
        heroSubtitle.classList.add('show');
        scrollIndicator.classList.add('show');
      }, 300);
    }
  }

  typeNextChar();
}

/* ==============================================
   11. SCROLL ANIMATIONS - Elemen muncul saat di-scroll
   ============================================== */
function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-in');
        // Berhenti mengamati setelah animasi dimainkan
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  document.querySelectorAll('.scroll-animate').forEach(el => {
    observer.observe(el);
  });
}

/* ==============================================
   12. GALLERY & LIGHTBOX - Galeri polaroid & modal
   ============================================== */

// Event: klik polaroid untuk membuka lightbox
document.getElementById('gallery-grid').addEventListener('click', (e) => {
  const polaroid = e.target.closest('.polaroid');
  if (!polaroid) return;

  const index = parseInt(polaroid.getAttribute('data-index'));
  openLightbox(index);
});

function openLightbox(index) {
  currentLightboxIndex = index;
  lightboxImg.src = galleryData[index].src;
  lightboxCaption.textContent = galleryData[index].caption;
  lightbox.classList.add('active');
  document.body.classList.add('no-scroll');
}

function closeLightbox() {
  lightbox.classList.remove('active');
  document.body.classList.remove('no-scroll');
}

function navigateLightbox(direction) {
  currentLightboxIndex += direction;
  // Loop melingkar
  if (currentLightboxIndex < 0) currentLightboxIndex = galleryData.length - 1;
  if (currentLightboxIndex >= galleryData.length) currentLightboxIndex = 0;

  // Transisi halus saat ganti foto
  lightboxImg.style.opacity = '0';
  lightboxImg.style.transform = 'scale(0.9)';
  setTimeout(() => {
    lightboxImg.src = galleryData[currentLightboxIndex].src;
    lightboxCaption.textContent = galleryData[currentLightboxIndex].caption;
    lightboxImg.style.opacity = '1';
    lightboxImg.style.transform = 'scale(1)';
  }, 200);
}

// Tambahkan transisi pada gambar lightbox
lightboxImg.style.transition = 'opacity 0.25s ease, transform 0.25s ease';

// Event: tutup lightbox
lightboxClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox();
});

// Event: navigasi lightbox
lightboxPrev.addEventListener('click', (e) => {
  e.stopPropagation();
  navigateLightbox(-1);
});
lightboxNext.addEventListener('click', (e) => {
  e.stopPropagation();
  navigateLightbox(1);
});

// Event: keyboard untuk lightbox
document.addEventListener('keydown', (e) => {
  if (!lightbox.classList.contains('active')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') navigateLightbox(-1);
  if (e.key === 'ArrowRight') navigateLightbox(1);
});

/* ==============================================
   13. MUSIC PLAYER - Pemutar musik dengan playlist
   ============================================== */

// Muat lagu berdasarkan indeks
function loadTrack(index) {
  currentTrack = index;
  trackNameEl.textContent = playlist[index].title;
  audio.src = playlist[index].src;
  progressFill.style.width = '0%';
  spProgressBar.style.width = '0%';
  updateSpotifyCard();
}

// Coba auto-play (biasanya berhasil setelah interaksi pengguna)
function tryAutoPlay() {
  audio.play().then(() => {
    isPlaying = true;
    updatePlayPauseIcon();
  }).catch(() => {
    // Auto-play diblokir browser, biarkan user klik manual
    isPlaying = false;
    updatePlayPauseIcon();
  });
}

// Toggle play/pause
function togglePlay() {
  if (isPlaying) {
    audio.pause();
    isPlaying = false;
  } else {
    audio.play().then(() => {
      isPlaying = true;
      updatePlayPauseIcon();
    }).catch(() => {
      // File tidak ditemukan atau error
      isPlaying = false;
      updatePlayPauseIcon();
      skipToNext();
    });
  }
  updatePlayPauseIcon();
}

// Update ikon play/pause
function updatePlayPauseIcon() {
  if (isPlaying) {
    iconPlay.style.display = 'none';
    iconPause.style.display = 'block';
  } else {
    iconPlay.style.display = 'block';
    iconPause.style.display = 'none';
  }
}

// Lagu selanjutnya
function skipToNext() {
  const nextIndex = (currentTrack + 1) % playlist.length;
  loadTrack(nextIndex);
  updateSpotifyCard();
  updateSpotifyPlayIcon();
  if (isPlaying) {
    tryAutoPlay();
  }
}

// Lagu sebelumnya
function skipToPrev() {
  const prevIndex = (currentTrack - 1 + playlist.length) % playlist.length;
  loadTrack(prevIndex);
  updateSpotifyCard();
  updateSpotifyPlayIcon();
  if (isPlaying) {
    tryAutoPlay();
  }
}
  
// Update progress bar saat lagu diputar
audio.addEventListener('timeupdate', () => {
  if (audio.duration && isFinite(audio.duration)) {
    const percent = (audio.currentTime / audio.duration) * 100;
    progressFill.style.width = percent + '%';
  }
});

// Klik progress bar untuk seek
progressContainer.addEventListener('click', (e) => {
  if (!audio.duration || !isFinite(audio.duration)) return;
  const rect = progressContainer.getBoundingClientRect();
  const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  audio.currentTime = percent * audio.duration;
});

// Otomatis lanjut ke lagu berikutnya saat selesai
audio.addEventListener('ended', () => {
  skipToNext();
});

// Handle error audio (file tidak ditemukan)
audio.addEventListener('error', () => {
  console.warn('Audio file tidak ditemukan:', playlist[currentTrack].src);
  // Coba lagu berikutnya setelah jeda singkat
  setTimeout(skipToNext, 1000);
});

// Event: tombol music player
musicToggle.addEventListener('click', togglePlay);
musicNext.addEventListener('click', skipToNext);
musicPrev.addEventListener('click', skipToPrev);

/* ==============================================
   14. SAKURA PETALS - Generator bunga sakura jatuh
   ============================================== */
function createSakuraPetals() {
  const petalCount = 35; // Jumlah kelopak sakura

  for (let i = 0; i < petalCount; i++) {
    const petal = document.createElement('div');
    petal.className = 'sakura-petal';

    // Properti acak untuk variasi natural
    const size = Math.random() * 12 + 8;           // Ukuran 8-20px
    const left = Math.random() * 100;               // Posisi horizontal 0-100%
    const duration = Math.random() * 8 + 8;         // Durasi jatuh 8-16 detik
    const delay = Math.random() * 12;               // Delay mulai 0-12 detik
    const opacity = Math.random() * 0.4 + 0.3;      // Transparansi 0.3-0.7
    const sway = (Math.random() - 0.5) * 200;       // Ayunan horizontal -100 to 100px

    petal.style.cssText =
      'width:' + size + 'px;' +
      'height:' + size + 'px;' +
      'left:' + left + '%;' +
      '--duration:' + duration + 's;' +
      '--delay:' + delay + 's;' +
      '--opacity:' + opacity + ';' +
      '--sway:' + sway + 'px;';

    sakuraContainer.appendChild(petal);
  }
}
/* ==============================================
   15.5 SPOTIFY NOW PLAYING NOTIFICATION
   ============================================== */
const spotifyNotif = document.getElementById('spotify-notif');
const spotifySongEl = document.getElementById('spotify-song');
let spotifyNotifShown = false;

// Fungsi tampilkan notifikasi Spotify
function showSpotifyNotif() {
  if (spotifyNotifShown) return;
  spotifyNotifShown = true;

  // Update judul lagu yang sedang diputar
  spotifySongEl.textContent = playlist[currentTrack].title;

  spotifyNotif.classList.add('show');

  // Sembunyikan otomatis setelah 4 detik
  setTimeout(() => {
    spotifyNotif.classList.remove('show');
  }, 4000);
}

// Observer untuk mendeteksi mendekati section ending
function initSpotifyNotifObserver() {
  const endingSection = document.getElementById('ending');
  if (!endingSection) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        showSpotifyNotif();
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.3,
    rootMargin: '0px 0px -200px 0px' // Muncul 200px sebelum section terlihat
  });

  // Observe section Sweet Messages (sebelum ending) sebagai pemicu
  const sweetMessages = document.getElementById('A-Little-Note-For-You🤍');
  if (sweetMessages) {
    observer.observe(sweetMessages);
  }
}

// Update judul di notif saat ganti lagu (jika notif sedang tampil)
function updateSpotifyNotifSong() {
  if (spotifyNotif.classList.contains('show')) {
    spotifySongEl.textContent = playlist[currentTrack].title;
  }
}
/* ==============================================
   15.5 SPOTIFY NOW PLAYING CARD
   ============================================== */
const spTitle = document.getElementById('sp-title');
const spPlay = document.getElementById('sp-play');
const spPrev = document.getElementById('sp-prev');
const spNext = document.getElementById('sp-next');
const spProgressBar = document.getElementById('sp-progress-bar');
const spProgressContainer = spProgressBar.parentElement;
const spIconPlay = spPlay.querySelector('.sp-icon-play');
const spIconPause = spPlay.querySelector('.sp-icon-pause');

// Update tampilan card Spotify saat lagu berubah
function updateSpotifyCard() {
  spTitle.textContent = playlist[currentTrack].title;
  document.getElementById('sp-album-img').src = playlist[currentTrack].img;
}

// Update ikon play/pause di card Spotify
function updateSpotifyPlayIcon() {
  if (isPlaying) {
    spIconPlay.style.display = 'none';
    spIconPause.style.display = 'block';
  } else {
    spIconPlay.style.display = 'block';
    spIconPause.style.display = 'none';
  }
}

// Update progress bar di card Spotify
audio.addEventListener('timeupdate', () => {
  if (audio.duration && isFinite(audio.duration)) {
    const percent = (audio.currentTime / audio.duration) * 100;
    progressFill.style.width = percent + '%';
    spProgressBar.style.width = percent + '%';
  }
});

// Klik progress bar di card Spotify untuk seek
spProgressContainer.addEventListener('click', (e) => {
  if (!audio.duration || !isFinite(audio.duration)) return;
  const rect = spProgressContainer.getBoundingClientRect();
  const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  audio.currentTime = percent * audio.duration;
});

// Event: tombol di card Spotify
spPlay.addEventListener('click', () => {
  togglePlay();
  updateSpotifyPlayIcon();
});

spNext.addEventListener('click', () => {
  skipToNext();
  updateSpotifyCard();
  updateSpotifyPlayIcon();
});

spPrev.addEventListener('click', () => {
  skipToPrev();
  updateSpotifyCard();
  updateSpotifyPlayIcon();
});
/* ==============================================
   15. CLOSE GIFT - Kembali ke halaman awal
   ============================================== */
closeGiftBtn.addEventListener('click', () => {
  // Hentikan musik
  audio.pause();
  isPlaying = false;

  // Reload halaman untuk reset semua state
  location.reload();
});

/* ==============================================
   16. INISIALISASI - Jalankan saat halaman dimuat
   ============================================== */
window.addEventListener('DOMContentLoaded', () => {
  // Kunci scroll saat loading
  document.body.classList.add('no-scroll');

  // Mulai sakura petals (terus jatuh di seluruh website)
  createSakuraPetals();

  // Mulai loading screen
  initLoading();
});