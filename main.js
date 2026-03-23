const fileInput = document.getElementById('fileInput');
const playlistEl = document.getElementById('playlist');
const audioElement = document.getElementById('audioElement');
const btnPlay = document.getElementById('btnPlay');
const btnPrev = document.getElementById('btnPrev');
const btnNext = document.getElementById('btnNext');
const trackTitle = document.getElementById('trackTitle');
const trackArtist = document.getElementById('trackArtist');
const currentTimeEl = document.getElementById('currentTime');
const durationEl = document.getElementById('duration');
const progressEl = document.getElementById('progress');
const seekSlider = document.getElementById('seekSlider');

let tracks = [];
let currentTrackIndex = -1;
let isPlaying = false;

function formatTime(seconds) {
    if (isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

fileInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files).filter(f => f.type.startsWith('audio/'));
    if (files.length === 0) return;
    
    tracks = [...tracks, ...files];
    renderPlaylist();
    
    if (currentTrackIndex === -1 && tracks.length > 0) {
        loadTrack(0);
    }
});

function renderPlaylist() {
    if (tracks.length === 0) return;
    playlistEl.innerHTML = '';
    tracks.forEach((file, index) => {
        const li = document.createElement('li');
        if (index === currentTrackIndex) li.classList.add('active');
        
        const nameParts = file.name.replace(/\.[^/.]+$/, "").split(' - ');
        let title = nameParts.length > 1 ? nameParts[1] : nameParts[0];
        let artist = nameParts.length > 1 ? nameParts[0] : 'Artista Desconhecido';
        
        li.innerHTML = `
            <div class="track-icon">🎵</div>
            <div class="track-details">
                <h3>${title}</h3>
                <p>${artist}</p>
            </div>
        `;
        
        li.addEventListener('click', () => {
            loadTrack(index);
            playAudio();
        });
        playlistEl.appendChild(li);
    });
}

function loadTrack(index) {
    if (index < 0 || index >= tracks.length) return;
    currentTrackIndex = index;
    const file = tracks[index];
    
    const nameParts = file.name.replace(/\.[^/.]+$/, "").split(' - ');
    trackTitle.textContent = nameParts.length > 1 ? nameParts[1] : nameParts[0];
    trackArtist.textContent = nameParts.length > 1 ? nameParts[0] : 'Artista Desconhecido';
    
    renderPlaylist();
    
    const oldSrc = audioElement.src;
    const objectUrl = URL.createObjectURL(file);
    audioElement.src = objectUrl;
    audioElement.load();
    
    if (oldSrc) URL.revokeObjectURL(oldSrc);
    
    progressEl.style.width = '0%';
    seekSlider.value = 0;
    currentTimeEl.textContent = '0:00';
}

function togglePlay() {
    if (currentTrackIndex === -1 && tracks.length > 0) loadTrack(0);
    if (audioElement.src) {
        if (audioElement.paused) playAudio();
        else pauseAudio();
    }
}

function playAudio() {
    audioElement.play().then(() => {
        isPlaying = true;
        btnPlay.innerHTML = '⏸';
    }).catch(err => console.error(err));
}

function pauseAudio() {
    audioElement.pause();
    isPlaying = false;
    btnPlay.innerHTML = '▶';
}

function playNext() {
    if (currentTrackIndex < tracks.length - 1) {
        loadTrack(currentTrackIndex + 1);
        playAudio();
    } else if (tracks.length > 0) {
        loadTrack(0);
        playAudio();
    }
}

function playPrev() {
    if (currentTrackIndex > 0) {
        loadTrack(currentTrackIndex - 1);
        playAudio();
    }
}

btnPlay.addEventListener('click', togglePlay);
btnNext.addEventListener('click', playNext);
btnPrev.addEventListener('click', playPrev);
audioElement.addEventListener('ended', playNext);

audioElement.addEventListener('timeupdate', () => {
    if (isNaN(audioElement.duration)) return;
    const progressPercent = (audioElement.currentTime / audioElement.duration) * 100;
    progressEl.style.width = `${progressPercent}%`;
    seekSlider.value = progressPercent;
    currentTimeEl.textContent = formatTime(audioElement.currentTime);
});

audioElement.addEventListener('loadedmetadata', () => {
    durationEl.textContent = formatTime(audioElement.duration);
});

seekSlider.addEventListener('input', (e) => {
    if (isNaN(audioElement.duration)) return;
    const seekTime = (e.target.value / 100) * audioElement.duration;
    audioElement.currentTime = seekTime;
});

if ('mediaSession' in navigator) {
    navigator.mediaSession.setActionHandler('play', playAudio);
    navigator.mediaSession.setActionHandler('pause', pauseAudio);
    navigator.mediaSession.setActionHandler('previoustrack', playPrev);
    navigator.mediaSession.setActionHandler('nexttrack', playNext);
}
