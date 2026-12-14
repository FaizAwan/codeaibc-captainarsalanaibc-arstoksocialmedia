/* ============ ARSTOK discover: search, hashtags, trending ============ */
"use strict";

function renderDiscoverPage(app, query) {
  const posts = ARSTOK.posts();
  const tags = {};
  posts.forEach(p => p.tags.forEach(t => { tags[t] = (tags[t] || 0) + 1; }));
  const topTags = Object.entries(tags).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const q = (query.q || "").toLowerCase();
  const tag = query.tag || "";
  const tab = query.tab || "";
  let list = posts;

  if (tab === "inbox") {
    app.innerHTML = inboxHTML();
    return;
  }
  if (tag) list = posts.filter(p => p.tags.includes(tag));
  else if (q) {
    list = posts.filter(p =>
      p.caption.toLowerCase().includes(q) ||
      p.tags.some(t => t.includes(q)) ||
      (ARSTOK.userById(p.userId)?.username || "").includes(q)
    );
  } else {
    list = [...posts].sort((a, b) => b.views - a.views); /* trending by views */
  }

  app.innerHTML =
    '<div class="page">' +
    '<h1 class="page-title">' + (tag ? "#" + esc(tag) : q ? 'Results for "' + esc(q) + '"' : "Discover") + "</h1>" +
    '<p class="page-sub">' + (tag || q ? list.length + " result" + (list.length === 1 ? "" : "s") : "Trending short videos and images on ARSTOK right now.") + "</p>" +
    '<form id="discSearch" role="search" class="field"><label class="sr-only" for="discInput">Search</label>' +
    '<input id="discInput" type="search" placeholder="Search users, captions, hashtags…" value="' + esc(query.q || "") + '"></form>' +
    '<div class="chip-row" aria-label="Trending hashtags">' +
      '<a class="chip ' + (!tag && !q ? "active" : "") + '" href="#/discover">Trending</a>' +
      topTags.map(([t, n]) => '<a class="chip ' + (tag === t ? "active" : "") + '" href="#/discover?tag=' + t + '">#' + esc(t) + " · " + n + "</a>").join("") +
    "</div>" +
    (list.length === 0
      ? '<div class="empty"><h2>Nothing found</h2><p>Try a different search or hashtag.</p></div>'
      : '<div class="grid-posts">' + list.map(tileHTML).join("") + "</div>") +
    "</div>";

  $("#discSearch").addEventListener("submit", e => {
    e.preventDefault();
    const v = $("#discInput").value.trim();
    navigate("#/discover" + (v ? "?q=" + encodeURIComponent(v) : ""));
  });
  initReveal(app);
}

function tileHTML(p) {
  const user = ARSTOK.userById(p.userId) || { username: "unknown" };
  const isVid = p.type === "video";
  return (
    '<a class="tile reveal" href="#/" data-open-post="' + esc(p.id) + '" aria-label="Open post by @' + esc(user.username) + ": " + esc(p.caption.slice(0, 60)) + '">' +
    (isVid
      ? '<video src="' + esc(p.src) + '" preload="metadata" muted aria-hidden="true"></video>'
      : '<img src="' + esc(p.src) + '" alt="' + esc(p.caption.slice(0, 80)) + '" loading="lazy" width="540" height="960">') +
    '<span class="tile-views">' + ICON.eye + " " + fmt(p.views) + "</span>" +
    '<span class="tile-label">@' + esc(user.username) + "</span></a>"
  );
}

/* clicking a tile opens that post inside the feed (scroll target) */
document.addEventListener("click", e => {
  const tile = e.target.closest("[data-open-post]");
  if (!tile) return;
  e.preventDefault();
  sessionStorage.setItem("arstok_focus_post", tile.dataset.openPost);
  navigate("#/");
});

function inboxHTML() {
  const me = ARSTOK.me();
  const notes = me ? [
    { t: "Welcome to ARSTOK!", d: "Your account is ready. Start exploring the feed.", ts: Date.now() - 6e5 },
    { t: "Your post got a like", d: "@neon.nova liked a post in your feed activity.", ts: Date.now() - 36e5 }
  ] : [];
  return '<div class="page"><h1 class="page-title">Inbox</h1><p class="page-sub">Notifications about your activity.</p>' +
    (me
      ? (notes.length ? notes.map(n =>
          '<div class="tile" style="aspect-ratio:auto;padding:16px;margin-bottom:10px;display:block">' +
          "<b>" + esc(n.t) + "</b><p style=\"color:var(--muted);font-size:.85rem\">" + esc(n.d) + "</p>" +
          '<small style="color:var(--muted)">' + timeAgo(n.ts) + "</small></div>").join("")
        : '<div class="empty"><h2>No notifications</h2><p>Activity will show up here.</p></div>')
      : '<div class="empty"><h2>Log in to see notifications</h2><a class="btn btn-primary" href="#/login">Log in</a></div>') +
    "</div>";
}