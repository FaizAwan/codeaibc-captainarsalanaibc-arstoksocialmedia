/* profile.js — ARSTOK profile page: header, tabs, post grids */
(function () {
  'use strict';

  var root = document.getElementById('profile-root');
  if (!root) return;

  var state = { user: null, tab: 'posts' };

  function param(name) {
    var m = new RegExp('[?&]' + name + '=([^&]*)').exec(location.search);
    return m ? decodeURIComponent(m[1]) : null;
  }

  function totalLikes(userId) {
    return allPosts().filter(function (p) { return p.userId === userId; })
      .reduce(function (sum, p) { return sum + (p.likes ? p.likes.length : 0); }, 0);
  }

  function gridItem(post) {
    var u = userById(post.userId) || {};
    var thumb = post.type === 'video'
      ? '<video class="g-media" src="' + esc(post.src) + '" muted preload="metadata" playsinline></video>'
      : '<img class="g-media" src="' + esc(post.images[0]) + '" alt="Post by ' + esc(u.username || 'user') + '" loading="lazy">';
    var badge = post.type === 'video' ? '<span class="g-badge">' + icon('play') + '</span>'
      : (post.images.length > 1 ? '<span class="g-badge">' + icon('layers') + '</span>' : '');
    return '<a class="g-item" href="index.html#p-' + esc(post.id) + '" aria-label="Open post in feed">' +
      thumb + badge + '<span class="g-ov">' + icon('heart') + ' ' + (post.likes ? post.likes.length : 0) + '</span></a>';
  }

  function emptyGrid(msg) {
    return '<div class="empty">' + icon('ghost') + '<p>' + esc(msg) + '</p></div>';
  }

  function render() {
    var uname = param('u');
    var user = uname ? userByusername(uname) : me();
    if (!user) {
      root.innerHTML = emptyHTML('This profile does not exist in the demo data.');
      return;
    }
    state.user = user;
    var meU = me();
    var isSelf = meU && meU.id === user.id;
    var posts = allPosts().filter(function (p) { return p.userId === user.id && p.privacy !== 'private'; });
    var liked = isSelf && meU.liked ? allPosts().filter(function (p) { return meU.liked.indexOf(p.id) > -1; }) : [];
    var saved = isSelf && meU.saved ? allPosts().filter(function (p) { return meU.saved.indexOf(p.id) > -1; }) : [];

    var followBtn = isSelf
      ? '<a class="btn btn-ghost" href="settings.html">Edit profile</a>'
      : '<button class="btn btn-primary js-follow" data-user="' + esc(user.id) + '" type="button">Follow</button>';

    var tabs = '<div class="tabs" role="tablist">' +
      '<button class="tab' + (state.tab === 'posts' ? ' on' : '') + '" data-tab="posts" type="button">Posts ' + posts.length + '</button>' +
      (isSelf ? '<button class="tab' + (state.tab === 'liked' ? ' on' : '') + '" data-tab="liked" type="button">Liked</button>' +
      '<button class="tab' + (state.tab === 'saved' ? ' on' : '') + '" data-tab="saved" type="button">Saved</button>' : '') +
      '</div>';

    var grid;
    if (state.tab === 'posts') grid = posts.length ? '<div class="grid-posts">' + posts.map(gridItem).join('') + '</div>' : emptyGrid(isSelf ? 'You have not posted yet. Tap Create to share your first post.' : 'No posts yet.');
    else if (state.tab === 'liked') grid = liked.length ? '<div class="grid-posts">' + liked.map(gridItem).join('') + '</div>' : emptyGrid('No liked posts yet.');
    else grid = saved.length ? '<div class="grid-posts">' + saved.map(gridItem).join('') + '</div>' : emptyGrid('Nothing saved yet. Tap the bookmark on a post.');

    root.innerHTML =
      '<section class="card profile-head">' +
        '<img class="avatar av-64 av-ring" src="' + esc(user.avatar || 'https://i.pravatar.cc/120') + '" alt="' + esc(user.username) + ' profile picture">' +
        '<div class="ph-meta">' +
          '<h1 class="ph-uname">' + esc(user.username) + '</h1>' +
          '<p class="ph-name">' + esc(user.name || '') + '</p>' +
          '<p class="ph-bio">' + esc(user.bio || 'No bio yet.') + '</p>' +
          '<div class="ph-stats">' +
            '<span><strong>' + (user.followers || []).length + '</strong> followers</span>' +
            '<span><strong>' + (user.following || []).length + '</strong> following</span>' +
            '<span><strong>' + totalLikes(user.id) + '</strong> likes</span>' +
          '</div>' +
          '<div class="ph-actions">' + followBtn +
          '<a class="btn btn-ghost" href="messages.html">Message</a></div>' +
        '</div>' +
      '</section>' + tabs + '<div id="profile-grid">' + grid + '</div>';

    wire();
  }

  function wire() {
    var followBtn = root.querySelector('.js-follow');
    if (followBtn && typeof updateFollowBtn === 'function') {
      updateFollowBtn(followBtn, state.user.id);
      followBtn.addEventListener('click', function () {
        toggleFollow(state.user.id);
        updateFollowBtn(followBtn, state.user.id);
        render();
      });
    }
    Array.prototype.forEach.call(root.querySelectorAll('.tab'), function (t) {
      t.addEventListener('click', function () { state.tab = t.dataset.tab; render(); });
    });
  }

  render();
})();