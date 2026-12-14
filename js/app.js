/* ============ ARSTOK — app shell, icons, shared helpers ============ */
'use strict';

/* ---- inline SVG icon set (original, stroke-based) ---- */
const ICONS = {
  home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  compass:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  plus:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  chat:'<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-3-.4-4.2-1.1L3 20l1.1-5.3A8.5 8.5 0 1 1 21 11.5z"/>',
  bell:'<path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M10.3 21a2 2 0 0 0 3.4 0"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/>',
  logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4-4"/>',
  heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/>',
  comment:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  share:'<path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><path d="m16 6-4-4-4 4M12 2v13"/>',
  bookmark:'<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
  music:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  vol:'<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
  mute:'<path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6M16 9l6 6"/>',
  x:'<path d="M18 6 6 18M6 6l12 12"/>',
  send:'<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
  image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
  film:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M7 4v16M17 4v16M2 9h5M2 15h5M17 9h5M17 15h5"/>',
  check:'<path d="m20 6-11 11-5-5"/>',
  chevL:'<path d="m15 18-6-6 6-6"/>',
  chevR:'<path d="m9 18 6-6-6-6"/>',
  edit:'<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  lock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18"/>',
  mail:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
  shield:'<path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10z"/>',
  doc:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 13h6M9 17h6"/>',
  flame:'<path d="M12 22c4.4 0 7-2.8 7-6.5 0-4-3-5.5-3-9.5-2 1-3 2.5-3 5-1.5-1-2-3-2-5-3 2-6 5.5-6 9.5C5 19.2 7.6 22 12 22z"/>',
  userPlus:'<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6"/><path d="M19 8v6M16 11h6"/>',
  at:'<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/>',
  play:'<path d="M8 5v14l11-7z"/>',
  pause:'<path d="M6 5h4v14H6zM14 5h4v14h-4z"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>'
};
const FILL_ICONS = ['play','pause'];
function icon(name, cls){
  const fill = FILL_ICONS.includes(name);
  return `<svg class="ic ${cls||''}" viewBox="0 0 24 24" ${fill?'fill="currentColor" stroke="none"':'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"'} aria-hidden="true">${ICONS[name]||''}</svg>`;
}
const LOGO_SVG = `<svg viewBox="0 0 48 48" role="img" aria-label="ARSTOK logo"><defs><linearGradient id="lgA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset="1" stop-color="#a855f7"/></linearGradient></defs><path d="M24 5 41 43h-7L24 19 14 43H7Z" fill="url(#lgA)"/><path d="M16 33h16" stroke="url(#lgA)" stroke-width="4" stroke-linecap="round"/></svg>`;

/* ---- helpers ---- */
const esc = s => String(s??'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function timeAgo(ts){
  const s = Math.floor((Date.now()-ts)/1000);
  if(s<60) return 'just now';
  const m=Math.floor(s/60), h=Math.floor(m/60), d=Math.floor(h/24);
  if(m<60) return m+'m ago'; if(h<24) return h+'h ago'; if(d<7) return d+'d ago';
  return new Date(ts).toLocaleDateString();
}
function toast(msg, isErr){
  const box = document.getElementById('toasts'); if(!box) return;
  const el = document.createElement('div');
  el.className = 'toast'+(isErr?' err':'');
  el.innerHTML = icon(isErr?'x':'check')+`<span>${esc(msg)}</span>`;
  box.appendChild(el);
  setTimeout(()=>{ el.style.opacity='0'; el.style.transition='.3s'; setTimeout(()=>el.remove(),320); }, 2400);
}
function requireAuth(){
  if(!Store.me()){ location.href='login.html'; return false; }
  return true;
}
function goProfile(username){ location.href='profile.html?u='+encodeURIComponent(username); }

/* ---- shell injection ---- */
const NAV = [
  {href:'index.html', ic:'home', label:'Home', id:'feed'},
  {href:'explore.html', ic:'compass', label:'Explore', id:'explore'},
  {href:'upload.html', ic:'plus', label:'Create', id:'upload'},
  {href:'messages.html', ic:'chat', label:'Messages', id:'messages', badge:'convos'},
  {href:'notifications.html', ic:'bell', label:'Notifications', id:'notifications', badge:'notifs'},
  {href:'profile.html', ic:'user', label:'Profile', id:'profile'},
  {href:'settings.html', ic:'gear', label:'Settings', id:'settings'}
];
function unreadCount(kind){
  const me = Store.me(); if(!me) return 0;
  if(kind==='notifs') return Store.notifs().filter(n=>!n.read && n.to!==me.id).length;
  return Store.convos().filter(c=>c.unread && c.user!==me.id).length;
}
function renderShell(){
  const page = document.body.dataset.page || '';
  const me = Store.me();
  const sb = document.getElementById('sidebar-root');
  if(sb){
    sb.className = 'sidebar';
    sb.innerHTML = `
      <a class="brand" href="index.html">${LOGO_SVG}<span class="brand-name">ARS<span>TOK</span></span></a>
      ${NAV.map(n=>{
        const badge = n.badge ? unreadCount(n.badge) : 0;
        return `<a class="side-link ${page===n.id?'active':''}" href="${n.href}">${icon(n.ic)}<span class="lbl">${n.label}</span>${badge?`<span class="badge">${badge}</span>`:''}</a>`;
      }).join('')}
      <div class="side-spacer"></div>
      <a class="side-link" href="about.html">${icon('globe')}<span class="lbl">About</span></a>
      <button class="side-link" id="logout-btn" type="button">${icon('logout')}<span class="lbl">Log out</span></button>
      ${me?`<a class="side-user" href="profile.html"><img class="avatar av-40 av-ring" src="${esc(me.avatar)}" alt="Your avatar" width="40" height="40"><span class="su-meta"><b style="font-size:.88rem;display:block">${esc(me.name)}</b><small style="color:var(--faint)">@${esc(me.username)}</small></span></a>`:''}`;
    const lo = document.getElementById('logout-btn');
    if(lo) lo.addEventListener('click', ()=>{ LS.del('session'); location.href='login.html'; });
  }
  const mt = document.getElementById('mobile-top');
  if(mt){
    const nb = unreadCount('notifs');
    mt.innerHTML = `
      <a class="brand" href="index.html" style="padding:0">${LOGO_SVG}<span class="brand-name" style="font-size:1.1rem">ARS<span>TOK</span></span></a>
      <div style="display:flex;gap:2px">
        <a class="icon-btn" href="explore.html" aria-label="Search">${icon('search')}</a>
        <a class="icon-btn" href="notifications.html" aria-label="Notifications">${icon('bell')}${nb?`<span class="badge" style="position:absolute;top:4px;right:4px">${nb}</span>`:''}</a>
      </div>`;
  }
  const bn = document.getElementById('bottom-nav');
  if(bn){
    const items = [NAV[0],NAV[1],NAV[2],NAV[3],NAV[5]];
    bn.innerHTML = items.map(n=> n.id==='upload'
      ? `<a href="upload.html" class="bn-create" aria-label="Create post">${icon('plus')}</a>`
      : `<a class="${page===n.id?'active':''}" href="${n.href}">${icon(n.ic)}<span>${n.label}</span></a>`).join('');
  }
  const mr = document.getElementById('modals-root');
  if(mr && !mr.dataset.built){
    mr.dataset.built = '1';
    mr.innerHTML = `<div id="toasts"></div>
      <div class="modal-back" id="share-modal" role="dialog" aria-modal="true" aria-label="Share post">
        <div class="modal">
          <div class="modal-head"><h3>Share post</h3><button class="icon-btn" data-close aria-label="Close">${icon('x')}</button></div>
          <div class="field"><label>Post link</label><input class="input" id="share-link" readonly></div>
          <div style="display:flex;gap:10px;margin-top:14px">
            <button class="btn btn-primary btn-block" id="copy-link">${icon('share')} Copy link</button>
            <button class="btn btn-ghost" id="share-msg">${icon('send')} Send in message</button>
          </div>
          <p class="hint" style="margin-top:10px">Demo share — links are simulated within this prototype.</p>
        </div>
      </div>`;
  }
}

/* ---- share modal ---- */
let shareTarget = '';
function openShare(postId){
  shareTarget = postId;
  const m = document.getElementById('share-modal'); if(!m) return;
  m.querySelector('#share-link').value = `https://arstok.app/p/${postId}`;
  m.classList.add('open');
}
function closeModals(){ document.querySelectorAll('.modal-back.open').forEach(m=>m.classList.remove('open')); }
document.addEventListener('click', e=>{
  if(e.target.matches('.modal-back')) closeModals();
  if(e.target.closest('[data-close]')) closeModals();
});
document.addEventListener('keydown', e=>{ if(e.key==='Escape') closeModals(); });
document.addEventListener('click', e=>{
  const cp = e.target.closest('#copy-link');
  if(cp){
    const inp = document.getElementById('share-link');
    navigator.clipboard?.writeText(inp.value).then(()=>toast('Link copied')).catch(()=>toast('Copy not available here', true));
  }
  const sm = e.target.closest('#share-msg');
  if(sm){
    const me = Store.me(); if(!me) return;
    const convos = Store.convos();
    const cv = convos[0];
    if(cv){ cv.messages.push({from:me.id, text:'Check this post: '+shareTarget, ts:Date.now()}); Store.saveConvos(convos); toast('Sent to '+ (Store.userById(cv.user)?.username||'chat')); closeModals(); }
  }
});

/* ---- settings page ---- */
function initSettings(){
  const me = Store.me(); if(!me) return;
  const $ = id=>document.getElementById(id);
  const nameF=$('set-name'), userF=$('set-username'), bioF=$('set-bio'), avF=$('set-avatar'), avPrev=$('set-avatar-prev');
  nameF.value=me.name; userF.value=me.username; bioF.value=me.bio||''; avPrev.src=me.avatar;
  avF.addEventListener('change', ()=>{
    const f = avF.files[0]; if(!f) return;
    if(!f.type.startsWith('image/')) return toast('Please choose an image file', true);
    if(f.size > 3*1024*1024) return toast('Image must be under 3 MB', true);
    const r = new FileReader();
    r.onload = ()=>{ avPrev.src = r.result; avPrev.dataset.new = r.result; };
    r.readAsDataURL(f);
  });
  $('set-account-form').addEventListener('submit', e=>{
    e.preventDefault();
    const un = userF.value.trim().toLowerCase();
    if(!/^[a-z0-9_]{3,20}$/.test(un)) return toast('Username: 3-20 letters, numbers, _', true);
    if(un!==me.username && Store.userByusername(un)) return toast('Username already taken', true);
    const users = Store.users(); const u = users.find(x=>x.id===me.id);
    u.name = nameF.value.trim() || u.name; u.username = un; u.bio = bioF.value.trim();
    if(avPrev.dataset.new) u.avatar = avPrev.dataset.new;
    Store.saveUsers(users);
    toast('Profile updated'); renderShell();
  });
  // preferences (persisted, real effect)
  const prefs = LS.get('prefs', {accent:'p', notifLikes:true, notifFollows:true, private:false, motion:false});
  const applyPrefs = ()=>{
    const root = document.documentElement;
    root.style.setProperty('--primary', prefs.accent==='c'?'#22d3ee':prefs.accent==='b'?'#3b82f6':'#a855f7');
    document.body.classList.toggle('reduce-motion', !!prefs.motion);
  };
  if(prefs.motion){ const st=document.createElement('style'); st.textContent='*{animation-duration:.01ms!important;transition-duration:.01ms!important}'; document.head.appendChild(st); }
  applyPrefs();
  document.querySelectorAll('.accent-dot').forEach(d=>{
    d.classList.toggle('on', d.dataset.accent===prefs.accent);
    d.addEventListener('click', ()=>{ prefs.accent=d.dataset.accent; LS.set('prefs',prefs); document.querySelectorAll('.accent-dot').forEach(x=>x.classList.toggle('on',x===d)); applyPrefs(); toast('Accent updated'); });
  });
  const wire = (id,key)=>{ const el=$(id); el.checked=!!prefs[key]; el.addEventListener('change',()=>{ prefs[key]=el.checked; LS.set('prefs',prefs); toast('Preference saved'); }); };
  wire('pref-likes','notifLikes'); wire('pref-follows','notifFollows'); wire('pref-private','private'); wire('pref-motion','motion');
  $('theme-note').addEventListener('click', ()=>toast('ARSTOK is dark-first — light theme coming soon'));
}

/* ---- boot ---- */
document.addEventListener('DOMContentLoaded', ()=>{
  const boot = document.getElementById('boot');
  renderShell();
  const page = document.body.dataset.page;
  if(!['login','signup'].includes(page) && !Store.me() && page!=='public'){ /* public pages viewable */ }
  if(page==='settings') initSettings();
  setTimeout(()=>{ if(boot){ boot.classList.add('hide'); setTimeout(()=>boot.remove(), 550); } }, 700);
});