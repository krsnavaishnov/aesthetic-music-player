/**
 * Aesthetic Lofi Music Player Logic
 * Pure JavaScript using HTML5 Audio API & Web Audio Synthesizer Fallback
 */

document.addEventListener('DOMContentLoaded', () => {
  // Playlist Array Definition
  const tracks = [
    {
      id: 1,
      title: "Midnight Lofi",
      artist: "Chill Beats",
      file: "music/track1.mp3",
      cover: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=400&q=80",
      bg: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1920&q=80",
      duration: 180,
      synthNotes: [220, 261.63, 329.63, 392.00] // A3, C4, E4, G4
    },
    {
      id: 2,
      title: "Rainy Cafe Memories",
      artist: "Aesthetic Echoes",
      file: "music/track2.mp3",
      cover: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=400&q=80",
      bg: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1920&q=80",
      duration: 195,
      synthNotes: [196, 246.94, 293.66, 349.23] // G3, B3, D4, F4
    },
    {
      id: 3,
      title: "Cyberpunk Dusk",
      artist: "Synthwave Dreams",
      file: "music/track3.mp3",
      cover: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=400&q=80",
      bg: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1920&q=80",
      duration: 210,
      synthNotes: [174.61, 220.00, 261.63, 329.63] // F3, A3, C4, E4
    },
    {
      id: 4,
      title: "Sunset Serenade",
      artist: "Solaris Vibe",
      file: "music/track4.mp3",
      cover: "https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?auto=format&fit=crop&w=400&q=80",
      bg: "https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?auto=format&fit=crop&w=1920&q=80",
      duration: 170,
      synthNotes: [261.63, 329.63, 392.00, 493.88] // C4, E4, G4, B4
    },
    {
      id: 5,
      title: "Cosmic Aurora",
      artist: "Starlight Chill",
      file: "music/track5.mp3",
      cover: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=400&q=80",
      bg: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1920&q=80",
      duration: 225,
      synthNotes: [220.00, 277.18, 329.63, 415.30] // A3, C#4, E4, G#4
    }
  ];

  // DOM Elements
  const bgContainer = document.getElementById('bg-container');
  const trackTitle = document.getElementById('track-title');
  const artistName = document.getElementById('artist-name');
  const vinylCenter = document.getElementById('vinyl-center');
  const vinylContainer = document.getElementById('vinyl-container');
  const equalizer = document.getElementById('equalizer');

  const playBtn = document.getElementById('play-btn');
  const playIcon = document.getElementById('play-icon');
  const pauseIcon = document.getElementById('pause-icon');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');

  const progressBar = document.getElementById('progress-bar');
  const progressFill = document.getElementById('progress-fill');
  const currentTimeEl = document.getElementById('current-time');
  const totalDurationEl = document.getElementById('total-duration');

  const volumeSlider = document.getElementById('volume-slider');
  const volumeFill = document.getElementById('volume-fill');
  const muteBtn = document.getElementById('mute-btn');
  const volHighIcon = document.getElementById('vol-high-icon');
  const volMuteIcon = document.getElementById('vol-mute-icon');

  const playlistToggleBtn = document.getElementById('playlist-toggle-btn');
  const playlistDrawer = document.getElementById('playlist-drawer');
  const closeDrawerBtn = document.getElementById('close-drawer-btn');
  const playlistItemsContainer = document.getElementById('playlist-items');

  const themePills = document.querySelectorAll('.theme-pill');

  // State Management
  let currentTrackIndex = 0;
  let isPlaying = false;
  let isMuted = false;
  let previousVolume = 0.8;

  const audio = new Audio();
  audio.volume = 0.8;

  let audioCtx = null;
  let synthInterval = null;
  let isSynthActive = false;
  let synthTimeElapsed = 0;

  function initPlayer() {
    renderPlaylistItems();
    loadTrack(currentTrackIndex);
    setupEventListeners();
  }

  function loadTrack(index) {
    currentTrackIndex = index;
    const track = tracks[currentTrackIndex];

    trackTitle.textContent = track.title;
    artistName.textContent = track.artist;
    vinylCenter.style.backgroundImage = `url('${track.cover}')`;
    bgContainer.style.backgroundImage = `url('${track.bg}')`;

    progressBar.value = 0;
    progressFill.style.width = '0%';
    currentTimeEl.textContent = '0:00';
    totalDurationEl.textContent = formatTime(track.duration);

    audio.src = track.file;
    audio.load();

    updateActivePlaylistItem();

    if (isPlaying) {
      playAudio();
    }
  }

  function togglePlayPause() {
    if (isPlaying) {
      pauseAudio();
    } else {
      playAudio();
    }
  }

  function playAudio() {
    isPlaying = true;
    playIcon.classList.add('hidden');
    pauseIcon.classList.remove('hidden');
    vinylContainer.classList.add('spinning');
    equalizer.classList.add('playing');

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch(error => {
        console.log("Audio file playback fallback to Web Audio Lofi Synthesizer!");
        startLofiSynth();
      });
    }
  }

  function pauseAudio() {
    isPlaying = false;
    playIcon.classList.remove('hidden');
    pauseIcon.classList.add('hidden');
    vinylContainer.classList.remove('spinning');
    equalizer.classList.remove('playing');

    audio.pause();
    stopLofiSynth();
  }

  function prevTrack() {
    currentTrackIndex = (currentTrackIndex - 1 + tracks.length) % tracks.length;
    stopLofiSynth();
    loadTrack(currentTrackIndex);
  }

  function nextTrack() {
    currentTrackIndex = (currentTrackIndex + 1) % tracks.length;
    stopLofiSynth();
    loadTrack(currentTrackIndex);
  }

  audio.addEventListener('ended', () => {
    nextTrack();
    playAudio();
  });

  audio.addEventListener('timeupdate', () => {
    if (audio.duration && !isSynthActive) {
      const progressPercent = (audio.currentTime / audio.duration) * 100;
      progressBar.value = progressPercent;
      progressFill.style.width = `${progressPercent}%`;
      currentTimeEl.textContent = formatTime(audio.currentTime);
      totalDurationEl.textContent = formatTime(audio.duration);
    }
  });

  progressBar.addEventListener('input', (e) => {
    const seekPercent = e.target.value;
    progressFill.style.width = `${seekPercent}%`;

    if (isSynthActive) {
      const track = tracks[currentTrackIndex];
      synthTimeElapsed = (seekPercent / 100) * track.duration;
      currentTimeEl.textContent = formatTime(synthTimeElapsed);
    } else if (audio.duration) {
      audio.currentTime = (seekPercent / 100) * audio.duration;
    }
  });

  volumeSlider.addEventListener('input', (e) => {
    const vol = e.target.value / 100;
    audio.volume = vol;
    volumeFill.style.width = `${e.target.value}%`;

    if (vol === 0) {
      isMuted = true;
      volHighIcon.classList.add('hidden');
      volMuteIcon.classList.remove('hidden');
    } else {
      isMuted = false;
      volHighIcon.classList.remove('hidden');
      volMuteIcon.classList.add('hidden');
    }
  });

  muteBtn.addEventListener('click', () => {
    if (isMuted) {
      isMuted = false;
      audio.volume = previousVolume;
      volumeSlider.value = previousVolume * 100;
      volumeFill.style.width = `${previousVolume * 100}%`;
      volHighIcon.classList.remove('hidden');
      volMuteIcon.classList.add('hidden');
    } else {
      isMuted = true;
      previousVolume = audio.volume;
      audio.volume = 0;
      volumeSlider.value = 0;
      volumeFill.style.width = '0%';
      volHighIcon.classList.add('hidden');
      volMuteIcon.classList.remove('hidden');
    }
  });

  // Web Audio Lofi Synthesizer Engine
  function startLofiSynth() {
    isSynthActive = true;
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    clearInterval(synthInterval);
    const track = tracks[currentTrackIndex];
    let noteIdx = 0;

    synthInterval = setInterval(() => {
      if (!isPlaying) return;

      const freq = track.synthNotes[noteIdx % track.synthNotes.length];
      playSoftLofiTone(freq);

      noteIdx++;
      synthTimeElapsed += 2.5;

      if (synthTimeElapsed >= track.duration) {
        synthTimeElapsed = 0;
        nextTrack();
      }

      const progressPercent = (synthTimeElapsed / track.duration) * 100;
      progressBar.value = progressPercent;
      progressFill.style.width = `${progressPercent}%`;
      currentTimeEl.textContent = formatTime(synthTimeElapsed);
      totalDurationEl.textContent = formatTime(track.duration);

    }, 2500);
  }

  function stopLofiSynth() {
    isSynthActive = false;
    clearInterval(synthInterval);
    synthTimeElapsed = 0;
  }

  function playSoftLofiTone(freq) {
    if (!audioCtx || audio.volume === 0) return;

    try {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

      const now = audioCtx.currentTime;
      const vol = audio.volume * 0.15;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(vol, now + 0.4);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 2.2);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(now);
      osc.stop(now + 2.3);
    } catch (e) {
      console.log("AudioContext synth note error:", e);
    }
  }

  function renderPlaylistItems() {
    playlistItemsContainer.innerHTML = '';
    tracks.forEach((track, index) => {
      const li = document.createElement('li');
      li.className = `playlist-item ${index === currentTrackIndex ? 'active' : ''}`;
      li.innerHTML = `
        <div class="item-left">
          <span class="item-num">${index + 1}</span>
          <div>
            <div class="item-title">${track.title}</div>
            <div class="item-artist">${track.artist}</div>
          </div>
        </div>
        <span class="item-duration">${formatTime(track.duration)}</span>
      `;
      li.addEventListener('click', () => {
        loadTrack(index);
        playAudio();
        playlistDrawer.classList.add('hidden');
      });
      playlistItemsContainer.appendChild(li);
    });
  }

  function updateActivePlaylistItem() {
    const items = playlistItemsContainer.querySelectorAll('.playlist-item');
    items.forEach((item, index) => {
      if (index === currentTrackIndex) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });
  }

  function setupEventListeners() {
    playBtn.addEventListener('click', togglePlayPause);
    prevBtn.addEventListener('click', prevTrack);
    nextBtn.addEventListener('click', nextTrack);

    playlistToggleBtn.addEventListener('click', () => {
      playlistDrawer.classList.toggle('hidden');
    });

    closeDrawerBtn.addEventListener('click', () => {
      playlistDrawer.classList.add('hidden');
    });

    themePills.forEach(pill => {
      pill.addEventListener('click', (e) => {
        themePills.forEach(p => p.classList.remove('active'));
        e.target.classList.add('active');

        const theme = e.target.getAttribute('data-theme');
        switchThemeBackground(theme);
      });
    });
  }

  function switchThemeBackground(theme) {
    const bgMap = {
      lofi: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1920&q=80",
      rain: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1920&q=80",
      cyber: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1920&q=80",
      sunset: "https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?auto=format&fit=crop&w=1920&q=80",
      aurora: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1920&q=80"
    };

    if (bgMap[theme]) {
      bgContainer.style.backgroundImage = `url('${bgMap[theme]}')`;
    }
  }

  function formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }

  initPlayer();
});
