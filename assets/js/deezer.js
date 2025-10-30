// Deezer integration for Susah n Bungah homepage
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('dz-form');
  const queryInput = document.getElementById('dz-query');
  const statusEl = document.getElementById('dz-status');
  const resultsEl = document.getElementById('dz-results');
  const DEEZER_SEARCH_URL = 'https://api.deezer.com/search';

  if (!form || !queryInput || !statusEl || !resultsEl) {
    console.warn('Elemen Deezer tidak ditemukan di halaman ini.');
    return;
  }

  let interactionsBound = false;
  let hoverTimer = null;
  let activeAudio = null;

  const escapeHtml = (str = '') =>
    str.replace(/[&<>"']/g, (char) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[char] || char));

  const requestJsonp = (url, timeout = 10000) => new Promise((resolve, reject) => {
    const callbackName = `dzJsonp_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const script = document.createElement('script');
    let timer = null;

    const cleanup = () => {
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
      if (timer) {
        clearTimeout(timer);
      }
      delete window[callbackName];
    };

    window[callbackName] = (data) => {
      cleanup();
      resolve(data);
    };

    timer = setTimeout(() => {
      cleanup();
      reject(new Error('Permintaan Deezer timeout.'));
    }, timeout);

    script.src = `${url}${url.includes('?') ? '&' : '?'}callback=${callbackName}`;
    script.onerror = () => {
      cleanup();
      reject(new Error('Gagal memuat skrip Deezer.'));
    };

    document.body.appendChild(script);
  });

  const resetResults = () => {
    if (hoverTimer) {
      clearTimeout(hoverTimer);
      hoverTimer = null;
    }
    resultsEl.innerHTML = '';
  };

  const setPlayingState = (card, isPlaying) => {
    if (!card) return;
    card.classList.toggle('is-playing', isPlaying);
  };

  const setActiveState = (card, isActive) => {
    if (!card) return;
    card.classList.toggle('is-active', isActive);
    card.setAttribute('aria-expanded', isActive ? 'true' : 'false');
    if (!isActive) {
      setPlayingState(card, false);
    }
  };

  const pauseAndResetAudio = (audio, { resetActive = false } = {}) => {
    if (!audio) return;
    const card = audio.closest('.dz-card');
    try {
      audio.pause();
      audio.currentTime = 0;
    } catch (err) {
      console.warn('Gagal menghentikan audio', err);
    }
    if (card) {
      setPlayingState(card, false);
      if (resetActive) {
        setActiveState(card, false);
      }
    }
    if (activeAudio === audio) {
      activeAudio = null;
    }
  };

  const deactivateCard = (card, { pauseAudio = true } = {}) => {
    if (!card) return;
    if (pauseAudio) {
      pauseAndResetAudio(card.querySelector('audio'));
    }
    setActiveState(card, false);
  };

  const activateCard = (card, { autoplay = false } = {}) => {
    if (!card) return;
    resultsEl.querySelectorAll('.dz-card.is-active').forEach((other) => {
      if (other !== card) {
        deactivateCard(other);
      }
    });
    setActiveState(card, true);

    if (!autoplay) return;

    const audio = card.querySelector('audio');
    if (!audio) return;

    if (activeAudio && activeAudio !== audio) {
      pauseAndResetAudio(activeAudio, { resetActive: true });
    }

    const playPromise = audio.play();
    if (playPromise?.then) {
      playPromise
        .then(() => {
          activeAudio = audio;
        })
        .catch((err) => {
          console.debug('Autoplay diblokir oleh browser', err);
          if (activeAudio === audio) {
            activeAudio = null;
          }
          setPlayingState(card, false);
        });
    } else {
      activeAudio = audio;
    }
  };

  const handleCardClick = (card) => {
    if (!card) return;
    const audio = card.querySelector('audio');
    if (!audio) return;

    const isActive = card.classList.contains('is-active');
    if (!isActive) {
      activateCard(card, { autoplay: true });
      return;
    }

    if (audio.paused) {
      activateCard(card, { autoplay: true });
    } else {
      pauseAndResetAudio(audio);
      setActiveState(card, false);
    }
  };

  const clearHoverTimer = () => {
    if (hoverTimer) {
      clearTimeout(hoverTimer);
      hoverTimer = null;
    }
  };

  const scheduleHoverPlay = (card) => {
    clearHoverTimer();
    if (!card) return;
    hoverTimer = setTimeout(() => {
      activateCard(card, { autoplay: true });
      hoverTimer = null;
    }, 1000);
  };

  const setupCardAccessibility = () => {
    resultsEl.querySelectorAll('.dz-card').forEach((card) => {
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'button');
      setActiveState(card, false);
    });
  };

  const setupAudioObservers = () => {
    activeAudio = null;
    const audioEls = resultsEl.querySelectorAll('.dz-audio');
    audioEls.forEach((audio) => {
      audio.addEventListener('play', () => {
        if (activeAudio && activeAudio !== audio) {
          pauseAndResetAudio(activeAudio, { resetActive: true });
        }
        activeAudio = audio;
        const card = audio.closest('.dz-card');
        if (card) {
          setActiveState(card, true);
          setPlayingState(card, true);
        }
      });

      audio.addEventListener('ended', () => {
        const card = audio.closest('.dz-card');
        if (card) {
          deactivateCard(card, { pauseAudio: false });
        }
        if (activeAudio === audio) {
          activeAudio = null;
        }
      });

      audio.addEventListener('pause', () => {
        const card = audio.closest('.dz-card');
        if (!card) return;

        if (audio.currentTime === 0) {
          setActiveState(card, false);
          if (activeAudio === audio) {
            activeAudio = null;
          }
        } else {
          setPlayingState(card, false);
        }
      });
    });
  };

  const bindCardInteractions = () => {
    if (interactionsBound) return;
    interactionsBound = true;

    resultsEl.addEventListener('click', (event) => {
      if (event.target.closest('.dz-player')) {
        return;
      }
      const card = event.target.closest('.dz-card');
      if (!card) return;
      event.preventDefault();
      clearHoverTimer();
      handleCardClick(card);
    });

    resultsEl.addEventListener('keydown', (event) => {
      if (event.target.closest('.dz-player')) {
        return;
      }
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const card = event.target.closest('.dz-card');
      if (!card) return;
      event.preventDefault();
      clearHoverTimer();
      handleCardClick(card);
    });

    resultsEl.addEventListener('pointerover', (event) => {
      const cover = event.target.closest('.dz-cover-wrapper, .dz-cover');
      if (!cover) return;
      const card = cover.closest('.dz-card');
      if (!card) return;
      scheduleHoverPlay(card);
    });

    resultsEl.addEventListener('pointerout', (event) => {
      const cover = event.target.closest('.dz-cover-wrapper, .dz-cover');
      if (!cover) return;
      if (event.relatedTarget && cover.contains(event.relatedTarget)) {
        return;
      }
      clearHoverTimer();
    });

    resultsEl.addEventListener('pointerleave', clearHoverTimer);
    resultsEl.addEventListener('pointerdown', clearHoverTimer);
    resultsEl.addEventListener('pointercancel', clearHoverTimer);
  };

  const initPlayers = () => {
    resultsEl.querySelectorAll('.dz-audio').forEach((audio) => {
      audio.preload = 'none';
      if (Number.isFinite(audio.volume)) {
        audio.volume = Math.min(Math.max(audio.volume || 0.75, 0), 1);
      }
    });
  };

  const renderTracks = (tracks) => {
    const markup = tracks.map((track) => {
      const title = escapeHtml(track.title || 'Tanpa judul');
      const artist = escapeHtml(track.artist?.name || 'Tidak diketahui');
      const albumTitle = escapeHtml(track.album?.title || title);
      const cover = escapeHtml(track.album?.cover_medium || '');
      const preview = escapeHtml(track.preview || '');

      return `
        <article class="dz-card">
          <div class="dz-cover-wrapper">
            <img class="dz-cover" src="${cover}" alt="Sampul album ${albumTitle}" loading="lazy" />
            <div class="dz-status" aria-hidden="true">
              <svg class="dz-icon dz-icon-play" viewBox="0 0 60 60" focusable="false">
                <circle cx="30" cy="30" r="28" />
                <path d="M26 21l16 9-16 9z" />
              </svg>
              <svg class="dz-icon dz-icon-pause" viewBox="0 0 60 60" focusable="false">
                <circle cx="30" cy="30" r="28" />
                <rect x="24" y="20" width="5" height="20" rx="2" />
                <rect x="31" y="20" width="5" height="20" rx="2" />
              </svg>
            </div>
          </div>
          <div class="dz-meta">
            <h3 class="dz-title">${title}</h3>
            <p class="dz-artist">${artist}</p>
          </div>
          <div class="dz-player">
            <audio
              class="dz-audio"
              data-title="${title}"
              data-artist="${artist}"
              preload="none"
              aria-label="Putar preview ${title} oleh ${artist} (30 detik)">
              <source src="${preview}" type="audio/mpeg" />
            </audio>
          </div>
        </article>
      `;
    }).join('');

    resultsEl.innerHTML = markup;
    setupCardAccessibility();
    initPlayers();
    setupAudioObservers();
    bindCardInteractions();
  };

  const handleError = (message) => {
    statusEl.textContent = message;
    resetResults();
  };

  const buildSearchUrl = (term) => {
    const params = new URLSearchParams({
      q: term,
      limit: '12',
      output: 'jsonp',
    });
    return `${DEEZER_SEARCH_URL}?${params.toString()}`;
  };

  const searchDeezer = async (term) => {
    const q = term.trim();
    if (!q) {
      handleError('Masukkan kata kunci untuk mencari musik.');
      return;
    }

    resetResults();
    statusEl.textContent = 'Loading…';

    try {
      const data = await requestJsonp(buildSearchUrl(q));
      if (!data || !Array.isArray(data.data)) {
        throw new Error('Format respons tidak sesuai.');
      }

      const tracks = data.data.filter((item) => Boolean(item.preview)).slice(0, 12);
      if (!tracks.length) {
        handleError('Tidak ada hasil dengan preview tersedia.');
        return;
      }

      renderTracks(tracks);
      statusEl.textContent = `${tracks.length} hasil ditemukan.`;
    } catch (err) {
      console.error('Deezer fetch error', err);
      handleError('Gagal memuat data Deezer. Coba lagi nanti.');
    }
  };

  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      searchDeezer(queryInput.value);
    });
  }

  // Quick start with a popular Indonesian artist sample.
  searchDeezer('tulus');
});
