/* ============================================================
   ARSTOK — Admin Dashboard logic
   Reads/writes the same LocalStorage stores as the main app
   (js/storage.js) plus its own 'arstok_reports' queue.
   Access is restricted to the seeded admin account.
   NOTE: this is a front-end demo gate, not server security.
   ============================================================ */
(function () {
  "use strict";

  var REPORTS_KEY = "arstok_reports";
  var root = document.getElementById("admin-root");
  var toastEl = document.getElementById("admin-toast");
  var currentTab = "overview";

  /* ---------- small helpers (standalone: app.js is not loaded here) ---------- */
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmt(n) {
    n = Number(n) || 0;
    if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, "") + "M";
    if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, "") + "K";
    return String(n);
  }
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { toastEl.hidden = true; }, 2600);
  }

  /* Defensive counters — post/user shapes may vary slightly */
  function likeCount(p) { return Array.isArray(p.likes) ? p.likes.length : (Number(p.likes) || 0); }
  function viewCount(p) { return Number(p.views) || 0; }
  function commentCount(p) { return Array.isArray(p.comments) ? p.comments.length : 0; }
  function postMedia(p) { return p.src || p.video || p.url || p.image || ""; }

  /* ---------- reports queue ---------- */
  function reports() {
    try { return JSON.parse(localStorage.getItem(REPORTS_KEY)) || []; }
    catch (e) { return []; }
  }
  function saveReports(list) {
    localStorage.setItem(REPORTS_KEY, JSON.stringify(list));
  }
  function seedReports() {
    if (reports().length) return;
    saveReports([
      {
        id: "r_demo_1", type: "post", targetId: "p1", by: "lena.codes",
        reason: "Spam / misleading caption", status: "open",
        date: new Date(Date.now() - 864e5).toISOString()
      },
      {
        id: "r_demo_2", type: "user", targetId: "novafx", by: "devomar",
        reason: "Reported for repeated offensive comments", status: "open",
        date: new Date(Date.now() - 2 * 864e5).toISOString()
      }
    ]);
  }

  /* ---------- admin account seeding & gate ---------- */
  function ensureAdmin() {
    var list = storage.users();
    var hasAdmin = list.some(function (u) { return u.role === "admin"; });
    if (!hasAdmin) {
      list.push({
        id: "u_admin",
        fullname: "ARSTOK Admin",
        username: "admin",
        email: "admin@arstok.app",
        password: "admin1234",
        bio: "Platform administration account.",
        avatar: storage.img(1),
        followers: [],
        following: [],
        likes: [],
        saved: [],
        role: "admin",
        suspended: false,
        joined: new Date().toISOString()
      });
      storage.saveUsers(list);
    }
  }

  function renderGate(kind) {
    var html;
    if (kind === "login") {
      html =
        '<div class="admin-gate">' +
          '<img src="assets/logo/logo.svg" alt="ARSTOK logo" width="64" height="64" />' +
          "<h1>Admin access required</h1>" +
          "<p>Sign in to ARSTOK first, then return to this page to open the admin dashboard.</p>" +
          '<p>Demo admin account: <code>admin</code> <code>admin1234</code></p>' +
          '<div class="admin-topbar-actions" style="justify-content:center">' +
            '<a class="adm-btn adm-btn--primary" href="login.html">Go to login</a>' +
            '<a class="adm-btn" href="index.html">Back to feed</a>' +
          "</div>" +
        "</div>";
    } else {
      html =
        '<div class="admin-gate">' +
          '<img src="assets/logo/logo.svg" alt="ARSTOK logo" width="64" height="64" />' +
          "<h1>Access denied</h1>" +
          "<p>Your account does not have administrator permissions. " +
          "Only the admin account can open this dashboard.</p>" +
          '<a class="adm-btn" href="index.html">Back to feed</a>' +
        "</div>";
    }
    root.innerHTML = html;
  }

  /* ---------- dashboard rendering ---------- */
  function stats() {
    var posts = storage.allPosts();
    var usersList = storage.users();
    var views = 0, likes = 0, comments = 0;
    posts.forEach(function (p) {
      views += viewCount(p);
      likes += likeCount(p);
      comments += commentCount(p);
    });
    return { users: usersList.length, posts: posts.length, views: views, likes: likes, comments: comments };
  }

  function kpiHTML() {
    var s = stats();
    return (
      '<section class="admin-kpis" aria-label="Platform statistics">' +
        '<div class="kpi-card kpi-card--cyan"><h3>Total users</h3><p>' + fmt(s.users) + "</p><small>registered accounts</small></div>" +
        '<div class="kpi-card kpi-card--blue"><h3>Total videos &amp; posts</h3><p>' + fmt(s.posts) + "</p><small>published content</small></div>" +
        '<div class="kpi-card kpi-card--purple"><h3>Total views</h3><p>' + fmt(s.views) + "</p><small>all-time plays</small></div>" +
        '<div class="kpi-card"><h3>Total likes</h3><p>' + fmt(s.likes) + "</p><small>" + fmt(s.comments) + " comments</small></div>" +
      "</section>"
    );
  }

  function topPostsHTML() {
    var posts = storage.allPosts()
      .map(function (p) { return { p: p, v: viewCount(p) }; })
      .sort(function (a, b) { return b.v - a.v; })
      .slice(0, 5);
    var max = Math.max.apply(null, posts.map(function (x) { return x.v; }).concat([1]));
    if (!posts.length) return '<p class="adm-empty">No content published yet.</p>';
    var rows = posts.map(function (x) {
      var label = x.p.caption ? x.p.caption.slice(0, 40) : "Untitled post";
      return (
        '<div class="adm-bar-row">' +
          '<span class="adm-bar-label" title="' + esc(label) + '">' + esc(label) + "</span>" +
          '<div class="adm-bar-track"><div class="adm-bar-fill" style="width:' +
            Math.max(4, Math.round((x.v / max) * 100)) + '%"></div></div>' +
          "<span>" + fmt(x.v) + "</span>" +
        "</div>"
      );
    }).join("");
    return '<div class="adm-chart">' + rows + "</div>";
  }

  function usersTabHTML() {
    var list = storage.users();
    if (!list.length) return '<p class="adm-empty">No users found.</p>';
    var posts = storage.allPosts();
    var rows = list.map(function (u) {
      var count = posts.filter(function (p) { return p.userId === u.id || p.username === u.username; }).length;
      var status = u.suspended
        ? '<span class="pill pill--bad">Suspended</span>'
        : '<span class="pill pill--ok">Active</span>';
      var role = u.role === "admin" ? '<span class="pill pill--warn">Admin</span>' : "";
      var actions = u.role === "admin"
        ? '<span class="pill pill--warn">Protected</span>'
        : (u.suspended
            ? '<button class="adm-btn adm-btn--sm" data-unsuspend="' + esc(u.username) + '">Activate</button>'
            : '<button class="adm-btn adm-btn--sm adm-btn--danger" data-suspend="' + esc(u.username) + '">Suspend</button>') +
          ' <button class="adm-btn adm-btn--sm adm-btn--danger" data-deluser="' + esc(u.username) + '">Delete</button>';
      return (
        "<tr>" +
          '<td><div class="admin-user-cell"><img src="' + esc(u.avatar || storage.img(1)) + '" alt="" width="36" height="36" />' +
            "<div><strong>@" + esc(u.username) + "</strong><br /><small style=\"color:#A5AEC0\">" + esc(u.fullname || "") + "</small></div></div></td>" +
          "<td>" + esc(u.email || "—") + "</td>" +
          "<td>" + count + "</td>" +
          "<td>" + status + " " + role + "</td>" +
          '<td><div class="adm-report-actions">' + actions + "</div></td>" +
        "</tr>"
      );
    }).join("");
    return (
      '<div class="admin-table-wrap"><table class="admin-table">' +
        "<thead><tr><th>User</th><th>Email</th><th>Posts</th><th>Status</th><th>Actions</th></tr></thead>" +
        "<tbody>" + rows + "</tbody></table></div>"
    );
  }

  function videosTabHTML() {
    var posts = storage.allPosts();
    if (!posts.length) return '<p class="adm-empty">No content published yet.</p>';
    var rows = posts.map(function (p) {
      var owner = storage.userById(p.userId) || storage.userByusername(p.username) || {};
      var media = postMedia(p);
      var preview = media
        ? (/\.(mp4|webm)(\?|$)/i.test(media)
            ? '<video src="' + esc(media) + '" muted preload="metadata" style="width:72px;height:48px;object-fit:cover;border-radius:8px" aria-label="Post preview"></video>'
            : '<img src="' + esc(media) + '" alt="" loading="lazy" style="width:72px;height:48px;object-fit:cover;border-radius:8px" />')
        : '<div style="width:72px;height:48px;border-radius:8px;background:#101522"></div>';
      return (
        "<tr>" +
          "<td>" + preview + "</td>" +
          '<td style="max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' +
            esc(p.caption || "Untitled post") + "</td>" +
          "<td>@" + esc(owner.username || "unknown") + "</td>" +
          "<td>" + fmt(viewCount(p)) + "</td>" +
          "<td>" + fmt(likeCount(p)) + "</td>" +
          '<td><button class="adm-btn adm-btn--sm adm-btn--danger" data-delpost="' + esc(p.id) + '">Delete</button></td>' +
        "</tr>"
      );
    }).join("");
    return (
      '<div class="admin-table-wrap"><table class="admin-table">' +
        "<thead><tr><th>Media</th><th>Caption</th><th>Creator</th><th>Views</th><th>Likes</th><th>Actions</th></tr></thead>" +
        "<tbody>" + rows + "</tbody></table></div>"
    );
  }

  function reportsTabHTML() {
    var list = reports();
    if (!list.length) return '<p class="adm-empty">No reports in the moderation queue.</p>';
    return list.map(function (r) {
      var target = r.type === "post" ? storage.postById(r.targetId) : storage.userByusername(r.targetId);
      var exists = !!target;
      return (
        '<div class="adm-report">' +
          "<div>" +
            '<strong>' + esc(r.type === "post" ? "Post report" : "User report") + "</strong>" +
            '<p><strong style="color:#fff">Reason:</strong> ' + esc(r.reason) + "</p>" +
            "<p>Reported by @" + esc(r.by) + " · Target: " +
              (exists ? esc(r.targetId) : "<em>content no longer exists</em>") + "</p>" +
          "</div>" +
          '<div class="adm-report-actions">' +
            '<button class="adm-btn adm-btn--sm" data-dismiss-report="' + esc(r.id) + '">Dismiss</button>' +
            (r.type === "post" && exists
              ? '<button class="adm-btn adm-btn--sm adm-btn--danger" data-delpost="' + esc(r.targetId) + '">Delete content</button>'
              : "") +
            (r.type === "user" && exists
              ? '<button class="adm-btn adm-btn--sm adm-btn--danger" data-suspend="' + esc(r.targetId) + '">Suspend user</button>'
              : "") +
          "</div>" +
        "</div>"
      );
    }).join("");
  }

  function panelHTML() {
    var titles = {
      overview: "Platform overview",
      users: "User management",
      videos: "Content management",
      reports: "Reports &amp; moderation"
    };
    var body = currentTab === "overview"
      ? '<h2>Top content by views</h2>' + topPostsHTML()
      : currentTab === "users" ? "<h2>All users</h2>" + usersTabHTML()
      : currentTab === "videos" ? "<h2>All posts &amp; videos</h2>" + videosTabHTML()
      : "<h2>Moderation queue</h2>" + reportsTabHTML();
    return '<section class="admin-panel"><h2>' + titles[currentTab] + "</h2>" + body + "</section>";
  }

  function tabsHTML() {
    var tabs = [
      ["overview", "Overview"],
      ["users", "Users"],
      ["videos", "Content"],
      ["reports", "Reports"]
    ];
    return '<div class="admin-tabs" role="tablist">' + tabs.map(function (t) {
      return '<button class="admin-tab" role="tab" data-tab="' + t[0] + '" aria-selected="' +
        (currentTab === t[0]) + '">' + t[1] + "</button>";
    }).join("") + "</div>";
  }

  function renderDashboard() {
    var s = stats();
    root.innerHTML =
      '<header class="admin-topbar">' +
        '<div class="admin-brand"><img src="assets/logo/logo.svg" alt="ARSTOK logo" width="34" height="34" />' +
          "<span><b>AR</b>STOK <span style=\"color:#A5AEC0;font-weight:400\">· Admin</span></span></div>" +
        '<div class="admin-topbar-actions">' +
          '<span class="admin-badge">Admin dashboard</span>' +
          '<a class="adm-btn" href="index.html">Open app</a>' +
          '<button class="adm-btn adm-btn--danger" id="adm-logout">Logout</button>' +
        "</div>" +
      "</header>" +
      kpiHTML() +
      tabsHTML() +
      panelHTML() +
      '<p style="color:#A5AEC0;font-size:0.8rem;margin-top:16px;text-align:center">' +
        "Demo data note: statistics are computed from this browser's LocalStorage demo database.</p>";
    wireDashboard();
  }

  /* ---------- actions ---------- */
  function findUser(username) {
    var list = storage.users();
    var idx = list.findIndex(function (u) { return u.username === username; });
    return { list: list, idx: idx, user: idx > -1 ? list[idx] : null };
  }

  function onSuspend(username) {
    var f = findUser(username);
    if (f.user) {
      f.list[f.idx].suspended = true;
      storage.saveUsers(f.list);
      toast("@" + username + " suspended");
      renderDashboard();
    }
  }
  function onUnsuspend(username) {
    var f = findUser(username);
    if (f.user) {
      f.list[f.idx].suspended = false;
      storage.saveUsers(f.list);
      toast("@" + username + " activated");
      renderDashboard();
    }
  }
  function onDeleteUser(username) {
    if (!confirm("Delete @" + username + " and their account? This cannot be undone.")) return;
    var f = findUser(username);
    if (f.user) {
      f.list.splice(f.idx, 1);
      storage.saveUsers(f.list);
      toast("@" + username + " deleted");
      renderDashboard();
    }
  }
  function onDeletePost(postId) {
    if (!confirm("Delete this content permanently?")) return;
    var posts = storage.allPosts().filter(function (p) { return p.id !== postId; });
    storage.savePosts(posts);
    saveReports(reports().map(function (r) {
      return r.targetId === postId ? Object.assign({}, r, { status: "resolved" }) : r;
    }).filter(function (r) { return !(r.targetId === postId && r.type === "post"); }));
    toast("Content deleted");
    renderDashboard();
  }
  function onDismissReport(id) {
    saveReports(reports().filter(function (r) { return r.id !== id; }));
    toast("Report dismissed");
    renderDashboard();
  }

  function wireDashboard() {
    root.querySelectorAll("[data-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        currentTab = btn.getAttribute("data-tab");
        renderDashboard();
      });
    });
    root.addEventListener("click", function (e) {
      var t = e.target.closest("[data-suspend],[data-unsuspend],[data-deluser],[data-delpost],[data-dismiss-report]");
      if (!t) return;
      if (t.dataset.suspend) onSuspend(t.dataset.suspend);
      else if (t.dataset.unsuspend) onUnsuspend(t.dataset.unsuspend);
      else if (t.dataset.deluser) onDeleteUser(t.dataset.deluser);
      else if (t.dataset.delpost) onDeletePost(t.dataset.delpost);
      else if (t.dataset.dismissReport) onDismissReport(t.dataset.dismissReport);
    }, { once: false });
    var lo = $("#adm-logout");
    if (lo) lo.addEventListener("click", function () {
      storage.setSession(null);
      window.location.href = "login.html";
    });
  }

  /* ---------- boot ---------- */
  function boot() {
    try { storage.seed(); } catch (e) { /* seed() is idempotent; ignore repeat-run errors */ }
    ensureAdmin();
    seedReports();
    var me = storage.me();
    if (!me) { renderGate("login"); return; }
    if (me.role !== "admin") { renderGate("denied"); return; }
    renderDashboard();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();