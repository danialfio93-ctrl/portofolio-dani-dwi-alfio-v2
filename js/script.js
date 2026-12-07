// 1. Efek Suara Sentuhan (SFX) Tactile Pop + Volume Lebih Jelas + Otomatis Senyap Saat Musik Aktif
let sfxEnabled = true;
let isMusicPlaying = false;
let sfxCtx = null;

const sfxToggleBtn = document.getElementById("sfxToggleBtn");
const sfxIcon = document.getElementById("sfxIcon");

function syncVolumeButtonUI() {
  const effectiveSoundOn = sfxEnabled && !isMusicPlaying;
  if (sfxToggleBtn) {
    sfxToggleBtn.classList.toggle("is-active", effectiveSoundOn);
    sfxToggleBtn.classList.toggle("is-muted", !effectiveSoundOn);
    if (isMusicPlaying) {
      sfxToggleBtn.title = "Musik sedang diputar (suara sentuhan nonaktif)";
    } else {
      sfxToggleBtn.title = sfxEnabled ? "Matikan Suara Sentuhan" : "Aktifkan Suara Sentuhan";
    }
  }
  if (sfxIcon) {
    sfxIcon.className = effectiveSoundOn ? "bi bi-volume-up-fill" : "bi bi-volume-mute-fill";
  }
}

function playClickSfx(baseFreq = 1150, duration = 0.055) {
  if (!sfxEnabled || isMusicPlaying) return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!sfxCtx) sfxCtx = new AudioContextClass();
    if (sfxCtx.state === "suspended") sfxCtx.resume();

    const now = sfxCtx.currentTime;

    const osc = sfxCtx.createOscillator();
    const oscGain = sfxCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(baseFreq * 1.35, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(260, baseFreq * 0.34), now + duration);

    oscGain.gain.setValueAtTime(0.24, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(oscGain);
    oscGain.connect(sfxCtx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);

    const bufferSize = Math.max(1, Math.floor(sfxCtx.sampleRate * 0.018));
    const noiseBuffer = sfxCtx.createBuffer(1, bufferSize, sfxCtx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2.2);
    }

    const whiteNoise = sfxCtx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;

    const filter = sfxCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(2400, now);
    filter.Q.setValueAtTime(1.4, now);

    const noiseGain = sfxCtx.createGain();
    noiseGain.gain.setValueAtTime(0.22, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.018);

    whiteNoise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(sfxCtx.destination);
    whiteNoise.start(now);
  } catch (_) {}
}

if (sfxToggleBtn) {
  sfxToggleBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    sfxEnabled = !sfxEnabled;
    syncVolumeButtonUI();
    if (sfxEnabled && !isMusicPlaying) {
      playClickSfx(1320, 0.06);
    }
  });
}

document.addEventListener("click", (e) => {
  if (e.target.closest("a, button, .alfari-project-card, .cert-preview-card, .liquid-info-card, .tech-tile-card")) {
    playClickSfx(1150, 0.055);
  }
});

// Mobile Liquid Glass Drawer Toggle
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const mobileMenuIcon = document.getElementById("mobileMenuIcon");
const mobileGlassDrawer = document.getElementById("mobileGlassDrawer");
const navMobileBrand = document.getElementById("navMobileBrand");

function setMobileDrawer(open) {
  if (!mobileGlassDrawer || !mobileMenuBtn || !mobileMenuIcon) return;
  mobileGlassDrawer.classList.toggle("is-open", open);
  mobileMenuBtn.setAttribute("aria-expanded", String(open));
  mobileMenuIcon.className = open ? "bi bi-x-lg" : "bi bi-list";
  if (navMobileBrand) {
    navMobileBrand.textContent = "dhanzzq.dev";
  }
}

if (mobileMenuBtn) {
  mobileMenuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = !mobileGlassDrawer.classList.contains("is-open");
    setMobileDrawer(isOpen);
  });
}

document.addEventListener("click", (e) => {
  if (mobileGlassDrawer && mobileGlassDrawer.classList.contains("is-open")) {
    if (!e.target.closest("#mobileGlassDrawer, #mobileMenuBtn")) {
      setMobileDrawer(false);
    }
  }
});

// 2. Multi-Playlist Spotify Player + Deteksi Status Musik Aktif
const spotifyEmbedHost = document.getElementById("spotifyEmbedHost");
const retriggerMusicBtn = document.getElementById("retriggerMusicBtn");
const musicStatusLabel = document.getElementById("musicStatusLabel");
const spotifyExternalLink = document.getElementById("spotifyExternalLink");
const playlistButtons = document.querySelectorAll(".playlist-btn");

let currentMedia = {
  type: "track",
  id: "5286QisT2ggzHMPZQjBmQN",
  label: "Lagu Utama",
  url: "https://open.spotify.com/track/5286QisT2ggzHMPZQjBmQN?si=8158b230db674828"
};

function setMusicPlayingState(playing) {
  isMusicPlaying = Boolean(playing);
  syncVolumeButtonUI();
}

function mountSpotifyPlayer(autoplayMode = false) {
  if (!spotifyEmbedHost) return;
  const src = `https://open.spotify.com/embed/${currentMedia.type}/${currentMedia.id}?utm_source=generator&theme=0`;
  spotifyEmbedHost.innerHTML = `
    <iframe
      id="spotifyFrame"
      style="border-radius:12px;display:block;"
      src="${src}"
      width="100%"
      height="352"
      frameborder="0"
      allowfullscreen=""
      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
      loading="eager">
    </iframe>
  `;
  if (spotifyExternalLink && currentMedia.url) {
    spotifyExternalLink.href = currentMedia.url;
  }
  if (musicStatusLabel) {
    musicStatusLabel.textContent = `Player aktif: ${currentMedia.label}`;
  }
  setMusicPlayingState(autoplayMode);
}

window.addEventListener("message", (event) => {
  if (typeof event.origin === "string" && event.origin.includes("spotify.com")) {
    const data = event.data;
    if (data && typeof data === "object") {
      if (data.type === "playback_update" && data.payload && typeof data.payload.isPaused === "boolean") {
        setMusicPlayingState(!data.payload.isPaused);
      } else if (data.event === "play" || data.action === "play") {
        setMusicPlayingState(true);
      } else if (data.event === "pause" || data.action === "pause") {
        setMusicPlayingState(false);
      }
    }
  }
});

if (spotifyEmbedHost) {
  spotifyEmbedHost.addEventListener("pointerdown", () => {
    setMusicPlayingState(true);
  });
}

playlistButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    playlistButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    currentMedia = {
      type: btn.getAttribute("data-type") || "track",
      id: btn.getAttribute("data-id") || "5286QisT2ggzHMPZQjBmQN",
      label: btn.getAttribute("data-label") || "Lagu Pilihan",
      url: btn.getAttribute("data-url") || "https://open.spotify.com"
    };

    mountSpotifyPlayer(true);
  });
});

if (retriggerMusicBtn) {
  retriggerMusicBtn.addEventListener("click", () => {
    mountSpotifyPlayer(true);
  });
}

syncVolumeButtonUI();

// 3. Deteksi File Screenshot di Folder img/
function resolveImgPath(fileName) {
  const trimmed = String(fileName || "").trim();
  if (!trimmed) return "";
  if (/^(https?:\/\/|img\/|\/)/i.test(trimmed)) {
    return trimmed;
  }
  return `img/${trimmed}`;
}

function findAvailableImage(candidates, callback) {
  const list = Array.isArray(candidates)
    ? candidates
    : String(candidates || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

  if (!list.length) {
    callback(null);
    return;
  }

  let idx = 0;
  function next() {
    if (idx >= list.length) {
      callback(null);
      return;
    }
    const rawUrl = resolveImgPath(list[idx++]);
    const encodedUrl = encodeURI(rawUrl);
    const img = new Image();
    img.onload = () => callback(encodedUrl);
    img.onerror = next;
    img.src = encodedUrl;
  }
  next();
}

document.querySelectorAll(".project-thumb-box[data-ss-files]").forEach((box) => {
  const files = box.getAttribute("data-ss-files");
  findAvailableImage(files, (foundUrl) => {
    if (!foundUrl) return;
    box.innerHTML = `<img src="${foundUrl}" alt="Preview Project" class="project-thumb-img" />`;
  });
});

// 4. Lenis Smooth Scroll + GSAP ScrollTrigger + Judul Muncul Per Kata (Berulang Tiap Scroll)
gsap.registerPlugin(ScrollTrigger);

const lenis = new Lenis({
  duration: 1.15,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
  touchMultiplier: 1.5
});

lenis.on("scroll", ScrollTrigger.update);

gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

document.querySelectorAll('#mainNav a[href^="#"], .mobile-glass-drawer a[href^="#"], .btn-primary-glow[href^="#"], .btn-dark-outline[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    const targetId = this.getAttribute("href");
    if (targetId && targetId.startsWith("#")) {
      e.preventDefault();
      setMobileDrawer(false);
      lenis.scrollTo(targetId, { offset: -20 });
    }
  });
});

function initWordReveal() {
  document.querySelectorAll(".reveal-words").forEach((heading) => {
    if (heading.dataset.wordAnimated === "1") return;
    heading.dataset.wordAnimated = "1";

    const cleanText = heading.textContent.trim().replace(/\s+/g, " ");
    if (!cleanText) return;

    const words = cleanText.split(" ");
    heading.innerHTML = words
      .map(
        (word, idx) =>
          `<span class="word-wrap" style="${
            idx < words.length - 1 ? "margin-right:0.24em;" : ""
          }"><span class="word-item">${word}</span></span>`
      )
      .join("");

    const wordItems = heading.querySelectorAll(".word-item");
    const isHeroTitle = heading.classList.contains("hero-title");

    gsap.fromTo(
      wordItems,
      { y: "105%", opacity: 0 },
      {
        y: "0%",
        opacity: 1,
        duration: 0.72,
        ease: "power3.out",
        stagger: 0.06,
        scrollTrigger: isHeroTitle
          ? undefined
          : {
              trigger: heading,
              start: "top 88%",
              toggleActions: "play none none reset"
            }
      }
    );
  });
}

initWordReveal();

// 5. Efek Scroll Masuk Satu-Satu (Bisa Diulang Tiap Scroll Naik-Turun)
function initStaggerScrollReveal() {
  const groups = [
    {
      container: "#about",
      items: "#about .about-reveal-item",
      y: 34,
      stagger: 0.14
    },
    {
      container: ".edu-exp-row",
      items: ".edu-exp-row .liquid-info-card",
      y: 34,
      stagger: 0.15
    },
    {
      container: "#portfolio",
      items: "#tab-projects .alfari-project-card, #tab-techstack .tech-tile-card, #tab-certificates .cert-preview-card",
      y: 36,
      stagger: 0.11
    },
    {
      container: "#music",
      items: "#music .music-glass-panel .col-lg-5 > *, #music .spotify-embed-box",
      y: 28,
      stagger: 0.1
    },
    {
      container: "#contact",
      items: "#contact .liquid-glass-card",
      y: 36,
      stagger: 0.16
    }
  ];

  groups.forEach(({ container, items, y, stagger }) => {
    const triggerEl = document.querySelector(container);
    const targets = gsap.utils.toArray(items).filter((el) => !el.dataset.staggerBound);
    if (!triggerEl || !targets.length) return;

    targets.forEach((el) => {
      el.dataset.staggerBound = "1";
      el.classList.add("stagger-item");
    });

    gsap.fromTo(
      targets,
      { y, opacity: 0, scale: 0.975 },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        duration: 0.74,
        stagger: { amount: stagger * Math.max(1, targets.length - 1), from: "start" },
        ease: "power3.out",
        scrollTrigger: {
          trigger: triggerEl,
          start: "top 84%",
          toggleActions: "play none none reset"
        }
      }
    );
  });

  ScrollTrigger.refresh();
}

// 6. Preloader "portofolio dhanzzq" (0% -> 100%)
const preloader = document.getElementById("preloader");
const loaderPercent = document.getElementById("loaderPercent");
const loaderBarFill = document.getElementById("loaderBarFill");
let currentProgress = 0;
let preloaderFinished = false;

function finishPreloader() {
  if (preloaderFinished) return;
  preloaderFinished = true;
  loaderPercent.textContent = "100";
  loaderBarFill.style.width = "100%";

  setTimeout(() => {
    preloader.classList.add("is-done");
    document.body.classList.remove("is-loading");
    mountSpotifyPlayer(false);
    initStaggerScrollReveal();
  }, 240);
}

const progressTimer = setInterval(() => {
  const step = currentProgress < 75 ? Math.floor(Math.random() * 9) + 4 : Math.floor(Math.random() * 5) + 2;
  currentProgress = Math.min(96, currentProgress + step);
  loaderPercent.textContent = String(currentProgress);
  loaderBarFill.style.width = `${currentProgress}%`;
}, 65);

window.addEventListener("load", () => {
  clearInterval(progressTimer);
  setTimeout(finishPreloader, 320);
});

setTimeout(() => {
  clearInterval(progressTimer);
  finishPreloader();
}, 2200);

// 7. Tab Filter Portfolio
const tabButtons = document.querySelectorAll(".portfolio-tab-btn");
const tabPanels = document.querySelectorAll(".tab-panel");
const portfolioMainView = document.getElementById("portfolioMainView");
const projectDetailPage = document.getElementById("projectDetailPage");

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    playClickSfx(1240, 0.055);
    projectDetailPage.classList.add("d-none");
    portfolioMainView.classList.remove("d-none");

    const targetTab = btn.getAttribute("data-tab");
    tabButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    tabPanels.forEach((panel) => {
      panel.classList.toggle("active", panel.id === `tab-${targetTab}`);
    });
    initWordReveal();
    setTimeout(initStaggerScrollReveal, 60);
  });
});

// 8. Halaman Detail Projek (Back Button) & Lightbox Sertifikat
const detailBreadcrumb = document.getElementById("detailBreadcrumb");
const detailPageTitle = document.getElementById("detailPageTitle");
const detailPageDesc = document.getElementById("detailPageDesc");
const detailPageBadges = document.getElementById("detailPageBadges");
const detailShowcaseFrame = document.getElementById("detailShowcaseFrame");
const projectBackBtn = document.getElementById("projectBackBtn");

document.querySelectorAll(".project-detail-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const title = btn.getAttribute("data-title") || "Project";
    const breadcrumb = btn.getAttribute("data-breadcrumb") || `Projects  >  ${title}`;
    const desc = btn.getAttribute("data-desc") || "";
    const ssFiles = btn.getAttribute("data-ss-files") || "";
    const stackList = (btn.getAttribute("data-stack") || "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    detailBreadcrumb.textContent = breadcrumb;
    detailPageTitle.textContent = title;
    detailPageTitle.dataset.wordAnimated = "";
    detailPageDesc.textContent = desc;

    detailShowcaseFrame.innerHTML = `
      <div class="project-placeholder-banner">
        <span class="project-mini-badge">${title}</span>
        <div class="project-mini-title">Screenshot Preview</div>
        <small class="text-secondary">Taruh file (${ssFiles}) di folder img/</small>
      </div>
    `;

    findAvailableImage(ssFiles, (foundUrl) => {
      if (foundUrl) {
        detailShowcaseFrame.innerHTML = `<img src="${foundUrl}" alt="${title}" />`;
      }
    });

    detailPageBadges.innerHTML = stackList
      .map((tech) => `<span class="project-tech-pill">${tech}</span>`)
      .join("");

    portfolioMainView.classList.add("d-none");
    projectDetailPage.classList.remove("d-none");
    initWordReveal();
    ScrollTrigger.refresh();
    lenis.scrollTo("#portfolio", { offset: -20 });
  });
});

projectBackBtn.addEventListener("click", () => {
  projectDetailPage.classList.add("d-none");
  portfolioMainView.classList.remove("d-none");
  ScrollTrigger.refresh();
});

// Lightbox Sertifikat
const certLightbox = document.getElementById("certLightbox");
const certLightboxImg = document.getElementById("certLightboxImg");
const certLightboxClose = document.getElementById("certLightboxClose");

document.querySelectorAll(".cert-preview-card").forEach((card) => {
  card.addEventListener("click", () => {
    const src = resolveImgPath(card.getAttribute("data-cert-src") || "ceritificate.jpeg");
    certLightboxImg.src = src;
    certLightbox.classList.add("is-open");
    certLightbox.setAttribute("aria-hidden", "false");
  });
});

function closeCertLightbox() {
  certLightbox.classList.remove("is-open");
  certLightbox.setAttribute("aria-hidden", "true");
}

certLightboxClose.addEventListener("click", (e) => {
  e.stopPropagation();
  closeCertLightbox();
});

certLightbox.addEventListener("click", (e) => {
  if (e.target === certLightbox) {
    closeCertLightbox();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && certLightbox.classList.contains("is-open")) {
    closeCertLightbox();
  }
});

// 9. Latar Belakang Hidup
const canvas = document.getElementById("spaceCanvas");
const ctx = canvas.getContext("2d");
let stars = [];
let shootingStars = [];
let pointerOffset = { x: 0, y: 0, targetX: 0, targetY: 0 };

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const count = Math.min(165, Math.floor((canvas.width * canvas.height) / 9500));
  stars = Array.from({ length: count }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 1.7 + 0.45,
    vx: (Math.random() - 0.5) * 0.28,
    vy: (Math.random() - 0.5) * 0.28,
    baseAlpha: Math.random() * 0.65 + 0.2,
    twinkleSpeed: Math.random() * 0.025 + 0.008,
    phase: Math.random() * Math.PI * 2,
    depth: Math.random() * 0.8 + 0.2
  }));
}

function spawnShootingStar() {
  if (shootingStars.length >= 2) return;
  shootingStars.push({
    x: Math.random() * canvas.width * 0.8 + canvas.width * 0.1,
    y: Math.random() * canvas.height * 0.35,
    vx: -(Math.random() * 5 + 6),
    vy: Math.random() * 3.2 + 2.8,
    life: 1,
    decay: Math.random() * 0.018 + 0.015
  });
}

setInterval(() => {
  if (Math.random() > 0.35) spawnShootingStar();
}, 3200);

window.addEventListener("pointermove", (e) => {
  pointerOffset.targetX = (e.clientX / window.innerWidth - 0.5) * 28;
  pointerOffset.targetY = (e.clientY / window.innerHeight - 0.5) * 28;
});

function drawStars() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  pointerOffset.x += (pointerOffset.targetX - pointerOffset.x) * 0.05;
  pointerOffset.y += (pointerOffset.targetY - pointerOffset.y) * 0.05;

  stars.forEach((s) => {
    s.x += s.vx;
    s.y += s.vy;
    s.phase += s.twinkleSpeed;

    if (s.x < -10) s.x = canvas.width + 10;
    if (s.x > canvas.width + 10) s.x = -10;
    if (s.y < -10) s.y = canvas.height + 10;
    if (s.y > canvas.height + 10) s.y = -10;

    const px = s.x + pointerOffset.x * s.depth;
    const py = s.y + pointerOffset.y * s.depth;
    const twinkle = 0.55 + 0.45 * Math.sin(s.phase);
    const alpha = Math.max(0.08, Math.min(0.95, s.baseAlpha * twinkle));

    ctx.beginPath();
    ctx.arc(px, py, s.r, 0, Math.PI * 2);
    ctx.fillStyle = s.r > 1.55
      ? `rgba(147, 197, 253, ${alpha})`
      : `rgba(226, 232, 240, ${alpha})`;
    ctx.fill();
  });

  for (let i = shootingStars.length - 1; i >= 0; i--) {
    const st = shootingStars[i];
    const tailX = st.x - st.vx * 6.5;
    const tailY = st.y - st.vy * 6.5;

    const grad = ctx.createLinearGradient(st.x, st.y, tailX, tailY);
    grad.addColorStop(0, `rgba(186, 230, 253, ${st.life * 0.9})`);
    grad.addColorStop(1, "rgba(59, 130, 246, 0)");

    ctx.beginPath();
    ctx.moveTo(st.x, st.y);
    ctx.lineTo(tailX, tailY);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    st.x += st.vx;
    st.y += st.vy;
    st.life -= st.decay;

    if (st.life <= 0) shootingStars.splice(i, 1);
  }

  requestAnimationFrame(drawStars);
}

resizeCanvas();
drawStars();
window.addEventListener("resize", resizeCanvas);

// 10. Typing Effect di Hero
const roles = ["Junior Network Engineer", "Web Developer", "XI TJKT 1 Student"];
let roleIndex = 0;
let charIndex = 0;
let isDeleting = false;
const typingEl = document.getElementById("typingText");

function typeLoop() {
  const current = roles[roleIndex];
  if (!isDeleting) {
    typingEl.textContent = current.substring(0, charIndex + 1);
    charIndex++;
    if (charIndex === current.length) {
      isDeleting = true;
      setTimeout(typeLoop, 1600);
      return;
    }
  } else {
    typingEl.textContent = current.substring(0, charIndex - 1);
    charIndex--;
    if (charIndex === 0) {
      isDeleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
    }
  }
  setTimeout(typeLoop, isDeleting ? 55 : 95);
}
typeLoop();

// 11. Lanyard ID Card: Tarik & Putar Pakai Mouse
const lanyard = document.getElementById("lanyardCard");
const idBadgeHolder = document.getElementById("idBadgeHolder");

let swingAngle = 0;
let swingVelocity = 0;
let flipDeg = 0;
let flipVelocity = 0;
let isDraggingCard = false;
let dragStartX = 0;
let dragLastX = 0;
let dragStartFlip = 0;

function updateCardPhysics() {
  if (isDraggingCard) {
    const dxFromStart = dragLastX - dragStartX;
    const targetSwing = Math.max(-36, Math.min(36, dxFromStart * 0.16));
    swingAngle += (targetSwing - swingAngle) * 0.28;
    swingVelocity = 0;
    flipVelocity *= 0.7;
  } else {
    const gentleWave = Math.sin(performance.now() * 0.0018) * 1.4;
    const springForce = -0.035 * (swingAngle - gentleWave);
    swingVelocity = (swingVelocity + springForce) * 0.92;
    swingAngle += swingVelocity;

    flipDeg += flipVelocity;
    flipVelocity *= 0.91;
  }

  lanyard.style.transform = `rotate(${swingAngle.toFixed(3)}deg)`;
  idBadgeHolder.style.transform = `rotateY(${flipDeg.toFixed(2)}deg)`;
  requestAnimationFrame(updateCardPhysics);
}

lanyard.addEventListener("pointerdown", (e) => {
  playClickSfx(980, 0.05);
  isDraggingCard = true;
  dragStartX = e.clientX;
  dragLastX = e.clientX;
  dragStartFlip = flipDeg;
  flipVelocity = 0;
  lanyard.setPointerCapture(e.pointerId);
});

lanyard.addEventListener("pointermove", (e) => {
  if (!isDraggingCard) return;
  const deltaStep = e.clientX - dragLastX;
  dragLastX = e.clientX;
  flipDeg = dragStartFlip + (e.clientX - dragStartX) * 0.85;
  flipVelocity = deltaStep * 0.65;
});

function releaseCardDrag() {
  if (!isDraggingCard) return;
  isDraggingCard = false;
  swingVelocity = -swingAngle * 0.08;
}

lanyard.addEventListener("pointerup", releaseCardDrag);
lanyard.addEventListener("pointercancel", releaseCardDrag);
updateCardPhysics();

// 12. Spider-Man Spotlight Sejajar Foto Saat Kursor Digerakkan
const spiderTiltBox = document.getElementById("spiderTiltBox");
const spiderOverlayImg = document.getElementById("spiderOverlayImg");

let targetMx = 50;
let targetMy = 45;
let currentMx = 50;
let currentMy = 45;
let targetRadius = 0;
let currentRadius = 0;
let targetOpacity = 0;
let currentOpacity = 0;

function animateSpiderReveal() {
  currentMx += (targetMx - currentMx) * 0.16;
  currentMy += (targetMy - currentMy) * 0.16;
  currentRadius += (targetRadius - currentRadius) * 0.15;
  currentOpacity += (targetOpacity - currentOpacity) * 0.15;

  if (spiderOverlayImg) {
    spiderOverlayImg.style.setProperty("--mx", `${currentMx.toFixed(2)}%`);
    spiderOverlayImg.style.setProperty("--my", `${currentMy.toFixed(2)}%`);
    spiderOverlayImg.style.setProperty("--r", `${currentRadius.toFixed(1)}px`);
    spiderOverlayImg.style.opacity = currentOpacity.toFixed(3);
  }

  requestAnimationFrame(animateSpiderReveal);
}

if (spiderTiltBox) {
  spiderTiltBox.addEventListener("pointerenter", (e) => {
    const rect = spiderTiltBox.getBoundingClientRect();
    targetMx = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    targetMy = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    targetRadius = Math.min(rect.width, rect.height) * 0.34;
    targetOpacity = 1;
  });

  spiderTiltBox.addEventListener("pointermove", (e) => {
    const rect = spiderTiltBox.getBoundingClientRect();
    const px = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const py = Math.max(0, Math.min(rect.height, e.clientY - rect.top));

    targetMx = (px / rect.width) * 100;
    targetMy = (py / rect.height) * 100;
    targetRadius = Math.min(rect.width, rect.height) * 0.34;
    targetOpacity = 1;
  });

  spiderTiltBox.addEventListener("pointerleave", () => {
    targetRadius = 0;
    targetOpacity = 0;
  });
}

animateSpiderReveal();

// 13. Active Link Navbar saat Scroll
const navLinks = document.querySelectorAll(".nav-desktop-links a");
const mobileNavLinks = document.querySelectorAll(".mobile-nav-link");
const sections = ["home", "about", "portfolio", "contact"].map((id) => document.getElementById(id));

window.addEventListener("scroll", () => {
  const scrollPos = window.scrollY + 180;
  sections.forEach((sec, idx) => {
    if (sec && scrollPos >= sec.offsetTop && scrollPos < sec.offsetTop + sec.offsetHeight) {
      navLinks.forEach((a) => a.classList.remove("active"));
      if (navLinks[idx]) navLinks[idx].classList.add("active");

      mobileNavLinks.forEach((a) => a.classList.remove("active"));
      if (mobileNavLinks[idx]) mobileNavLinks[idx].classList.add("active");
    }
  });
});

// 14. Form Hubungi & Komentar Pengunjung (Liquid Glass)
(function initContactAndComments() {
  const STORAGE_KEY = "dhanzzq_portfolio_comments_v1";
  const MAX_AVATAR_BYTES = 5 * 1024 * 1024; // 5 MB

  const defaultComments = [
    {
      name: "Fando Andrafi",
      text: "Tampilan iOS liquid glass-nya makin clean dan smooth banget bro!",
      time: "baru saja",
      avatar: ""
    },
    {
      name: "Kholidi Alam",
      text: "Topologi Cisco sama konfigurasi hotspot-nya mantap pol.",
      time: "15m lalu",
      avatar: ""
    },
    {
      name: "Ananda Rivaldo",
      text: "Izin mampir lihat portofolionya ya, keren!",
      time: "1j lalu",
      avatar: ""
    },
    {
      name: "Galang",
      text: "Rapi banget susunan projek dan tech stack-nya.",
      time: "3j lalu",
      avatar: ""
    }
  ];

  const contactForm = document.getElementById("contactForm");
  const contactFeedback = document.getElementById("contactFeedback");

  if (contactForm && contactFeedback) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameVal = document.getElementById("contactName")?.value.trim();
      const emailVal = document.getElementById("contactEmail")?.value.trim();
      const msgVal = document.getElementById("contactMessage")?.value.trim();

      if (!nameVal || !emailVal || !msgVal) return;

      contactFeedback.textContent = `Pesan dari ${nameVal} siap dikirim! Kamu juga bisa langsung DM ke Instagram @dhanzzq1.`;
      contactFeedback.classList.remove("d-none", "is-error");
      contactForm.reset();
    });
  }

  const commentForm = document.getElementById("commentForm");
  const commentsList = document.getElementById("commentsList");
  const commentCount = document.getElementById("commentCount");
  const commentAvatarFile = document.getElementById("commentAvatarFile");
  const commentAvatarPreview = document.getElementById("commentAvatarPreview");
  const commentFileLabel = document.getElementById("commentFileLabel");
  const commentFeedback = document.getElementById("commentFeedback");

  let pendingAvatarDataUrl = "";

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function loadComments() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch (_) {}
    return [...defaultComments];
  }

  function saveComments(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (_) {}
  }

  let commentsData = loadComments();

  function renderComments() {
    if (!commentsList) return;
    if (commentCount) {
      commentCount.textContent = String(commentsData.length);
    }
    commentsList.innerHTML = commentsData
      .map((item) => {
        const avatarHtml = item.avatar
          ? `<img src="${item.avatar}" alt="${escapeHtml(item.name)}" />`
          : `<i class="bi bi-person-fill"></i>`;
        return `
          <div class="comment-item-glass">
            <div class="d-flex align-items-start gap-2">
              <div class="comment-avatar-circle">${avatarHtml}</div>
              <div>
                <div class="comment-author-name">${escapeHtml(item.name)}</div>
                <div class="comment-body-text">${escapeHtml(item.text)}</div>
              </div>
            </div>
            <span class="comment-time-label">${escapeHtml(item.time || "baru saja")}</span>
          </div>
        `;
      })
      .join("");
  }

  if (commentAvatarFile) {
    commentAvatarFile.addEventListener("change", () => {
      const file = commentAvatarFile.files && commentAvatarFile.files[0];
      if (!file) {
        pendingAvatarDataUrl = "";
        if (commentFileLabel) commentFileLabel.textContent = "Pilih Foto Profil";
        if (commentAvatarPreview) commentAvatarPreview.classList.add("d-none");
        return;
      }

      if (file.size > MAX_AVATAR_BYTES) {
        commentAvatarFile.value = "";
        pendingAvatarDataUrl = "";
        if (commentFileLabel) commentFileLabel.textContent = "Pilih Foto Profil";
        if (commentAvatarPreview) commentAvatarPreview.classList.add("d-none");
        if (commentFeedback) {
          commentFeedback.textContent = "Ukuran file melebihi batas maksimal 5 MB.";
          commentFeedback.classList.remove("d-none");
          commentFeedback.classList.add("is-error");
        }
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        pendingAvatarDataUrl = typeof reader.result === "string" ? reader.result : "";
        if (commentFileLabel) commentFileLabel.textContent = file.name;
        if (commentAvatarPreview && pendingAvatarDataUrl) {
          commentAvatarPreview.src = pendingAvatarDataUrl;
          commentAvatarPreview.classList.remove("d-none");
        }
      };
      reader.readAsDataURL(file);
    });
  }

  if (commentForm) {
    commentForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const authorInput = document.getElementById("commentAuthor");
      const textInput = document.getElementById("commentText");
      const authorName = authorInput?.value.trim();
      const bodyText = textInput?.value.trim();

      if (!authorName || !bodyText) return;

      commentsData.unshift({
        name: authorName,
        text: bodyText,
        time: "baru saja",
        avatar: pendingAvatarDataUrl
      });
      saveComments(commentsData);
      renderComments();

      commentForm.reset();
      pendingAvatarDataUrl = "";
      if (commentFileLabel) commentFileLabel.textContent = "Pilih Foto Profil";
      if (commentAvatarPreview) commentAvatarPreview.classList.add("d-none");
      if (commentFeedback) {
        commentFeedback.textContent = "Komentar berhasil ditambahkan!";
        commentFeedback.classList.remove("d-none", "is-error");
      }
    });
  }

  renderComments();
})();

// 15. Panel Kalibrasi Foto Profil vs Spider-Man (Tekan tombol P di keyboard)
(function initFaceAligner() {
  const box = document.getElementById("spiderTiltBox");
  const baseImg = document.querySelector(".about-img-base");
  if (!box || !baseImg) return;

  let state = { bx: 16, by: -86, bs: 1.25 };

  const panel = document.createElement("div");
  panel.style.cssText = `
    position: fixed; bottom: 18px; right: 18px; z-index: 9999;
    background: rgba(10, 18, 34, 0.95); border: 1px solid #3b82f6;
    border-radius: 14px; padding: 14px 16px; width: 275px;
    color: #f8fafc; font-family: 'JetBrains Mono', monospace; font-size: 11px;
    box-shadow: 0 18px 40px rgba(0,0,0,0.7); display: none;
  `;
  panel.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
      <strong style="color:#60a5fa;">PAS-IN FOTO (X-RAY)</strong>
      <button id="closeAlignPanel" type="button" style="background:none;border:none;color:#94a3b8;cursor:pointer;font-size:14px;">✕</button>
    </div>
    <label style="display:block;margin-bottom:6px;">
      Kiri / Kanan: <span id="valBx">16</span>px
      <input id="rngBx" type="range" min="-80" max="80" step="1" value="16" style="width:100%;">
    </label>
    <label style="display:block;margin-bottom:6px;">
      Atas / Bawah: <span id="valBy">-86</span>px
      <input id="rngBy" type="range" min="-120" max="100" step="1" value="-86" style="width:100%;">
    </label>
    <label style="display:block;margin-bottom:10px;">
      Zoom Foto: <span id="valBs">1.25</span>x
      <input id="rngBs" type="range" min="0.80" max="1.60" step="0.01" value="1.25" style="width:100%;">
    </label>
    <button id="copyAlignCss" type="button" style="width:100%;padding:7px;border-radius:8px;border:none;background:#2563eb;color:#fff;font-weight:700;cursor:pointer;">
      Copy CSS yang Sudah Pas
    </button>
  `;
  document.body.appendChild(panel);

  const rngBx = panel.querySelector("#rngBx");
  const rngBy = panel.querySelector("#rngBy");
  const rngBs = panel.querySelector("#rngBs");
  const valBx = panel.querySelector("#valBx");
  const valBy = panel.querySelector("#valBy");
  const valBs = panel.querySelector("#valBs");

  function applyTransform() {
    baseImg.style.setProperty("--bx", `${state.bx}px`);
    baseImg.style.setProperty("--by", `${state.by}px`);
    baseImg.style.setProperty("--bs", `${state.bs}`);
    valBx.textContent = state.bx;
    valBy.textContent = state.by;
    valBs.textContent = Number(state.bs).toFixed(2);
  }

  function togglePanel(forceOpen) {
    const show = typeof forceOpen === "boolean" ? forceOpen : panel.style.display === "none";
    panel.style.display = show ? "block" : "none";
    box.classList.toggle("xray-mode", show);
  }

  rngBx.addEventListener("input", () => { state.bx = Number(rngBx.value); applyTransform(); });
  rngBy.addEventListener("input", () => { state.by = Number(rngBy.value); applyTransform(); });
  rngBs.addEventListener("input", () => { state.bs = Number(rngBs.value); applyTransform(); });

  panel.querySelector("#closeAlignPanel").addEventListener("click", () => togglePanel(false));

  panel.querySelector("#copyAlignCss").addEventListener("click", () => {
    const cssText = `.about-img-base {\n  --bx: ${state.bx}px;\n  --by: ${state.by}px;\n  --bs: ${Number(state.bs).toFixed(2)};\n}`;
    navigator.clipboard?.writeText(cssText);
    const btn = panel.querySelector("#copyAlignCss");
    btn.textContent = "Tersalin! Tempel ke style.css";
    setTimeout(() => { btn.textContent = "Copy CSS yang Sudah Pas"; }, 2000);
  });

  window.addEventListener("keydown", (e) => {
    if (e.key.toLowerCase() === "p" && !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) {
      togglePanel();
    }
  });

  if (new URLSearchParams(window.location.search).get("atur") === "1") {
    togglePanel(true);
  }
})();