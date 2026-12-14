/* ============ ARSTOK — likes, follows, comments, notifications, messages ============ */
'use strict';

/* ---------- like / save / follow ---------- */
function toggleLike(postId, cb){
  const me = Store.me(); if(!me){ location.href='login.html'; return; }
  const posts = Store.allPosts(); const p = posts.find(x=>x.id===postId); if(!p) return;
  const i = p.likes.indexOf(me.id);
  if(i>=0){ p.likes.splice(i,1); } else { p.likes.push(me.id); pushNotif(p.user,'like',me.id,p.id,'liked your '+(p.type==='video'?'video':'photo')); }
  Store.savePosts(posts);
  const live = Store.postById(postId);
  document.querySelectorAll(`[data-like="${postId}"]`).forEach(cb);
  // sync all counters
  document.querySelectorAll(`[data-like="${postId}"] span`).forEach(s=>s.textContent=live.likes.length);
}
function toggleSave(postId, cb){
  const me = Store.me(); if(!me){ location.href='login.html'; return; }
  const users = Store.users(); const u = users.find(x=>x.id===me.id);
  u.saved = u.saved||[];
  const i = u.saved.indexOf(postId);
  if(i>=0) u.saved.splice(i,1); else { u.saved.push(postId); toast('Saved to your collection'); }
  Store.saveUsers(users);
  document.querySelectorAll(`[data-save="${postId}"]`).forEach(cb);
}
function toggleFollow(userId, cb){
  const me = Store.me(); if(!me){ location.href='login.html'; return; }
  if(userId===me.id) return toast("That's you ✦");
  const users = Store.users();
  const u = users.find(x=>x.id===me.id), t = users.find(x=>x.id===userId); if(!t) return;
  u.following = u.following||[]; t.followers = t.followers||[];
  const i = u.following.indexOf(userId);
  if(i>=0){ u.following.splice(i,1); t.followers = t.followers.filter(x=>x!==me.id); }
  else { u.following.push(userId); t.followers.push(me.id); pushNotif(userId,'follow',me.id,'','started following you'); }
  Store.saveUsers(users);
  document.querySelectorAll(`[data-follow="${userId}"]`).forEach(cb);
}
function updateFollowBtn(el){
  const me = Store.me();
  const on = me && (me.following||[]).includes(el.dataset.follow);
  el.classList.toggle('ing', on); el.classList.toggle('not', !on);
  el.textContent = on ? 'Following' : 'Follow';
}

/* ---------- notifications ---------- */
function pushNotif(toUserId, type, fromUserId, postId, text){
  const me = Store.me();
  if(!me || toUserId===me.id) return; // don't notify yourself
  const notifs = Store.notifs();
  notifs.unshift({id:'n'+Date.now()+Math.random().toString(36).slice(2,6), type, from:fromUserId, to:toUserId, post:postId, text, ts:Date.now(), read:false});
  Store.saveNotifs(notifs.slice(0,40));
  renderShell();
}
function renderNotifications(){
  const me = Store.me();
  const list = Store.notifs().filter(n=>!n.to || n.to===me.id);
  const box = document.getElementById('notif-list');
  const unread = list.filter(n=>!n.read).length;
  document.getElementById('notif-count').textContent = unread ? `${unread} new` : 'All caught up';
  box.innerHTML = list.length ? list.map(n=>{
    const u = Store.userById(n.from) || {username:'someone', avatar:''};
    const ic = {like:'heart', follow:'userPlus', comment:'comment', mention:'at'}[n.type]||'bell';
    return `<div class="notif-item ${n.read?'':'unread'}">
      <img class="avatar av-40" src="${esc(u.avatar)}" alt="" width="40" height="40">
      <div class="n-body"><b>@${esc(u.username)}</b> ${esc(n.text)}<small>${timeAgo(n.ts)}</small></div>
      <div class="notif-ic ${n.type}">${icon(ic)}</div>
    </div>`;
  }).join('') : `<div class="empty">${icon('bell')}<b>No notifications yet</b><span>Likes, comments and follows will show up here.</span></div>`;
  Store.saveNotifs(Store.notifs().map(n=>({...n, read:true})));
}

/* ---------- comments ---------- */
let commentPostId = null;
function openComments(postId){
  const me = Store.me(); if(!me){ location.href='login.html'; return; }
  commentPostId = postId;
  const m = document.getElementById('cmt-modal'); if(!m) return;
  m.classList.add('open');
  renderComments();
}
function renderComments(){
  const me = Store.me();
  const p = Store.postById(commentPostId); if(!p) return;
  const box = document.getElementById('cmt-list');
  document.getElementById('cmt-total').textContent = p.comments.length;
  if(!p.comments.length){ box.innerHTML = `<div class="empty" style="padding:30px">${icon('comment')}<b>No comments yet</b><span>Start the conversation.</span></div>`; return; }
  box.innerHTML = p.comments.map(c=>{
    const u = Store.userById(c.user)||{username:'unknown',avatar:''};
    return `<div class="cmt">
      <img class="avatar av-32" src="${esc(u.avatar)}" alt="" width="32" height="32">
      <div class="cmt-body">
        <div class="cmt-head"><b data-usr="${esc(u.username)}">@${esc(u.username)}</b><small>${timeAgo(c.ts)}</small></div>
        <div class="cmt-text">${esc(c.text)}</div>
        <div class="cmt-actions"><button data-reply="${c.id}">Reply</button></div>
        ${c.replies.length?`<div class="replies">${c.replies.map(r=>{
          const ru = Store.userById(r.user)||{username:'unknown',avatar:''};
          return `<div class="cmt"><img class="avatar av-24" src="${esc(ru.avatar)}" alt="" width="24" height="24"><div class="cmt-body"><div class="cmt-head"><b data-usr="${esc(ru.username)}">@${esc(ru.username)}</b><small>${timeAgo(r.ts)}</small></div><div class="cmt-text">${esc(r.text)}</div></div></div>`;
        }).join('')}</div>`:''}
      </div>
    </div>`;
  }).join('');
  box.querySelectorAll('[data-usr]').forEach(b=>b.addEventListener('click', ()=>goProfile(b.dataset.usr)));
  box.querySelectorAll('[data-reply]').forEach(b=>b.addEventListener('click', ()=>{
    const target = p.comments.find(c=>c.id===b.dataset.reply);
    const cu = Store.userById(target.user);
    document.getElementById('cmt-input').value = '@'+cu.username+' ';
    document.getElementById('cmt-input').focus();
  }));
}
function submitComment(){
  const me = Store.me(); const inp = document.getElementById('cmt-input');
  const text = inp.value.trim(); if(!text) return;
  const posts = Store.allPosts(); const p = posts.find(x=>x.id===commentPostId); if(!p) return;
  const replyMatch = text.startsWith('@') && p.comments.find(c=>text.toLowerCase().startsWith('@'+(Store.userById(c.user)?.username||'').toLowerCase()));
  if(replyMatch){
    replyMatch.replies.push({id:'r'+Date.now(), user:me.id, text, ts:Date.now()});
    pushNotif(replyMatch.user,'reply',me.id,p.id,'replied to your comment');
  } else {
    p.comments.push({id:'c'+Date.now(), user:me.id, text, ts:Date.now(), replies:[]});
    pushNotif(p.user,'comment',me.id,p.id,'commented on your '+(p.type==='video'?'video':'photo'));
  }
  Store.savePosts(posts);
  inp.value=''; renderComments();
  // update counters everywhere
  document.querySelectorAll(`[data-comment="${p.id}"] span`).forEach(s=>s.textContent=p.comments.length);
  toast('Comment posted');
}

/* ---------- messages ---------- */
let activeConvo = null;
function renderConvos(){
  const me = Store.me();
  const convos = Store.convos();
  const box = document.getElementById('conv-list');
  box.innerHTML = convos.map(c=>{
    const u = Store.userById(c.user)||{username:'unknown',avatar:''};
    const last = c.messages[c.messages.length-1];
    return `<div class="conv ${activeConvo===c.id?'on':''}" data-convo="${c.id}" role="button" tabindex="0">
      <img class="avatar av-48" src="${esc(u.avatar)}" alt="" width="48" height="48">
      <div class="meta"><b>${esc(u.name)}</b><small>${last?esc((last.from===me.id?'You: ':'')+last.text):'Say hello'}</small></div>
      ${c.unread?'<span class="unread"></span>':''}
    </div>`;
  }).join('') || `<div class="empty">${icon('chat')}<b>No conversations</b></div>`;
  box.querySelectorAll('[data-convo]').forEach(el=>{
    el.addEventListener('click', ()=>openConvo(el.dataset.convo));
    el.addEventListener('keydown', e=>{ if(e.key==='Enter') openConvo(el.dataset.convo); });
  });
}
function openConvo(id){
  activeConvo = id;
  const me = Store.me();
  const convos = Store.convos(); const c = convos.find(x=>x.id===id); if(!c) return;
  c.unread = false; Store.saveConvos(convos);
  const u = Store.userById(c.user);
  document.getElementById('chat-head-name').textContent = u.name;
  document.getElementById('chat-head-uname').textContent = '@'+u.username;
  document.getElementById('chat-head-avatar').src = u.avatar;
  document.getElementById('chat-empty').style.display = 'none';
  document.getElementById('chat-body').style.display = 'flex';
  document.getElementById('chat-input-row').style.display = 'flex';
  const body = document.getElementById('chat-body');
  body.innerHTML = c.messages.map(m=>`
    <div class="bubble ${m.from===me.id?'me':'them'}">${esc(m.text)}<time>${timeAgo(m.ts)}</time></div>`).join('');
  body.scrollTop = body.scrollHeight;
  renderConvos(); renderShell();
}
function sendMessage(){
  const me = Store.me(); const inp = document.getElementById('msg-input');
  const text = inp.value.trim(); if(!text || !activeConvo) return;
  const convos = Store.convos(); const c = convos.find(x=>x.id===activeConvo);
  c.messages.push({from:me.id, text, ts:Date.now()});
  Store.saveConvos(convos);
  inp.value=''; openConvo(activeConvo);
  // demo auto-reply so the chat feels alive
  setTimeout(()=>{
    const cs = Store.convos(); const cc = cs.find(x=>x.id===activeConvo); if(!cc) return;
    cc.messages.push({from:cc.user, text:['Nice! ✦','Agreed!','Haha true','Let\'s talk more about this'][Math.floor(Math.random()*4)], ts:Date.now()});
    Store.saveConvos(cs);
    if(activeConvo===cc.id) openConvo(cc.id); else { cc.unread=true; Store.saveConvos(cs); renderConvos(); renderShell(); }
  }, 1200);
}
function initMessages(){
  renderConvos();
  document.getElementById('msg-send').addEventListener('click', sendMessage);
  document.getElementById('msg-input').addEventListener('keydown', e=>{ if(e.key==='Enter') sendMessage(); });
}

/* ---------- wire global comment modal ---------- */
document.addEventListener('DOMContentLoaded', ()=>{
  const page = document.body.dataset.page;
  if(page==='notifications') renderNotifications();
  if(page==='messages') initMessages();
  // comment modal markup
  const mr = document.getElementById('modals-root');
  if(mr && !document.getElementById('cmt-modal')){
    mr.insertAdjacentHTML('beforeend', `
    <div class="modal-back" id="cmt-modal" role="dialog" aria-modal="true" aria-label="Comments">
      <div class="modal">
        <div class="modal-head"><h3>Comments <small style="color:var(--faint)" id="cmt-total">0</small></h3><button class="icon-btn" data-close aria-label="Close">${icon('x')}</button></div>
        <div id="cmt-list" style="max-height:46dvh;overflow-y:auto"></div>
        <div class="cmt-input-row">
          <input class="input" id="cmt-input" placeholder="Add a comment..." maxlength="300" aria-label="Comment">
          <button class="btn btn-primary" id="cmt-send" aria-label="Send comment">${icon('send')}</button>
        </div>
      </div>
    </div>`);
    document.getElementById('cmt-send').addEventListener('click', submitComment);
    document.getElementById('cmt-input').addEventListener('keydown', e=>{ if(e.key==='Enter') submitComment(); });
  }
});