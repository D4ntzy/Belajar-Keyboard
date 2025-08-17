// =====================================================
// 1) AudioContext global + auto-resume
// =====================================================
let audioCtx = null;
function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}
function resumeOnFirstInteraction() {
  const ctx = getAudioContext();
  if (ctx.state === "suspended") ctx.resume();
}
window.addEventListener("click", resumeOnFirstInteraction, { once: true });
window.addEventListener("touchstart", resumeOnFirstInteraction, { once: true });

// =====================================================
// 2) Peta frekuensi nada
// =====================================================
const NOTE_FREQ = {
  C: 261.63,
  "C#": 277.18,
  D: 293.66,
  "D#": 311.13,
  E: 329.63,
  F: 349.23,
  "F#": 369.99,
  G: 392.0,
  "G#": 415.3,
  A: 440.0,
  "A#": 466.16,
  B: 493.88,
  C2: 523.25,
  "C#2": 554.37,
  D2: 587.33,
  "D#2": 622.25,
  E2: 659.25,
  F2: 698.46,
  "F#2": 739.99,
  G2: 783.99,
  "G#2": 830.61,
  A2: 880.0,
  "A#2": 932.33,
  B2: 987.77,
};

// =====================================================
// 3) Fungsi aman buat nama file chord
// =====================================================
function makeChordFileName(chordName) {
  return `chord(${chordName.replace(/#/g, "sharp").replace(/\s+/g, "_")}).html`;
}

// =====================================================
// 4) Synthesis suara piano sederhana
// =====================================================
function playNote(note, duration = 1.2) {
  const ctx = getAudioContext();
  const freq = NOTE_FREQ[note];
  if (!freq) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const real = new Float32Array([0, 1.0, 0.5, 0.25, 0.15]);
  const imag = new Float32Array(real.length);
  osc.setPeriodicWave(ctx.createPeriodicWave(real, imag));

  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  gain.gain.setValueAtTime(0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.005);
  gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.35);
  gain.gain.setTargetAtTime(0, ctx.currentTime + duration, 0.4);

  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + duration + 0.45);
}
function playArpeggio(notes, baseDuration = 1.0, stepMs = 110) {
  notes.forEach((note, i) => {
    setTimeout(() => playNote(note, baseDuration), i * stepMs);
  });
}

// =====================================================
// 5) Posisi label/jari di SVG
// =====================================================
const NOTE_POS = {
  C: { x: 45.5, y: 65 },
  "C#": { x: 58, y: 45 },
  D: { x: 70.5, y: 65 },
  "D#": { x: 83, y: 45 },
  E: { x: 95.5, y: 65 },
  F: { x: 120.5, y: 65 },
  "F#": { x: 133, y: 45 },
  G: { x: 145.5, y: 65 },
  "G#": { x: 158, y: 45 },
  A: { x: 170.5, y: 65 },
  "A#": { x: 183, y: 45 },
  B: { x: 195.5, y: 65 },
  C2: { x: 220.5, y: 65 },
  "C#2": { x: 233, y: 45 },
  D2: { x: 245.5, y: 65 },
  "D#2": { x: 258, y: 45 },
  E2: { x: 270.5, y: 65 },
  F2: { x: 295.5, y: 65 },
  "F#2": { x: 308, y: 45 },
  G2: { x: 320.5, y: 65 },
  "G#2": { x: 333, y: 45 },
  A2: { x: 345.5, y: 65 },
  "A#2": { x: 358, y: 45 },
  B2: { x: 370.5, y: 65 },
};
function updateFingerMarkers(notes, fingers) {
  const circles = document.querySelectorAll("#fingers circle");
  const texts = document.querySelectorAll("#fingers text");
  circles.forEach((circle, i) => {
    const note = notes[i];
    if (note && NOTE_POS[note]) {
      const { x, y } = NOTE_POS[note];
      circle.setAttribute("cx", x);
      circle.setAttribute("cy", y);
      circle.setAttribute("visibility", "visible");
      texts[i].setAttribute("x", x);
      texts[i].setAttribute("y", y + 4);
      texts[i].textContent = fingers[i] || "";
      texts[i].setAttribute("visibility", "visible");
    } else {
      circle.setAttribute("visibility", "hidden");
      texts[i].setAttribute("visibility", "hidden");
    }
  });
}

// =====================================================
// 6) DOMContentLoaded - Menu, Chord list, Back, Prev, Next
// =====================================================
document.addEventListener("DOMContentLoaded", () => {
  const chordContainer = document.getElementById("chord-container");
  const menuPanel = document.getElementById("menuPanel");
  const menuIcon = document.getElementById("menuIcon");
  const backButton = document.getElementById("backButton");

  // Toggle menu
  if (menuIcon && menuPanel) {
    menuIcon.addEventListener("click", () => {
      menuIcon.classList.toggle("active");
      menuPanel.classList.toggle("show", menuIcon.classList.contains("active"));
    });
  }

  // Load menu
  if (menuPanel) {
    fetch("chords/json/menu.json")
      .then((res) => res.json())
      .then((items) => {
        const ul = menuPanel.querySelector("ul");
        ul.innerHTML = "";
        items.forEach((item) => {
          const li = document.createElement("li");
          li.innerHTML = `<a href="${item.url}">${item.name}</a>`;
          ul.appendChild(li);
        });
      })
      .catch((err) => console.error("Gagal memuat menu:", err));
  }

  // Path JSON adaptif
  function getJsonPath(file) {
    return window.location.pathname.includes("/chords/")
      ? `../chords/json/${file}`
      : `chords/json/${file}`;
  }

  // Back button
  if (backButton) {
    backButton.textContent = "←";
    backButton.addEventListener("click", () => {
      if (window.history.length > 1) {
        window.history.back();
      } else {
        window.location.href = "index.html";
      }
    });
  }

  // Load chord list & prev/next
  fetch(getJsonPath("chords.json"))
    .then((res) => res.json())
    .then((chords) => {
      if (chordContainer) {
        chords.forEach((chord, index) => {
          const a = document.createElement("a");
          let linkPath;

          if (chord.url) {
            linkPath = window.location.pathname.includes("/chords/")
              ? chord.url
              : `chords/${chord.url}`;
          } else {
            let chordFile = makeChordFileName(chord.name);
            linkPath = window.location.pathname.includes("/chords/")
              ? chordFile
              : `chords/${chordFile}`;
          }

          a.href = linkPath;
          a.className = "chord-link";
          a.innerHTML = `<span>Chord&nbsp;</span>${chord.name}`;
          a.style.animationDelay = `${index * 0.05}s`;
          chordContainer.appendChild(a);
        });
      }

      // Prev/Next button di halaman chord

      const h1 = document.querySelector("h1");

      // Cek apakah file termasuk halaman chord
      const isChordPage =
        window.location.pathname.toLowerCase().includes("/chords/") &&
        window.location.pathname.toLowerCase().includes("chord(");

      if (h1 && isChordPage) {
        const currentName = h1.textContent.replace("Kunci ", "").trim();
        const currentIndex = chords.findIndex((c) => c.name === currentName);

        const prevBtn = document.createElement("button");
        prevBtn.textContent = "⟨";
        prevBtn.classList.add("prev-btn");
        prevBtn.onclick = () => {
          if (currentIndex > 0) {
            const target = chords[currentIndex - 1];
            window.location.href = target.url || makeChordFileName(target.name);
          }
        };

        const nextBtn = document.createElement("button");
        nextBtn.textContent = "⟩";
        nextBtn.classList.add("next-btn");
        nextBtn.onclick = () => {
          if (currentIndex < chords.length - 1) {
            const target = chords[currentIndex + 1];
            window.location.href = target.url || makeChordFileName(target.name);
          }
        };

        h1.prepend(prevBtn);
        h1.appendChild(nextBtn);
      }
    });

  // Klik baris chord
  document.querySelectorAll(".chord-table tr[data-notes]").forEach((row) => {
    row.addEventListener("click", () => {
      const notes = (row.dataset.notes || "")
        .split(",")
        .map((n) => n.trim())
        .filter(Boolean);
      const fingers = (row.dataset.fingers || "")
        .split(",")
        .map((f) => f.trim());
      if (notes.length === 0) return;
      playArpeggio(notes, 1.0, 110);
      updateFingerMarkers(notes, fingers);
    });
  });
});
