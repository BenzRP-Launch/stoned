/* =========================================================
   STONED family — site logic
   Всё, что нужно менять для реальных данных — в объекте CONFIG ниже.
   ========================================================= */

const CONFIG = {
  familyName: "STONED",
  since: 2021,
  totalMembers: 120,

  members: [
    { nick: "chupa", roleKey: "owner", role: "Овнер", hours: 11290, since: 2021, note: "chupapochka. · twitch.tv/chupa_qq" },
    { nick: "OWNER", roleKey: "dep", role: "Деп-лидер", hours: 5210, since: 2022, note: ".podsolyami. · tier 1" },
    { nick: "NIKITA", roleKey: "dep", role: "Деп-лидер", hours: 8743, since: 2022, note: "valerapylesos" },
    { nick: "MIN1X", roleKey: "high", role: "Хай-состав", hours: 4142, since: 2025, note: "min1x_ · twitch.tv/min1xw" },
    { nick: "sayko", roleKey: "high", role: "Хай-состав", hours: 3411, since: 2025, note: "korolevskiy_xvil" },
    { nick: "sever", roleKey: "main", role: "Мейн", hours: 4956, since: 2023, note: "masonnewb" },
    { nick: "nate", roleKey: "main", role: "Мейн", hours: 8921, since: 2023, note: "krayzel337 · twitch.tv/krayze_v_ghetto" },
    { nick: "holo", roleKey: "main", role: "Мейн", hours: 2872, since: 2024, note: "holoholo134" },
    { nick: "chris", roleKey: "main", role: "Мейн", hours: 1921, since: 2024, note: "lxst4" },
    { nick: "logan", roleKey: "recruit", role: "Рекрут", hours: 5798, since: 2026, note: "disbalanc · испытательный срок" },
  ],
};


const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

/* управление фоновыми эффектами (см. setupFxToggle) */
const fx = { particles: null, cursor: null, emblem: null };

const formatHours = (n) => `${Number(n).toLocaleString("ru-RU")} ч`;
const escapeHtml = (str) =>
  String(str).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[ch]));

/* ---------------- roster ---------------- */

const TWITCH_RE = /^(?:https?:\/\/)?(?:www\.)?(twitch\.tv\/[A-Za-z0-9_]+)\/?$/i;

/* делает ссылки на twitch.tv кликабельными прямо в заметке участника */
function formatNote(note) {
  return String(note || "")
    .split(/\s*·\s*/)
    .map((part) => {
      const match = part.match(TWITCH_RE);
      if (!match) return escapeHtml(part);
      const label = match[1];
      return `<a class="member-link" href="https://www.${label}" target="_blank" rel="noopener">${escapeHtml(label)}</a>`;
    })
    .join(" · ");
}

function memberCard(member, isLeader) {
  const initial = escapeHtml((member.nick || "?").trim().charAt(0).toUpperCase());
  return `
    <article class="member-card ${isLeader ? "leader" : ""} reveal" data-role-key="${escapeHtml(member.roleKey)}">
      <div class="member-avatar">${initial}</div>
      <div class="member-body">
        <span class="role-chip">${escapeHtml(member.role)}</span>
        <h3 class="member-name">${escapeHtml(member.nick)}</h3>
        <p class="member-note">${formatNote(member.note)}</p>
        <div class="member-meta">
          <span class="member-hours">${formatHours(member.hours)}</span>
          <span class="member-since">в фаме с ${escapeHtml(member.since)}</span>
        </div>
      </div>
    </article>`;
}

function renderRoster() {
  const leadership = CONFIG.members.filter((m) => m.roleKey === "owner" || m.roleKey === "dep");
  const team = CONFIG.members.filter((m) => m.roleKey !== "owner" && m.roleKey !== "dep");

  $("#leadership").innerHTML = leadership.map((m) => memberCard(m, true)).join("");
  $("#team-grid").innerHTML = team.map((m) => memberCard(m, false)).join("");

  $("#team-counter").textContent = `${team.length} ${plural(team.length, ["человек", "человека", "человек"])}`;

  const owner = CONFIG.members.find((m) => m.roleKey === "owner");
  if (owner) $("#stat-owner-hours").textContent = formatHours(owner.hours);

  const statMembers = $("#stat-members");
  if (statMembers) statMembers.textContent = String(CONFIG.totalMembers ?? CONFIG.members.length);
}

function plural(n, forms) {
  const abs = Math.abs(n) % 100;
  const last = abs % 10;
  if (abs > 10 && abs < 20) return forms[2];
  if (last > 1 && last < 5) return forms[1];
  if (last === 1) return forms[0];
  return forms[2];
}

/* ---------------- reveal on scroll ---------------- */

let revealObserver = null;

function setupReveal() {
  if (!("IntersectionObserver" in window)) {
    $$(".reveal").forEach((el) => el.classList.add("in"));
    return;
  }

  if (!revealObserver) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
  }

  $$(".reveal:not(.in)").forEach((el) => revealObserver.observe(el));
}

/* ---------------- mobile nav ---------------- */

function setupNav() {
  const header = $(".site-header");
  const burger = $("#burger");
  if (!header || !burger) return;

  const closeNav = () => {
    header.classList.remove("nav-open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Открыть меню");
  };

  burger.addEventListener("click", () => {
    const open = header.classList.toggle("nav-open");
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
  });

  $$(".site-nav a").forEach((link) => link.addEventListener("click", closeNav));
  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) closeNav();
  });
}

/* ---------------- boot ---------------- */

/* ---------------- emblem tilt ---------------- */

function setupEmblemTilt() {
  const emblem = $(".emblem");
  if (!emblem) return;
  if (!window.matchMedia("(pointer: fine)").matches) return;

  let targetX = 0;
  let targetY = 0;
  let x = 0;
  let y = 0;
  let frame = null;
  let rect = null;
  let enabled = !document.documentElement.classList.contains("fx-off");

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const render = () => {
    x += (targetX - x) * 0.08;
    y += (targetY - y) * 0.08;

    const rotX = (-y * 14).toFixed(2);
    const rotY = (x * 16).toFixed(2);
    const shiftX = (x * 9).toFixed(2);
    const shiftY = (y * 9).toFixed(2);

    emblem.style.transform =
      `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translate3d(${shiftX}px, ${shiftY}px, 0)`;

    const settled = Math.abs(targetX - x) < 0.001 && Math.abs(targetY - y) < 0.001;
    frame = settled ? null : requestAnimationFrame(render);
  };

  const start = () => {
    if (!frame) frame = requestAnimationFrame(render);
  };

  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType === "touch" || !enabled) return;
      rect = emblem.getBoundingClientRect();
      const halfW = rect.width / 2 || 1;
      const halfH = rect.height / 2 || 1;
      targetX = clamp((event.clientX - (rect.left + halfW)) / halfW, -1, 1);
      targetY = clamp((event.clientY - (rect.top + halfH)) / halfH, -1, 1);
      start();
    },
    { passive: true }
  );

  const reset = () => {
    targetX = 0;
    targetY = 0;
    start();
  };

  document.documentElement.addEventListener("mouseleave", reset);
  window.addEventListener("blur", reset);

  return {
    setEnabled(on) {
      enabled = on;
      if (!on) {
        if (frame) {
          cancelAnimationFrame(frame);
          frame = null;
        }
        emblem.style.transform = "";
      } else {
        reset();
      }
    },
  };
}

/* ---------------- background particles ---------------- */

function setupParticles() {
  const canvas = $("#bg-particles");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const TAU = Math.PI * 2;
  const pointer = { x: -9999, y: -9999, active: false };
  const repelRadius = 210;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let particles = [];
  let frame = null;
  let time = 0;
  let enabled = !document.documentElement.classList.contains("fx-off");

  const rand = (min, max) => min + Math.random() * (max - min);

  function createParticles() {
    const count = Math.round(Math.min(120, Math.max(48, (width * height) / 15000)));
    particles = Array.from({ length: count }, () => {
      const roll = Math.random();
      const radius =
        roll < 0.45 ? rand(0.9, 1.7) : roll < 0.82 ? rand(1.8, 3.1) : rand(3.3, 5);
      const baseX = rand(0, width);
      const baseY = rand(0, height);
      return {
        baseX,
        baseY,
        x: baseX,
        y: baseY,
        vx: 0,
        vy: 0,
        radius,
        alpha: rand(0.18, 0.55) * (radius < 1.7 ? 0.8 : 1),
        drift: rand(0.15, 0.5),
        phase: rand(0, TAU),
      };
    });
  }

  function drawDot(p) {
    if (p.radius > 2.4) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius * 2.6, 0, TAU);
      ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha * 0.12})`;
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, TAU);
    ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha})`;
    ctx.fill();
  }

  function drawStatic() {
    ctx.clearRect(0, 0, width, height);
    for (const p of particles) {
      p.x = p.baseX;
      p.y = p.baseY;
      p.vx = 0;
      p.vy = 0;
      drawDot(p);
    }
  }

  function tick() {
    time += 0.016;
    ctx.clearRect(0, 0, width, height);

    for (const p of particles) {
      const targetX = p.baseX + Math.sin(time * p.drift + p.phase) * 16;
      const targetY = p.baseY + Math.cos(time * p.drift * 0.85 + p.phase * 1.6) * 12;

      if (pointer.active) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist < repelRadius && dist > 0.001) {
          const force = 1 - dist / repelRadius;
          const push = force * 11;
          p.vx += (dx / dist) * push;
          p.vy += (dy / dist) * push;
        }
      }

      p.vx += (targetX - p.x) * 0.014;
      p.vy += (targetY - p.y) * 0.014;
      p.vx *= 0.9;
      p.vy *= 0.9;
      p.x += p.vx;
      p.y += p.vy;

      drawDot(p);
    }

    frame = requestAnimationFrame(tick);
  }

  function start() {
    if (!enabled || frame) return;
    frame = requestAnimationFrame(tick);
  }

  function stop() {
    if (frame) {
      cancelAnimationFrame(frame);
      frame = null;
    }
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    createParticles();
    if (!enabled) drawStatic();
  }

  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType === "touch") return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
    },
    { passive: true }
  );

  document.documentElement.addEventListener("mouseleave", () => {
    pointer.active = false;
  });

  window.addEventListener("blur", () => {
    pointer.active = false;
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else start();
  });

  window.addEventListener("resize", resize, { passive: true });
  resize();
  if (enabled) start();
  else drawStatic();

  return {
    setEnabled(on) {
      enabled = on;
      if (on) {
        start();
      } else {
        stop();
        drawStatic();
      }
    },
  };
}

/* ---------------- cursor glow ---------------- */

function setupCursorGlow() {
  const glow = $("#cursor-glow");
  const bg = $(".bg-glow");
  if (!glow || !bg) return;
  if (!window.matchMedia("(pointer: fine)").matches) return;

  const body = document.body;
  let targetX = 0;
  let targetY = 0;
  let x = 0;
  let y = 0;
  let shiftX = 0;
  let shiftY = 0;
  let placed = false;
  let frame = null;
  let enabled = !document.documentElement.classList.contains("fx-off");
  let pointerActive = false;

  const render = () => {
    x += (targetX - x) * 0.16;
    y += (targetY - y) * 0.16;

    const wantShiftX = (targetX / window.innerWidth - 0.5) * -26;
    const wantShiftY = (targetY / window.innerHeight - 0.5) * -20;
    shiftX += (wantShiftX - shiftX) * 0.07;
    shiftY += (wantShiftY - shiftY) * 0.07;

    glow.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    bg.style.transform = `translate3d(${shiftX}px, ${shiftY}px, 0) scale(1.06)`;

    const moving =
      Math.abs(targetX - x) > 0.2 ||
      Math.abs(targetY - y) > 0.2 ||
      Math.abs(wantShiftX - shiftX) > 0.05 ||
      Math.abs(wantShiftY - shiftY) > 0.05;

    frame = moving ? requestAnimationFrame(render) : null;
  };

  const start = () => {
    if (!frame) frame = requestAnimationFrame(render);
  };

  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType === "touch") return;
      targetX = event.clientX;
      targetY = event.clientY;
      if (!placed) {
        x = targetX;
        y = targetY;
        placed = true;
      }
      pointerActive = true;
      if (!enabled) return;
      body.classList.add("has-pointer");
      start();
    },
    { passive: true }
  );

  const hide = () => {
    pointerActive = false;
    body.classList.remove("has-pointer");
  };
  document.documentElement.addEventListener("mouseleave", hide);
  window.addEventListener("blur", hide);

  return {
    setEnabled(on) {
      enabled = on;
      if (!on) {
        if (frame) {
          cancelAnimationFrame(frame);
          frame = null;
        }
        body.classList.remove("has-pointer");
      } else if (pointerActive) {
        body.classList.add("has-pointer");
        start();
      }
    },
  };
}

/* ---------------- fx toggle ---------------- */

function setupFxToggle() {
  const toggle = $("#fx-toggle");
  if (!toggle) return;

  const root = document.documentElement;
  const label = $(".fx-toggle-text", toggle);
  let enabled = !root.classList.contains("fx-off");

  const apply = (on) => {
    enabled = on;
    root.classList.toggle("fx-off", !on);
    toggle.setAttribute("aria-checked", String(on));
    if (label) label.textContent = on ? "Анимация вкл" : "Анимация выкл";

    if (fx.particles) fx.particles.setEnabled(on);
    if (fx.cursor) fx.cursor.setEnabled(on);
    if (fx.emblem) fx.emblem.setEnabled(on);

    try {
      localStorage.setItem("stoned_fx", on ? "on" : "off");
    } catch {
      /* приватный режим — просто не запоминаем */
    }
  };

  toggle.addEventListener("click", () => apply(!enabled));
  apply(enabled);
}

document.addEventListener("DOMContentLoaded", () => {
  renderRoster();
  setupReveal();
  setupNav();
  fx.emblem = setupEmblemTilt() || null;
  fx.particles = setupParticles() || null;
  fx.cursor = setupCursorGlow() || null;
  setupFxToggle();

  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());
});
