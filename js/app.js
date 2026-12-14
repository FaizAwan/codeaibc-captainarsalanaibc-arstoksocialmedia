/* ============ ARSTOK app shell: router, nav, toast, helpers ============ */
"use strict";

/* ---------- helpers ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function fmt(n) {
  if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, "") + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, "") + "K";
  return String(n);
}
function timeAgo(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return Math.floor(s / 60) + "m ago";
  if (s < 86400) return Math.floor(s / 3600) + "h ago";
  return Math.floor(s / 86400) + "d ago";
}
function toast(msg, type = "") {
  const el = document.createElement("div");
  el.className = "toast " + type;
  el.textContent = msg;
  $("#toastWrap").appendChild(el);
  setTimeout(() => el.remove(), 3200);
}
function avatarHTML(user, cls = "avatar") {
  const src = user ? user.avatar : "https://picsum.photos/seed/guest/100/100";
  return '<img class="' + cls + '" src="' + esc(src) + '" alt="' + esc(user ? user.username + " avatar" : "guest avatar") + '" width="36" height="36" loading="lazy">';
}
/* icon set (inline SVG, stroke style) */
const ICON = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  inbox: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H8l-4 4z"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 5-5.5 8-5.5s6.5 1.5 8 5.5"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 21s-7.5-4.7-10-9.3C.5 8 2.5 4.5 6 4.5c2.2 0 3.8 1.2 6 3.6 2.2-2.4 3.8-3.6 6-3.6 3.5 0 5.5 3.5 4 7.2C19.5 16.3 12 21 12 21z"/></svg>',
  comment: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7"/><path d="M12 15V3m0 0-4 4m4-4 4 4"/></svg>',
  volume: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>',
  mute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 5 5m0-5-5 5"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="3"/></svg>',
  logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/></svg>'
};

/* ---------- router ---------- */
const routes = {
  "": renderFeedPage,
  "discover": renderDiscoverPage,
  "upload": renderUploadPage,
  "profile": renderProfilePage,
  "login": renderAuthPage,
  "signup": renderAuthPage
};
function currentRoute() {
  const h = location.hash.replace(/^#\/?/, "");
  return h.split("?")[0] || "";
}
function routeQuery() {
  const q = location.hash.split("?")[1] || "";
  return Object.fromEntries(new URLSearchParams(q));
}
function navigate(hash) { location.hash = hash; }

function renderNav() {
  const me = ARSTOK.me();
  const items = [
    { hash: "#/", icon: ICON.home, label: "Home", route: "" },
    { hash: "#/discover", icon: ICON.search, label: "Discover", route: "discover" },
    { hash: "#/upload", icon: ICON.plus, label: "Upload", route: "upload", upload: true },
    { hash: "#/discover?tab=inbox", icon: ICON.inbox, label: "Inbox", route: "__none" },
    { hash: me ? "#/profile" : "#/login", icon: ICON.user, label: me ? "Profile" : "Login", route: me ? "profile" : "login" }
  ];
  const route = currentRoute();
  const mk = (it, extra = "") =>
    '<a class="nav-item ' + (it.route === route ? "active" : "") + " " + extra + '" href="' + it.hash + '" ' +
    (it.label === "Upload" ? 'aria-label="Upload content"' : "") + ">" +
    (it.upload ? '<span class="up-circle">' + ICON.plus + "</span>" : it.icon) +
    "<span>" + it.label + "</span></a>";
  $("#sideNav").innerHTML = items.map(it => mk(it)).join("");
  $("#bottomNav").innerHTML = items.map(it => mk(it, it.upload ? "nav-upload" : "")).join("");
  $("#sideFoot").innerHTML = me
    ? '<a href="#/profile" style="display:flex;gap:10px;align-items:center">' + avatarHTML(me) +
      '<span><b style="display:block;font-size:.85rem">@' + esc(me.username) + "</b><small>View profile</small></span></a>" +
      '<button class="btn btn-ghost btn-sm" id="logoutBtn">' + ICON.logout + " Log out</button>"
    : '<a class="btn btn-ghost btn-sm btn-block" href="#/login">Log in</a><small>Join ARSTOK to like, comment and upload.</small>';
  const lo = $("#logoutBtn");
  if (lo) lo.onclick = () => { localStorage.removeItem(ARSTOK.LS.session); toast("Logged out"); renderNav(); navigate("#/"); };
}

function render() {
  const route = currentRoute();
  const fn = routes[route] || renderFeedPage;
  renderNav();
  const app = $("#app");
  app.innerHTML = "";
  window.scrollTo(0, 0);
  fn(app, routeQuery());
}
window.addEventListener("hashchange", render);

/* search in topbar */
$("#topbarSearch").addEventListener("submit", e => {
  e.preventDefault();
  const q = $("#topSearchInput").value.trim();
  navigate("#/discover" + (q ? "?q=" + encodeURIComponent(q) : ""));
});

/* scroll reveal helper */
function initReveal(root) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { threshold: 0.08 });
  $$(".reveal", root).forEach(el => io.observe(el));
}