// --- 1. COUNTDOWN TIMER LOGIC ---
const targetDate = new Date("January 1, 2027 00:00:00").getTime();
let hasCelebrated = false;

function updateCountdown() {
  const now = Date.now();
  const diff = targetDate - now;

  if (diff <= 0) {
    document.getElementById("days").textContent = "00";
    document.getElementById("hours").textContent = "00";
    document.getElementById("minutes").textContent = "00";
    document.getElementById("seconds").textContent = "00";
    document.querySelector(".eyebrow").textContent = "HAPPY NEW YEAR!";
    
    if (!hasCelebrated && typeof confetti === "function") {
      confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
      hasCelebrated = true;
    }
    return;
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / 1000 / 60) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  document.getElementById("days").textContent = String(days).padStart(2, "0");
  document.getElementById("hours").textContent = String(hours).padStart(2, "0");
  document.getElementById("minutes").textContent = String(minutes).padStart(2, "0");
  document.getElementById("seconds").textContent = String(seconds).padStart(2, "0");
}

setInterval(updateCountdown, 1000);
updateCountdown();

// --- 2. GOALS BOARD & LOCAL STORAGE ---
const STORAGE_KEY = "ny_2027_goals";

let goals = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [
  { id: "1", text: "Deploy my 2027 developer portfolio", category: "Coding", status: "progress" },
  { id: "2", text: "Contribute to an open-source project", category: "Career", status: "vision" },
  { id: "3", text: "Set up my New Year countdown app", category: "Coding", status: "achieved" }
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

      // Use textContent to prevent XSS injection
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

// --- 3. ADD NEW GOAL ---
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

      // Celebrate when a user completes a goal!
      if (newStatus === "achieved" && typeof confetti === "function") {
        confetti({ particleCount: 60, spread: 55, origin: { y: 0.7 } });
      }
    }
  });
});

// --- 5. INLINE ADD BUTTON PER COLUMN ---
document.querySelectorAll(".add-col-btn").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    const status = btn.dataset.status;
    const listEl = document.getElementById(status);

    // Prevent opening multiple input boxes in the same column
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

// Initial render
renderBoard();
// --- MIDNIGHT BLACKOUT & HIGH-ALTITUDE FIREWORKS ---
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
    // Launch from anywhere along the bottom edge
    this.x = Math.random() * (canvas.width * 0.84) + canvas.width * 0.08;
    this.y = canvas.height;
    // Explode high near the top of the screen (15% to 38% from top)
    this.targetY = Math.random() * (canvas.height * 0.23) + canvas.height * 0.15;
    this.speed = Math.random() * 3.5 + 8.5; // Fast upward launch
    this.hue = Math.floor(Math.random() * 360);
    this.trail = [];
     playLaunchSound(); // Whistle as rocket shoots up
  }

  update() {
    this.trail.push({ x: this.x, y: this.y });
    if (this.trail.length > 8) this.trail.shift();

    this.y -= this.speed;
    this.speed *= 0.992; // Slight gravity slowdown as it reaches the top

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
      playExplosionSound(); // Boom + crackle when it bursts at the top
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

  // Semi-transparent black wash creates realistic glowing trails against the dark sky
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

  // Turn the entire screen dark smoothly
  overlay.hidden = false;
  requestAnimationFrame(() => overlay.classList.add("active"));

  // Launch an opening volley of 5 rockets from the bottom
  for (let i = 0; i < 5; i++) {
    setTimeout(() => rockets.push(new Rocket()), i * 220);
  }
  animateFireworks();
}

// Allow user to close the dark sky and return to their 2027 goals board
document.getElementById("continue-board-btn").addEventListener("click", () => {
  fireworksActive = false;
  overlay.classList.remove("active");
  setTimeout(() => { overlay.hidden = true; }, 1200);
});

// Trigger blackout fireworks preview from the discreet sidebar button
document.getElementById("preview-midnight-btn").addEventListener("click", () => {
  startNewYearCelebration();
  initAudio()
document.getElementById("preview-midnight-btn").addEventListener("click", () => {
  initAudio();
  startNewYearCelebration();
});

// Also unlock audio on any earlier click so midnight auto-launch has sound ready
document.addEventListener("click", initAudio, { once: true });

});

// --- WEB AUDIO FIREWORKS SOUND SYNTHESIZER ---
let audioCtx = null;

function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}

// 1. Rising whistle sound when a rocket shoots from the bottom
function playLaunchSound() {
  if (!audioCtx || audioCtx.state !== "running") return;

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  const now = audioCtx.currentTime;

  osc.type = "sine";
  osc.frequency.setValueAtTime(280, now);
  osc.frequency.exponentialRampToValueAtTime(950, now + 0.65);

  gain.gain.setValueAtTime(0.06, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(now);
  osc.stop(now + 0.65);
}

// 2. Deep boom + crackle sound when the rocket pops at the top
function playExplosionSound() {
  if (!audioCtx || audioCtx.state !== "running") return;

  const now = audioCtx.currentTime;

  // Low-frequency bass thump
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

  // Filtered white-noise burst for the realistic firework crackle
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


