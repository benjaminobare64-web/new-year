// --- 1. OFFLINE 2027 LIVE WATCH, DATE & EVENT OF THE DAY ---
const events2027 = {
  "01-01": "🎆 New Year's Day — Day 1 of 2027!",
  "02-14": "❤️ Valentine's Day",
  "03-08": "🌍 International Women's Day",
  "03-26": "✝️ Good Friday",
  "03-29": "🐣 Easter Monday",
  "05-01": "🛠️ Labour Day",
  "06-01": "🇰🇪 Madaraka Day",
  "06-21": "☀️ Mid-Year Check-In — Review Your Goals!",
  "10-10": "🇰🇪 Mazingira Day",
  "10-20": "🇰🇪 Mashujaa Day",
  "12-12": "🇰🇪 Jamhuri Day",
  "12-25": "🎄 Christmas Day",
  "12-26": "🎁 Boxing Day",
  "12-31": "🥂 New Year's Eve — Year-End Wrap Up"
};

function getDayOfYear(date) {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date - start;
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

function updateLiveWatch() {
  const now = new Date();

  // Day of week & formatted date (works 100% offline via device clock)
  const dayName = now.toLocaleDateString("en-US", { weekday: "long" }).toUpperCase();
  const fullDate = now.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric"
  });

  document.getElementById("live-day").textContent = dayName;
  document.getElementById("live-date").textContent = fullDate;

  // 12-Hour Watch with AM/PM
  let hours = now.getHours();
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();
  const ampm = hours >= 12 ? "PM" : "AM";

  hours = hours % 12;
  hours = hours ? hours : 12;

  document.getElementById("watch-hours").textContent = String(hours).padStart(2, "0");
  document.getElementById("watch-minutes").textContent = String(minutes).padStart(2, "0");
  document.getElementById("watch-seconds").textContent = String(seconds).padStart(2, "0");
  document.getElementById("watch-ampm").textContent = ampm;

  // Offline Event of the Day (or smart daily progress fallback)
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const key = `${month}-${day}`;
  const eventEl = document.getElementById("event-of-day");

  if (events2027[key]) {
    eventEl.textContent = events2027[key];
  } else {
    const dayNum = getDayOfYear(now);
    eventEl.textContent = `📅 Day ${dayNum} of 365 — Keep Building!`;
  }
}

setInterval(updateLiveWatch, 1000);
updateLiveWatch();

// --- 2. GOALS BOARD & LOCAL STORAGE ---
const STORAGE_KEY = "ny_2027_goals";

let goals = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [
  { id: "1", text: "Deploy my 2027 developer portfolio", category: "Coding", status: "progress" },
  { id: "2", text: "Contribute to an open-source project", category: "Career", status: "vision" },
  { id: "3", text: "Launch my 2027 Watch & Goals app", category: "Coding", status: "achieved" }
];

function saveGoals() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
}

function renderBoard() {
  const statuses = ["vision", "progress", "achieved"];

  statuses.forEach((status) => {
    const listEl = document.getElementById(status);
    const filtered = goals.filter((g) => g.status === status);

    document.getElementById(`count-${status}`).textContent = filtered.length;
    listEl.innerHTML = "";

    filtered.forEach((goal) => {
      const card = document.createElement("div");
      card.className = "goal-card";
      card.draggable = true;
      card.dataset.id = goal.id;

      card.innerHTML = `
        <div class="card-top">
          <span class="tag">${goal.category}</span>
          <button class="delete-btn" aria-label="Delete goal">&times;</button>
        </div>
        <p class="goal-text"></p>
      `;

      card.querySelector(".goal-text").textContent = goal.text;

      // Delete handler
      card.querySelector(".delete-btn").addEventListener("click", () => {
        goals = goals.filter((g) => g.id !== goal.id);
        saveGoals();
        renderBoard();
      });

      // Drag events
      card.addEventListener("dragstart", () => card.classList.add("dragging"));
      card.addEventListener("dragend", () => card.classList.remove("dragging"));

      listEl.appendChild(card);
    });
  });
}

// --- 3. ADD NEW GOAL FROM TOP FORM ---
document.getElementById("goal-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("goal-input");
  const category = document.getElementById("goal-category").value;

  if (!input.value.trim()) return;

  goals.push({
    id: Date.now().toString(),
    text: input.value.trim(),
    category,
    status: "vision"
  });

  input.value = "";
  saveGoals();
  renderBoard();
});

// --- 4. DRAG AND DROP COLUMNS ---
document.querySelectorAll(".column").forEach((column) => {
  column.addEventListener("dragover", (e) => {
    e.preventDefault();
    column.classList.add("drag-over");
  });

  column.addEventListener("dragleave", () => {
    column.classList.remove("drag-over");
  });

  column.addEventListener("drop", (e) => {
    e.preventDefault();
    column.classList.remove("drag-over");

    const draggingCard = document.querySelector(".dragging");
    if (!draggingCard) return;

    const goalId = draggingCard.dataset.id;
    const newStatus = column.dataset.status;
    const goal = goals.find((g) => g.id === goalId);

    if (goal && goal.status !== newStatus) {
      goal.status = newStatus;
      saveGoals();
      renderBoard();

      if (newStatus === "achieved" && typeof confetti === "function") {
        confetti({ particleCount: 60, spread: 55, origin: { y: 0.7 } });
      }
    }
  });
});

// --- 5. INLINE '+' BUTTON PER COLUMN ---
document.querySelectorAll(".add-col-btn").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    const status = btn.dataset.status;
    const listEl = document.getElementById(status);

    if (listEl.querySelector(".inline-add-box")) {
      listEl.querySelector("input").focus();
      return;
    }

    const box = document.createElement("div");
    box.className = "goal-card inline-add-box";
    box.innerHTML = `
      <input type="text" placeholder="Type goal & press Enter..." maxlength="80" 
             style="width:100%; background:transparent; border:none; color:#fff; font-size:0.9rem; outline:none;" />
    `;

    listEl.prepend(box);
    const input = box.querySelector("input");
    input.focus();

    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && input.value.trim()) {
        const category = document.getElementById("goal-category").value;
        goals.push({
          id: Date.now().toString(),
          text: input.value.trim(),
          category,
          status
        });
        saveGoals();
        renderBoard();

        if (status === "achieved" && typeof confetti === "function") {
          confetti({ particleCount: 60, spread: 55, origin: { y: 0.7 } });
        }
      } else if (e.key === "Escape") {
        box.remove();
      }
    });

    input.addEventListener("blur", () => box.remove());
  });
});

renderBoard();

// --- 6. WEB AUDIO FIREWORKS SOUND SYNTHESIZER ---
let audioCtx = null;

function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}

// Sharp ignition strike/pop + rising whistle when rocket launches from bottom
function playLaunchSound() {
  if (!audioCtx || audioCtx.state !== "running") return;

  const now = audioCtx.currentTime;

  // Sharp ignition strike / mortar thump
  const strikeOsc = audioCtx.createOscillator();
  const strikeGain = audioCtx.createGain();
  strikeOsc.type = "sine";
  strikeOsc.frequency.setValueAtTime(190, now);
  strikeOsc.frequency.exponentialRampToValueAtTime(45, now + 0.12);

  strikeGain.gain.setValueAtTime(0.28, now);
  strikeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

  strikeOsc.connect(strikeGain);
  strikeGain.connect(audioCtx.destination);
  strikeOsc.start(now);
  strikeOsc.stop(now + 0.12);

  // Brief spark-hiss burst when fuse is struck
  const hissSize = Math.floor(audioCtx.sampleRate * 0.14);
  const hissBuffer = audioCtx.createBuffer(1, hissSize, audioCtx.sampleRate);
  const hissData = hissBuffer.getChannelData(0);
  for (let i = 0; i < hissSize; i++) {
    hissData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audioCtx.sampleRate * 0.04));
  }

  const hiss = audioCtx.createBufferSource();
  hiss.buffer = hissBuffer;

  const hissFilter = audioCtx.createBiquadFilter();
  hissFilter.type = "highpass";
  hissFilter.frequency.setValueAtTime(2400, now);

  const hissGain = audioCtx.createGain();
  hissGain.gain.setValueAtTime(0.18, now);
  hissGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

  hiss.connect(hissFilter);
  hissFilter.connect(hissGain);
  hissGain.connect(audioCtx.destination);
  hiss.start(now);

  // Rising rocket whistle following the strike
  const whistleOsc = audioCtx.createOscillator();
  const whistleGain = audioCtx.createGain();

  whistleOsc.type = "sine";
  whistleOsc.frequency.setValueAtTime(320, now + 0.04);
  whistleOsc.frequency.exponentialRampToValueAtTime(980, now + 0.68);

  whistleGain.gain.setValueAtTime(0.055, now + 0.04);
  whistleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.68);

  whistleOsc.connect(whistleGain);
  whistleGain.connect(audioCtx.destination);

  whistleOsc.start(now + 0.04);
  whistleOsc.stop(now + 0.68);
}

// Deep boom + crackle sound when rocket bursts at the top
function playExplosionSound() {
  if (!audioCtx || audioCtx.state !== "running") return;

  const now = audioCtx.currentTime;

  const subOsc = audioCtx.createOscillator();
  const subGain = audioCtx.createGain();
  subOsc.type = "triangle";
  subOsc.frequency.setValueAtTime(130, now);
  subOsc.frequency.exponentialRampToValueAtTime(32, now + 0.45);

  subGain.gain.setValueAtTime(0.35, now);
  subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

  subOsc.connect(subGain);
  subGain.connect(audioCtx.destination);
  subOsc.start(now);
  subOsc.stop(now + 0.45);

  const bufferSize = audioCtx.sampleRate * 0.8;
  const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audioCtx.sampleRate * 0.22));
  }

  const noise = audioCtx.createBufferSource();
  noise.buffer = noiseBuffer;

  const filter = audioCtx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(1100, now);

  const noiseGain = audioCtx.createGain();
  noiseGain.gain.setValueAtTime(0.28, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(audioCtx.destination);

  noise.start(now);
}

// --- 7. MIDNIGHT BLACKOUT & HIGH-ALTITUDE FIREWORKS ---
const canvas = document.getElementById("fireworks-canvas");
const ctx = canvas.getContext("2d");
const overlay = document.getElementById("celebration-overlay");
let fireworksActive = false;
let rockets = [];
let particles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

class Rocket {
  constructor() {
    this.x = Math.random() * (canvas.width * 0.84) + canvas.width * 0.08;
    this.y = canvas.height;
    this.targetY = Math.random() * (canvas.height * 0.23) + canvas.height * 0.15;
    this.speed = Math.random() * 3.5 + 8.5;
    this.hue = Math.floor(Math.random() * 360);
    this.trail = [];
    playLaunchSound();
  }

  update() {
    this.trail.push({ x: this.x, y: this.y });
    if (this.trail.length > 8) this.trail.shift();

    this.y -= this.speed;
    this.speed *= 0.992;

    if (this.y <= this.targetY || this.speed < 2.2) {
      this.explode();
      return false;
    }
    return true;
  }

  draw() {
    ctx.beginPath();
    if (this.trail.length > 0) {
      ctx.moveTo(this.trail[0].x, this.trail[0].y);
      ctx.lineTo(this.x, this.y);
    }
    ctx.strokeStyle = `hsl(${this.hue}, 100%, 75%)`;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  explode() {
    playExplosionSound();
    const sparkCount = 95;
    for (let i = 0; i < sparkCount; i++) {
      const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.15;
      const velocity = Math.random() * 6.5 + 1.8;
      particles.push(new Spark(this.x, this.y, angle, velocity, this.hue));
    }
  }
}

class Spark {
  constructor(x, y, angle, velocity, hue) {
    this.x = x;
    this.y = y;
    this.vx = Math.cos(angle) * velocity;
    this.vy = Math.sin(angle) * velocity;
    this.hue = hue + (Math.random() * 30 - 15);
    this.alpha = 1;
    this.decay = Math.random() * 0.014 + 0.01;
    this.gravity = 0.055;
  }

  update() {
    this.vx *= 0.975;
    this.vy *= 0.975;
    this.vy += this.gravity;
    this.x += this.vx;
    this.y += this.vy;
    this.alpha -= this.decay;
    return this.alpha > 0;
  }

  draw() {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 2.4, 0, Math.PI * 2);
    ctx.fillStyle = `hsl(${this.hue}, 100%, 65%)`;
    ctx.fill();
    ctx.restore();
  }
}

function animateFireworks() {
  if (!fireworksActive) return;

  ctx.fillStyle = "rgba(0, 0, 0, 0.18)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (Math.random() < 0.07) {
    rockets.push(new Rocket());
  }

  rockets = rockets.filter((rocket) => {
    rocket.draw();
    return rocket.update();
  });

  particles = particles.filter((spark) => {
    spark.draw();
    return spark.update();
  });

  requestAnimationFrame(animateFireworks);
}

function startNewYearCelebration() {
  if (fireworksActive) return;
  fireworksActive = true;

  overlay.hidden = false;
  requestAnimationFrame(() => overlay.classList.add("active"));

  for (let i = 0; i < 5; i++) {
    setTimeout(() => rockets.push(new Rocket()), i * 220);
  }
  animateFireworks();
}

// Close dark sky & return to 2027 goals board
document.getElementById("continue-board-btn").addEventListener("click", () => {
  fireworksActive = false;
  overlay.classList.remove("active");
  setTimeout(() => { overlay.hidden = true; }, 1200);
});

// --- 8. ADMIN-ONLY FIREWORKS PREVIEW UNLOCK ---
const previewBtn = document.getElementById("preview-midnight-btn");

previewBtn.addEventListener("click", () => {
  initAudio();
  startNewYearCelebration();
});

document.addEventListener("click", initAudio, { once: true });

// Show button only via ?admin=true or Ctrl + Shift + F
if (new URLSearchParams(window.location.search).get("admin") === "true") {
  previewBtn.hidden = false;
}

document.addEventListener("keydown", (e) => {
  if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "f") {
    previewBtn.hidden = !previewBtn.hidden;
  }
});

// --- 9. OFFLINE SERVICE WORKER REGISTRATION ---
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}
