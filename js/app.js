/* ============================================================
   ARSTOK — app.js : helpers + hash router + navigation
   ============================================================ */
"use strict";

/* ---------- tiny DOM helpers ---------- */
const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

/* escape user text before inserting into HTML (XSS-safe) */
function esc(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/* 1234 -> 1.2K , 1200000 -> 1.2M */
function fmt(n) {
  n = Number(n) || 0;
  if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, "") + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, "") + "K";
  return String(n);
}

/* "3 min ago" style relative time */
function timeAgo(ts) {
  const s = Math.max(1, Math.floor((Date.now() - Number(ts || Date.now())) / 1000));
  const steps = [[31536000, "y"], [2592000, "mo"], [604800, "w"], [86400, "d"], [3600, "h"], [60, "m"]];
  for (const [sec, label] of steps) {
    if (s >= sec) return Math.floor(s / sec) + label + " ago";
  }
  return s + "s ago";
}

/* toast notification (success / error / info) */
let toastTimer = null;
function toast(msg, type = "info") {
  let box = $("#toast");
  if (!box) {
    box = document.createElement("div");
    box.id = "toast";
    box.setAttribute("role", "status");
    box.setAttribute("aria-live", "polite");
    document.body.appendChild(box);
  }
  box.textContent = msg;
  box.className = "toast toast-" + type + " show";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove("show"), 2600);
}

/* avatar <img> or fallback initial circle */
function avatarHTML(user, size = 40) {
  if (!user) user = { name: "A", avatar: "" };
  const initial = esc((user.name || user.username || "A").charAt(0).toUpperCase());
  if (user.avatar) {
    return '<img class="avatar" src="' + esc(user.avatar) + '" alt="' +
      esc(user.name || user.username || "User") + ' avatar" width="' + size + '" height="' + size + '" loading="lazy">';
  }
  return '<span class="avatar avatar-fallback" style="width:' + size + 'px;height:' + size + 'px" aria-hidden="true">' + initial + '</span>';
}

/* small element factory: mk("button", {class:"btn", "aria-label":"x"}, "text") */
function mk(tag, attrs = {}, text = "") {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") el.className = v;
    else el.setAttribute(k, v);
  }
  if (text) el.textContent = text;
  return el;
}

/* ---------- hash router ---------- */
const ROUTES = ["feed", "discover", "upload", "inbox", "profile", "auth"];

function currentRoute() {
  const raw = (location.hash || "#/feed").replace(/^#\/?/, "");
  const name = raw.split("?")[0].split("/")[0].toLowerCase();
  return ROUTES.includes(name) ? name : "feed";
}

/* #/profile?u=arslan -> { u: "arslan" } */
function routeQuery() {
  const raw = (location.hash || "").split("?")[1] || "";
  const q = {};
  raw.split("&").forEach(pair => {
    if (!pair) return;
    const [k, v] = pair.split("=");
    if (k) q[decodeURIComponent(k)] = decodeURIComponent(v || "");
  });
  return q;
}

function navigate(route, params = {}) {
  const qs = Object.entries(params)
    .map(([k, v]) => encodeURIComponent(k) + "=" + encodeURIComponent(v))
    .join("&");
  const target = "#/" + route + (qs ? "?" + qs : "");
  if (location.hash === target) render();   // same route -> force re-render
  else location.hash = target;              // hashchange fires render()
}

/* ---------- bottom nav (mobile) + sidebar (desktop) ---------- */
function renderNav() {
  const nav = $("#mainNav");
  if (!nav) return;
  const route = currentRoute();
  const me = window.data ? data.me() : null;
  const items = [
    { id: "feed",     label: "Home",   icon: "home" },
    { id: "discover", label: "Discover", icon: "compass" },
    { id: "upload",   label: "Upload", icon: "plus", special: true },
    { id: "inbox",    label: "Inbox",  icon: "bell" },
    { id: "profile",  label: "Profile", icon: "user" }
  ];

  nav.innerHTML = "";
  items.forEach(it => {
    const isActive = route === it.id || (route === "auth" && it.id === "profile");
    const btn = mk("button", {
      class: "nav-item" + (isActive ? " active" : "") + (it.special ? " up-circle" : ""),
      "aria-label": it.label,
      "aria-current": isActive ? "page" : "false"
    });
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      ICONS[it.icon] + "</svg>" +
      '<span class="nav-label">' + it.label + "</span>";
    btn.addEventListener("click", () => {
      if (it.id === "profile" && !me) { navigate("auth"); return; }
      navigate(it.id);
    });
    nav.appendChild(btn);
  });

  /* desktop sidebar profile shortcut shows logged-in user */
  const sideUser = $("#sideUser");
  if (sideUser) {
    sideUser.innerHTML = me
      ? avatarHTML(me, 34) + '<span class="side-username">' + esc("@" + (me.username || "you")) + "</span>"
      : '<button class="btn btn-ghost btn-sm" data-goto-auth>Log in</button>';
    const go = sideUser.querySelector("[data-goto-auth]");
    if (go) go.addEventListener("click", () => navigate("auth"));
  }
}

/* inline SVG paths (lucide-style, stroke based) */
const ICONS = {
  home:    '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  plus:    '<path d="M12 5v14M5 12h14"/>',
  bell:    '<path d="M6 9a6 6 0 1 1 12 0c0 5 2 6 2 6H4s2-1 2-6"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  user:    '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 5-5.5 8-5.5s6.5 1.5 8 5.5"/>'
};

/* ---------- page router / renderer ---------- */
function render() {
  const app = $("#app");
  if (!app) return;
  const route = currentRoute();
  const q = routeQuery();
  document.body.dataset.route = route;

  /* only the active page is mounted -> no stacked/hidden pages */
  let html = "";
  switch (route) {
    case "discover": html = window.renderDiscoverPage ? renderDiscoverPage(q) : ""; break;
    case "upload":   html = window.renderUploadPage   ? renderUploadPage(q)   : ""; break;
    case "profile":  html = window.renderProfilePage  ? renderProfilePage(q)  : ""; break;
    case "inbox":    html = window.inboxHTML          ? inboxHTML()           : ""; break;
    case "auth":     html = window.renderAuthPage     ? renderAuthPage(q)     : ""; break;
    case "feed":
    default:         html = window.renderFeedPage     ? renderFeedPage(q)     : ""; break;
  }
  app.innerHTML = html;

  renderNav();

  /* let each page module wire its own events after mount */
  if (route === "feed"     && window.wireFeedInteractions)  wireFeedInteractions();
  if (route === "discover" && window.wireDiscoverPage)      wireDiscoverPage();
  if (route === "upload"   && window.wireUploadPage)        wireUploadPage();
  if (route === "profile"  && window.wireProfilePage)       wireProfilePage();
  if (route === "auth"     && window.wireAuthPage)          wireAuthPage();

  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  initReveal();
}

/* scroll-reveal for tiles/cards (respects reduced motion via CSS) */
let revealObserver = null;
function initReveal() {
  if (revealObserver) revealObserver.disconnect();
  const els = $$(".tile, .post, .auth-card, .profile-head");
  if (!("IntersectionObserver" in window) || els.length === 0) {
    els.forEach(el => el.classList.add("revealed"));
    return;
  }
  revealObserver = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add("revealed");
        revealObserver.unobserve(en.target);
      }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
  els.forEach(el => revealObserver.observe(el));
}

/* ---------- boot ---------- */
document.addEventListener("DOMContentLoaded", () => {
  /* seed demo data once (data.js exposes seed()) */
  if (window.data && typeof data.seed === "function") data.seed();

  /* default route */
  if (!location.hash) location.hash = "#/feed";

  render();

  /* re-render on hash change (single source of truth for page switching) */
  window.addEventListener("hashchange", render);

  /* keyboard: Escape closes any open modal */
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && window.closeModal) closeModal();
  });
});