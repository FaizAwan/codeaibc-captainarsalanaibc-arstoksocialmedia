/* ============ ARSTOK comments modal: add, like, reply ============ */
"use strict";

let openCommentPostId = null;

function openModal(html) {
  $("#modalPanel").innerHTML = html;
  $("#modal").hidden = false;
  document.body.style.overflow = "hidden";
  $$("[data-close-modal]").forEach(el => el.addEventListener("click", closeModal));
}
function closeModal() {
  $("#modal").hidden = true;
  document.body.style.overflow = "";
  openCommentPostId = null;
}
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#modal").hidden) closeModal(); });

function openComments(postId) {
  const me = ARSTOK.me();
  if (!me) { toast("Log in to view and add comments", "error"); navigate("#/login"); return; }
  openCommentPostId = postId;
  openModal(
    '<div class="modal-head"><span>Comments</span><button class="modal-close" data-close-modal aria-label="Close">&times;</button></div>' +
    '<div class="comments-list" id="commentsList"></div>' +
    '<form class="comment-form" id="commentForm"><label class="sr-only" for="commentInput">Add a comment</label>' +
    '<input id="commentInput" placeholder="Add a comment…" maxlength="300" autocomplete="off">' +
    '<button class="btn btn-primary btn-sm" type="submit">Post</button></form>'
  );
  renderComments();
  $("#commentForm").addEventListener("submit", e => {
    e.preventDefault();
    const text = $("#commentInput").value.trim();
    if (text.length < 1) { toast("Write something first", "error"); return; }
    const all = ARSTOK.comments();
    all[postId] = all[postId] || [];
    all[postId].push({ id: "c_" + Date.now(), userId: me.id, text, ts: Date.now(), likes: 0, replyTo: null });
    ARSTOK.set(ARSTOK.LS.comments, all);
    $("#commentInput").value = "";
    renderComments();
    toast("Comment posted", "success");
  });
}

function renderComments() {
  const me = ARSTOK.me();
  const list = ARSTOK.commentsFor(openCommentPostId);
  const wrap = $("#commentsList");
  if (!wrap) return;
  const roots = list.filter(c => !c.replyTo);
  if (!roots.length) {
    wrap.innerHTML = '<div class="empty" style="padding:30px"><h2>No comments yet</h2><p>Be the first to comment.</p></div>';
    return;
  }
  wrap.innerHTML = roots.map(c => commentHTML(c, list, me)).join("");
  wrap.querySelectorAll("[data-c-like]").forEach(btn => btn.addEventListener("click", () => {
    const cid = btn.dataset.cLike;
    const cl = ARSTOK.commentLikes();
    cl[cid] = cl[cid] || [];
    const i = cl[cid].indexOf(me.id);
    if (i >= 0) cl[cid].splice(i, 1); else cl[cid].push(me.id);
    ARSTOK.set(ARSTOK.LS.commentLikes, cl);
    renderComments();
  }));
  wrap.querySelectorAll("[data-c-reply]").forEach(btn => btn.addEventListener("click", () => {
    const input = $("#commentInput");
    input.value = "@" + (ARSTOK.userById(btn.dataset.cReply)?.username || "") + " ";
    input.focus();
    input.dataset.replyTo = btn.dataset.cReply;
  }));
  /* replies go under the parent */
  const form = $("#commentForm");
  form.onsubmit = e => {
    e.preventDefault();
    const text = $("#commentInput").value.trim();
    if (!text) return;
    const all = ARSTOK.comments();
    all[openCommentPostId] = all[openCommentPostId] || [];
    all[openCommentPostId].push({ id: "c_" + Date.now(), userId: me.id, text, ts: Date.now(), likes: 0, replyTo: $("#commentInput").dataset.replyTo || null });
    ARSTOK.set(ARSTOK.LS.comments, all);
    $("#commentInput").value = "";
    delete $("#commentInput").dataset.replyTo;
    renderComments();
  };
}

function commentHTML(c, all, me) {
  const user = ARSTOK.userById(c.userId) || { username: "unknown", avatar: "" };
  const liked = (ARSTOK.commentLikes()[c.id] || []).includes(me.id);
  const likeN = (ARSTOK.commentLikes()[c.id] || []).length + (c.likes || 0);
  const replies = all.filter(r => r.replyTo === c.id);
  return (
    '<div class="comment"><img class="avatar" src="' + esc(user.avatar) + '" alt="' + esc(user.username) + ' avatar" width="36" height="36" loading="lazy">' +
    '<div class="comment-body"><div class="comment-head"><span class="comment-user">@' + esc(user.username) + '</span><span class="comment-time">' + timeAgo(c.ts) + "</span></div>" +
    '<p class="comment-text">' + esc(c.text) + "</p>" +
    '<button class="comment-like ' + (liked ? "liked" : "") + '" data-c-like="' + esc(c.id) + '" aria-label="Like comment" aria-pressed="' + liked + '">' + ICON.heart + " " + likeN + "</button> " +
    '<button class="comment-like" data-c-reply="' + esc(c.userId) + '">Reply</button>' +
    replies.map(r => {
      const ru = ARSTOK.userById(r.userId) || { username: "unknown", avatar: "" };
      return '<div class="comment comment-reply" style="margin-top:10px"><img class="avatar" src="' + esc(ru.avatar) + '" alt="" width="36" height="36" loading="lazy">' +
        '<div class="comment-body"><div class="comment-head"><span class="comment-user">@' + esc(ru.username) + '</span><span class="comment-time">' + timeAgo(r.ts) + '</span></div><p class="comment-text">' + esc(r.text) + "</p></div></div>";
    }).join("") +
    "</div></div>"
  );
}