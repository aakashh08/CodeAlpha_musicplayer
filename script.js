
const audio = document.getElementById("audio");
const playBtn = document.getElementById("playBtn");
const progress = document.getElementById("progress");
const volume = document.getElementById("volume");

let songs = [];
let currentIndex = 0;
let currentURL = null;

// Format time
function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return "0:00";

    let min = Math.floor(seconds / 60);
    let sec = Math.floor(seconds % 60);

    return min + ":" + String(sec).padStart(2, "0");
}

// Upload songs
document.getElementById("fileInput")
.addEventListener("change", function(e) {

    const files = Array.from(e.target.files);

    files.forEach(file => {
        songs.push({
            name: file.name.replace(/\.[^/.]+$/, ""),
            artist: "Local Music",
            file: file
        });
    });

    displayPlaylist();

    if (songs.length > 0 && currentURL === null) {
        loadSong(0);
    }

    e.target.value = "";
});

// Display playlist
function displayPlaylist() {

    const list = document.getElementById("songList");
    list.innerHTML = "";

    songs.forEach((song, index) => {

        let li = document.createElement("li");
        li.textContent = song.name;

        if (index === currentIndex) {
            li.classList.add("active");
        }

        li.onclick = () => loadSong(index, true);

        list.appendChild(li);
    });
}

// Load song
function loadSong(index, autoPlay = false) {

    if (songs.length === 0) return;

    currentIndex = (index + songs.length) % songs.length;

    if (currentURL) {
        URL.revokeObjectURL(currentURL);
    }

    const song = songs[currentIndex];

    currentURL = URL.createObjectURL(song.file);
    audio.src = currentURL;

    document.getElementById("title").textContent = song.name;
    document.getElementById("artist").textContent = song.artist;

    document.getElementById("status").textContent = "Ready";

    progress.value = 0;
    document.getElementById("currentTime").textContent = "0:00";
    document.getElementById("duration").textContent = "0:00";

    displayPlaylist();

    if (autoPlay) {
        audio.play();
    }
}

// Play and Pause
function playPause() {

    if (!audio.src) return;

    if (audio.paused) {
        audio.play();
    } else {
        audio.pause();
    }
}

// Update play button
audio.addEventListener("play", () => {
    playBtn.textContent = "⏸";
    document.getElementById("status").textContent = "Playing";
});

audio.addEventListener("pause", () => {
    playBtn.textContent = "▶";
    document.getElementById("status").textContent = "Paused";
});

// Next song
function nextSong() {
    if (songs.length === 0) return;
    loadSong(currentIndex + 1, true);
}

// Previous song
function previousSong() {
    if (songs.length === 0) return;
    loadSong(currentIndex - 1, true);
}

// Update progress bar
audio.addEventListener("timeupdate", () => {

    if (!audio.duration) return;

    progress.value =
        (audio.currentTime / audio.duration) * 100;

    document.getElementById("currentTime").textContent =
        formatTime(audio.currentTime);
});

// Update duration
audio.addEventListener("loadedmetadata", () => {

    document.getElementById("duration").textContent =
        formatTime(audio.duration);

});

// Seek song
progress.addEventListener("input", () => {

    if (audio.duration) {
        audio.currentTime =
            (progress.value / 100) * audio.duration;
    }
});

// Volume control
volume.addEventListener("input", () => {
    audio.volume = volume.value;
});

audio.volume = 0.7;

// Autoplay next song
audio.addEventListener("ended", () => {

    if (document.getElementById("autoplay").checked) {
        nextSong();
    } else {
        playBtn.textContent = "▶";
        document.getElementById("status").textContent = "Finished";
    }

});
