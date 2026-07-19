/**
 * confetti.js
 * -----------
 * Fires confetti pieces + rising balloons that pop, anchored to the
 * button that was clicked. Pure DOM/CSS animation — no dependencies.
 */

const CONFETTI_COLORS = ["#2952E3", "#FFB100", "#38E1C6", "#FF6B6B", "#8B5CF6", "#22C55E"];

function ensureFxLayer() {
  let layer = document.getElementById("fx-layer");
  if (!layer) {
    layer = document.createElement("div");
    layer.id = "fx-layer";
    document.body.appendChild(layer);
  }
  return layer;
}

function celebrate(originEl) {
  const layer = ensureFxLayer();
  const rect = originEl ? originEl.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 };
  const originX = rect.left + rect.width / 2;
  const originY = rect.top + rect.height / 2;

  spawnConfetti(layer, originX, originY);
  spawnBalloons(layer, originX, originY);
}

function spawnConfetti(layer, x, y) {
  const pieceCount = 34;
  for (let i = 0; i < pieceCount; i++) {
    const el = document.createElement("div");
    el.className = "confetti-piece";
    const color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
    const angle = Math.random() * Math.PI * 2;
    const distance = 60 + Math.random() * 160;
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance - 80; // bias upward first
    const rotate = Math.random() * 720 - 360;
    const size = 6 + Math.random() * 6;
    const fall = 220 + Math.random() * 160;

    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.width = `${size}px`;
    el.style.height = `${size * 0.4}px`;
    el.style.background = color;
    el.style.setProperty("--dx", `${dx}px`);
    el.style.setProperty("--dy", `${dy}px`);
    el.style.setProperty("--fall", `${fall}px`);
    el.style.setProperty("--rot", `${rotate}deg`);
    el.style.animationDelay = `${Math.random() * 0.08}s`;

    layer.appendChild(el);
    el.addEventListener("animationend", () => el.remove());
  }
}

function spawnBalloons(layer, x, y) {
  const balloonEmojis = ["🎈", "🎈", "🎈"];
  balloonEmojis.forEach((emoji, i) => {
    const el = document.createElement("div");
    el.className = "balloon";
    el.textContent = emoji;
    const offsetX = (i - 1) * 34 + (Math.random() * 20 - 10);
    el.style.left = `${x + offsetX}px`;
    el.style.top = `${y}px`;
    el.style.animationDelay = `${i * 0.12}s`;
    layer.appendChild(el);

    el.addEventListener("animationend", () => {
      // pop effect: quick scale-flash then remove
      el.classList.add("balloon-pop");
      setTimeout(() => el.remove(), 180);
    });
  });
}
