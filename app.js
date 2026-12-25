"use strict";

const form = document.querySelector("#lookup-form");
const results = document.querySelector("#results");
const countdownMessage = document.querySelector("#countdown-message");
const fireworksCanvas = document.querySelector("#fireworks");
const fireworksContext = fireworksCanvas.getContext("2d");
const countdownTarget = new Date("2027-01-01T00:00:00-03:00").getTime();
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let fireworksFrame = 0;

function normalizeName(value) {
  return value.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
}

function updateCountdown() {
  const remaining = countdownTarget - Date.now();
  if (remaining <= 0) {
    for (const id of ["days", "hours", "minutes", "seconds"]) {
      document.querySelector(`#${id}`).textContent = "00";
    }
    countdownMessage.textContent = "Feliz 2027! Que seja um ano maravilhoso.";
    return;
  }

  const values = {
    days: Math.floor(remaining / 86400000),
    hours: Math.floor((remaining % 86400000) / 3600000),
    minutes: Math.floor((remaining % 3600000) / 60000),
    seconds: Math.floor((remaining % 60000) / 1000)
  };
  for (const [id, value] of Object.entries(values)) {
    document.querySelector(`#${id}`).textContent = String(value).padStart(2, "0");
  }
}

function renderMessages(entries) {
  results.replaceChildren();
  if (!Array.isArray(entries) || entries.length === 0) {
    const status = document.createElement("p");
    status.className = "result-status";
    status.textContent = "Nenhuma felicitação cadastrada para esse nome e ano ainda.";
    results.append(status);
    return;
  }

  for (const entry of entries) {
    const card = document.createElement("article");
    card.className = "result-message";
    const title = document.createElement("h3");
    title.textContent = entry.personName;
    const message = document.createElement("p");
    message.textContent = entry.greeting;
    const challenge = document.createElement("section");
    challenge.className = "result-challenge";
    const challengeTitle = document.createElement("h4");
    challengeTitle.textContent = "Sua brincadeira musical";
    const partner = document.createElement("p");
    partner.className = "challenge-partner";
    partner.textContent = `Pessoa sorteada: ${entry.partner}`;
    const challengeText = document.createElement("p");
    challengeText.textContent = entry.challenge;
    const challengeNote = document.createElement("p");
    challengeNote.className = "challenge-note";
    challengeNote.textContent = "Participem somente se os dois quiserem e do jeito que for confortável. Se não estiverem juntos, troquem uma mensagem carinhosa.";
    const musicTitle = document.createElement("h5");
    musicTitle.textContent = `${entry.music.title} — Animadinhos`;
    const player = document.createElement("iframe");
    player.className = "music-player";
    player.title = `${entry.music.title} — Animadinhos no YouTube`;
    player.src = `https://www.youtube-nocookie.com/embed/${entry.music.id}?autoplay=1`;
    player.allow = "autoplay; encrypted-media; picture-in-picture";
    player.referrerPolicy = "strict-origin-when-cross-origin";
    player.allowFullscreen = true;
    const musicNote = document.createElement("p");
    musicNote.className = "challenge-note";
    musicNote.textContent = "Se a música não começar, aperte o play no vídeo ou abra no YouTube.";
    const musicLink = document.createElement("a");
    musicLink.href = `https://www.youtube.com/watch?v=${entry.music.id}`;
    musicLink.target = "_blank";
    musicLink.rel = "noopener noreferrer";
    musicLink.textContent = "Abrir a música no YouTube";
    challenge.append(challengeTitle, partner, challengeText, challengeNote, musicTitle, player, musicNote, musicLink);
    card.append(title, message, challenge);
    results.append(card);
  }
}

function launchFireworks() {
  if (reducedMotion.matches || !fireworksContext) return;

  window.cancelAnimationFrame(fireworksFrame);
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  const width = window.innerWidth;
  const height = window.innerHeight;
  fireworksCanvas.width = Math.floor(width * pixelRatio);
  fireworksCanvas.height = Math.floor(height * pixelRatio);
  fireworksCanvas.style.display = "block";
  fireworksContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  const particles = [];
  const bursts = [
    { delay: 0, x: width * 0.24, y: height * 0.27 },
    { delay: 240, x: width * 0.76, y: height * 0.2 },
    { delay: 520, x: width * 0.5, y: height * 0.34 }
  ];
  const colors = ["#f3cb78", "#f47f68", "#8bd5a5", "#9eb8ff", "#fffaf0"];
  const start = performance.now();
  let nextBurst = 0;

  function addBurst(x, y) {
    for (let index = 0; index < 38; index += 1) {
      const angle = (Math.PI * 2 * index) / 38 + Math.random() * 0.08;
      const speed = 1.2 + Math.random() * 3;
      const lifetime = 48 + Math.floor(Math.random() * 34);
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        lifetime,
        remaining: lifetime,
        size: 1.3 + Math.random() * 1.4,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
  }

  function animate(timestamp) {
    const elapsed = timestamp - start;
    while (nextBurst < bursts.length && elapsed >= bursts[nextBurst].delay) {
      const burst = bursts[nextBurst];
      addBurst(burst.x, burst.y);
      nextBurst += 1;
    }

    fireworksContext.clearRect(0, 0, width, height);
    for (let index = particles.length - 1; index >= 0; index -= 1) {
      const particle = particles[index];
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += 0.035;
      particle.remaining -= 1;
      if (particle.remaining <= 0) {
        particles.splice(index, 1);
        continue;
      }

      fireworksContext.globalAlpha = particle.remaining / particle.lifetime;
      fireworksContext.fillStyle = particle.color;
      fireworksContext.beginPath();
      fireworksContext.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      fireworksContext.fill();
    }
    fireworksContext.globalAlpha = 1;

    if (elapsed < 2800 && (nextBurst < bursts.length || particles.length > 0)) {
      fireworksFrame = window.requestAnimationFrame(animate);
    } else {
      fireworksCanvas.style.display = "none";
      fireworksContext.clearRect(0, 0, width, height);
    }
  }

  fireworksFrame = window.requestAnimationFrame(animate);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(form);
  const requestedName = normalizeName(String(formData.get("personName") || ""));
  const year = String(formData.get("year"));
  const entries = Array.isArray(window.FAMILY_GREETINGS) ? window.FAMILY_GREETINGS : [];
  const matches = entries.filter((entry) =>
    String(entry.year) === year && normalizeName(String(entry.personName || "")) === requestedName
  );
  renderMessages(matches);
  if (matches.length > 0) {
    results.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "center" });
    launchFireworks();
  }
});

updateCountdown();
window.setInterval(updateCountdown, 1000);
