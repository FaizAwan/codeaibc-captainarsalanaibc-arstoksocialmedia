/* ============ ARSTOK profile: header, tabs, edit profile, delete post ============ */
"use strict";

function renderProfilePage(app, query) {
  const me = ARSTOK.me();
  if (!me) { navigate("#/login"); return; }
  const tab = query.tab === "liked" ? "liked" : "posts";
  const myPosts = ARSTOK.posts().filter(p => p.userId === me.id);
  const likedIds = Object.entries(ARSTOK.likes()).filter(([, uids]) => uids.includes(me.id)).map(([id]) => id);
  const likedPosts = likedIds.map(id => ARSTOK.postById(id)).filter(Boolean);
  const list = tab === "liked" ? likedPosts : myPosts;
  const followingCount = (ARSTOK.follows()[me.id] || []).length;

  app.innerHTML =
    '<div class="page">' +
    '<h1 class="page-title">My profile</h1>' +
    '<div class="profile-head">' +
      '<span class="profile-avatar"><img src="' + esc(me.avatar) + '" alt="' + esc(me.username) + ' avatar" width="88" height="88"></span>' +
      '<div><h2 style="font-size:1.1rem">@' + esc(me.username) + "</h2>" +
      '<p style="color:var(--muted);font-size:.85rem">' + esc(me.bio || "No bio yet.") + "</p>" +
      '<div class="profile-stats" style="margin-top:8px">' +
        "<span><b>" + fmt(ARSTOK.followerCount(me.id)) + "</b>Followers</span>" +
        "<span><b>" + followingCount + "</b>Following</span>" +
        "<span><b>" + myPosts.length + "</b>Posts</span>" +
      "</div></div>" +
      '<button class="btn btn-ghost btn-sm" id="editProfileBtn" style="margin-left:auto">Edit profile</button>' +
    "</div>" +
    '<div class="tabs" role="tablist">' +
      '<a class="tab ' + (tab === "posts" ? "active" : "") + '" role="tab" aria-selected="' + (tab === "posts") + '" href="#/profile">My posts</a>' +
      '<a class="tab ' + (tab === "liked" ? "active" : "") + '" role="tab" aria-selected="' + (tab === "liked") + '" href="#/profile?tab=liked">Liked</a>' +
    "</div>" +
    (list.length === 0
      ? '<div class="empty"><h2>' + (tab === "liked" ? "No liked posts yet" : "No posts yet") + "</h2><p>" +
        (tab === "liked" ? "Double-tap posts in the feed to like them." : "Share your first video or image.") + "</p>" +
        '<a class="btn btn-primary" href="#/upload">Upload</a></div>'
      : '<div class="grid-posts">' + list.map(p => profileTile(p, tab === "posts")).join("") + "</div>") +
    "</div>";

  $("#editProfileBtn").addEventListener("click", () => openEditProfile(me));
  initReveal(app);
}

function profileTile(p, mine) {
  const isVid = p.type === "video";
  const src = p.local ? p.thumb : (isVid ? p.thumb : p.src);
  return (
    '<div class="tile reveal">' +
    (isVid
      ? '<video src="' + esc(src) + '" preload="metadata" muted aria-hidden="true"></video>'
      : '<img src="' + esc(src) + '" alt="' + esc(p.caption.slice(0, 80)) + '" loading="lazy" width="540" height="960">') +
    '<span class="tile-views">' + ICON.heart + " " + fmt(ARSTOK.likeCount(p)) + "</span>" +
    '<span class="tile-label">' + esc(p.caption.slice(0, 40)) + "</span>" +
    (mine ? '<button class="btn btn-sm" data-del-post="' + esc(p.id) + '" aria-label="Delete post" style="position:absolute;top:8px;right:8px;background:rgba(0,0,0,.6);padding:6px 10px;min-height:0">Delete</button>' : "") +
    "</div>"
  );
}

document.addEventListener("click", async e => {
  const del = e.target.closest("[data-del-post]");
  if (!del) return;
  if (!confirm("Delete this post permanently?")) return;
  const id = del.dataset.delPost;
  const posts = ARSTOK.posts().filter(p => p.id !== id);
  ARSTOK.set(ARSTOK.LS.posts, posts);
  if (id.startsWith("up_")) await ARSTOK.deleteMedia(id);
  toast("Post deleted", "success");
  render();
});

function openEditProfile(me) {
  openModal('<div class="modal-head"><span>Edit profile</span><button class="modal-close" data-close-modal aria-label="Close">&times;</button></div>' +
    '<div style="padding:18px">' +
    '<div class="field"><label for="edName">Display name</label><input id="edName" value="' + esc(me.name) + '" maxlength="30"></div>' +
    '<div class="field"><label for="edBio">Bio</label><textarea id="edBio" rows="3" maxlength="120">' + esc(me.bio || "") + "</textarea></div>" +
    '<div class="field"><label for="edAvatar">Avatar image URL (optional)</label><input id="edAvatar" type="url" placeholder="https://…" value="' + esc(me.avatar) + '"></div>' +
    '<button class="btn btn-primary btn-block" id="saveProfile">Save changes</button></div>');
  $("#saveProfile").addEventListener("click", () => {
    const name = $("#edName").value.trim();
    if (name.length < 2) { toast("Name must be at least 2 characters", "error"); return; }
    const users = ARSTOK.users();
    const u = users.find(x => x.id === me.id);
    u.name = name;
    u.bio = $("#edBio").value.trim();
    const av = $("#edAvatar").value.trim();
    if (av && /^https?:\/\//.test(av)) u.avatar = av;
    ARSTOK.set(ARSTOK.LS.users, users);
    closeModal(); toast("Profile updated", "success"); renderNav(); render();
  });
}