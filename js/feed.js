/* ============ ARSTOK feed: vertical snap scroll, autoplay, interactions ============ */
"use strict";

let feedMuted = true;

async function resolveMediaSrc(post) {
  if (!post.local) return post.src;
  const blob = await ARSTOK.getMedia(post.id);
  return blob ? URL.createObjectURL(blob) : "";
}

function renderFeedPage(app) {
  const me = ARSTOK.me();
  const posts = ARSTOK.posts();
  app.innerHTML =
    '<h1 class="sr-only">ARSTOK short video and image feed</h1>' +
    (posts.length === 0
      ? '<div class="empty"><h2>No videos yet</h2><p>Be the first to upload something amazing.</p><a class="btn btn-primary" href="#/upload">Upload now</a></div>'
      : '<div class="feed" id="feed" aria-label="Video feed">' + posts.map(p => feedPostHTML(p)).join("") + "</div>");
  if (!posts.length) return;
  const feed = $("#feed");
  wireFeedInteractions(feed);
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      const vid = $("video", en.target);
      if (!vid) return;
      if (en.isIntersecting && en.intersectionRatio >= 0.6) {
        vid.muted = feedMuted; vid.play().catch(() => {});
      } else { vid.pause(); }
    });
  }, { root: feed, threshold: [0, 0.6] });
  $$(".post", feed).forEach(p => io.observe(p));
}

function feedPostHTML(p) {
  const user = ARSTOK.userById(p.userId) || { username: "unknown", avatar: "" };
  const me = ARSTOK.me();
  const uid = me ? me.id : null;
  const liked = ARSTOK.isLiked(p.id, uid);
  const following = ARSTOK.isFollowing(p.userId, uid);
  const media = p.type === "video"
    ? '<video class="post-media" src="#" data-src="' + esc(p.id) + '" loop playsinline preload="none" aria-label="Short video by ' + esc(user.username) + '"></video>' +
      '<div class="play-badge"><span class="badge-chip">' + ICON.eye + " " + fmt(p.views) + '</span><button class="badge-chip mute-chip" data-mute aria-label="Toggle sound">' + (feedMuted ? ICON.mute : ICON.volume) + " Sound</button></div>"
    : '<img class="post-media img" src="' + esc(p.thumb) + '" data-full="' + esc(p.id) + '" alt="' + esc(p.caption.slice(0, 80)) + '" loading="lazy" width="720" height="1280">';
  return (
    '<section class="post" data-post="' + esc(p.id) + '" aria-label="Post by @' + esc(user.username) + '">' +
    media +
    '<div class="post-overlay">' +
      '<div class="post-meta">' + avatarHTML(user, "post-avatar") +
        '<span class="post-username">@' + esc(user.username) + "</span>" +
        '<button class="post-follow ' + (following ? "following" : "") + '" data-follow="' + esc(p.userId) + '">' + (following ? "Following" : "Follow") + "</button>" +
      "</div>" +
      '<p class="post-caption">' + captionHTML(p.caption) + "</p>" +
    "</div>" +
    '<div class="post-actions">' +
      '<button class="act ' + (liked ? "liked" : "") + '" data-like aria-label="Like post" aria-pressed="' + liked + '">' + ICON.heart + "<span data-likecount>" + fmt(ARSTOK.likeCount(p)) + "</span></button>" +
      '<button class="act" data-comment aria-label="View comments">' + ICON.comment + "<span>" + ARSTOK.commentCount(p.id) + "</span></button>" +
      '<button class="act" data-share aria-label="Share post">' + ICON.share + "<span>Share</span></button>" +
    "</div></section>"
  );
}

function captionHTML(caption) {
  return esc(caption).replace(/#([\w]+)/g, '<a class="tag" href="#/discover?tag=$1">#$1</a>');
}

/* lazy-load real media src for visible posts */
async function hydrateMedia(postEl) {
  const vid = $("video", postEl);
  const img = $(".post-media.img", postEl);
  const id = postEl.dataset.post;
  const post = ARSTOK.postById(id);
  if (vid && !vid.dataset.loaded) {
    vid.dataset.loaded = "1";
    vid.src = await resolveMediaSrc(post);
  } else if (img && post && !img.src.includes(post.src)) {
    img.src = post.src; /* swap thumb for full image */
  }
}

function wireFeedInteractions(feed) {
  /* hydrate media lazily */
  const hio = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { hydrateMedia(en.target); hio.unobserve(en.target); } });
  }, { root: feed, rootMargin: "200px" });
  $$(".post", feed).forEach(p => hio.observe(p));

  feed.addEventListener("click", e => {
    const postEl = e.target.closest(".post");
    if (!postEl) return;
    const id = postEl.dataset.post;
    const post = ARSTOK.postById(id);
    const me = ARSTOK.me();

    if (e.target.closest("[data-mute]")) {
      feedMuted = !feedMuted;
      $$("video", feed).forEach(v => { v.muted = feedMuted; });
      $$("[data-mute]", feed).forEach(b => { b.innerHTML = (feedMuted ? ICON.mute : ICON.volume) + " Sound"; });
      return;
    }
    if (e.target.closest("[data-like]")) { toggleLike(id, me); updatePostUI(postEl, post); return; }
    if (e.target.closest("[data-comment]")) { openComments(id); return; }
    if (e.target.closest("[data-share]")) { sharePost(post); return; }
    const followBtn = e.target.closest("[data-follow]");
    if (followBtn) {
      if (!me) { toast("Log in to follow creators", "error"); navigate("#/login"); return; }
      toggleFollow(followBtn.dataset.follow, me);
      $$('[data-follow="' + followBtn.dataset.follow + '"]', feed).forEach(b => {
        const f = ARSTOK.isFollowing(followBtn.dataset.follow, me.id);
        b.classList.toggle("following", f);
        b.textContent = f ? "Following" : "Follow";
      });
      return;
    }
    /* double-tap / double-click like on media */
    const mediaEl = e.target.closest(".post-media");
    if (mediaEl) {
      const now = Date.now();
      const last = Number(postEl.dataset.lastTap || 0);
      postEl.dataset.lastTap = now;
      if (now - last < 350) {
        if (!ARSTOK.isLiked(id, me ? me.id : null)) { toggleLike(id, me); updatePostUI(postEl, post); }
        spawnHeart(postEl, e);
      }
    }
  });

  /* keyboard: space toggles play on focused post, m mutes */
  feed.addEventListener("keydown", e => {
    const postEl = e.target.closest(".post");
    if (!postEl) return;
    const vid = $("video", postEl);
    if (e.key === " " && vid) { e.preventDefault(); vid.paused ? vid.play().catch(() => {}) : vid.pause(); }
    if (e.key.toLowerCase() === "m") { feedMuted = !feedMuted; $$("video", feed).forEach(v => v.muted = feedMuted); }
  });
}

function toggleLike(id, me) {
  if (!me) { toast("Log in to like posts", "error"); navigate("#/login"); return; }
  const likes = ARSTOK.likes();
  likes[id] = likes[id] || [];
  const i = likes[id].indexOf(me.id);
  if (i >= 0) likes[id].splice(i, 1); else likes[id].push(me.id);
  ARSTOK.set(ARSTOK.LS.likes, likes);
}
function toggleFollow(creatorId, me) {
  const f = ARSTOK.follows();
  f[me.id] = f[me.id] || [];
  const i = f[me.id].indexOf(creatorId);
  if (i >= 0) { f[me.id].splice(i, 1); toast("Unfollowed"); }
  else { f[me.id].push(creatorId); toast("Following!", "success"); }
  ARSTOK.set(ARSTOK.LS.follows, f);
}
function updatePostUI(postEl, post) {
  const liked = ARSTOK.isLiked(post.id, ARSTOK.me()?.id ?? null);
  const likeBtn = $("[data-like]", postEl);
  likeBtn.classList.toggle("liked", liked);
  likeBtn.setAttribute("aria-pressed", liked);
  $("[data-likecount]", postEl).textContent = fmt(ARSTOK.likeCount(post));
}
function spawnHeart(postEl, e) {
  const rect = postEl.getBoundingClientRect();
  const h = document.createElement("div");
  h.className = "tap-heart"; h.textContent = "\u2764"; h.setAttribute("aria-hidden", "true");
  h.style.left = ((e.clientX || rect.width / 2 + rect.left) - rect.left - 48) + "px";
  h.style.top = ((e.clientY || rect.height / 2 + rect.top) - rect.top - 48) + "px";
  postEl.appendChild(h);
  setTimeout(() => h.remove(), 850);
}
async function sharePost(post) {
  const url = location.origin + location.pathname + "#/";
  const text = "Watch this on ARSTOK: " + post.caption;
  if (navigator.share) {
    try { await navigator.share({ title: "ARSTOK", text, url }); return; } catch { /* cancelled */ }
  }
  try { await navigator.clipboard.writeText(url); toast("Link copied to clipboard", "success"); }
  catch { toast("Copy this link: " + url); }
}