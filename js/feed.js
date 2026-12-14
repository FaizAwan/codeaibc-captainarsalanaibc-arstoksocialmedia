/* ============ ARSTOK — home feed + explore page ============ */
'use strict';

/* ---------- HOME FEED ---------- */
let feedPosts = [], activeVideo = null;

function tagHTML(tags){ return (tags||[]).map(t=>`<a class="tag" href="explore.html?q=%23${encodeURIComponent(t)}">#${esc(t)}</a>`).join(' '); }

function buildCard(p, me){
  const u = Store.userById(p.user) || {username:'unknown', name:'Unknown', avatar:''};
  const liked = me && p.likes.includes(me.id);
  const saved = me && (me.saved||[]).includes(p.id);
  const followed = me && (me.following||[]).includes(p.user);
  const media = p.type==='video'
    ? `<video src="${esc(p.src)}" loop playsinline preload="metadata" ${p.poster?`poster="${esc(p.poster)}"`:''}></video>`
    : p.images.map((s,i)=>`<img class="car-img ${i===0?'on':''}" src="${esc(s)}" alt="Post image ${i+1} by ${esc(u.username)}" loading="lazy">`).join('');
  const dots = p.type==='image' && p.images.length>1
    ? `<div class="car-dots">${p.images.map((_,i)=>`<i class="${i===0?'on':''}"></i>`).join('')}</div>
       <button class="car-arrow prev" aria-label="Previous image">${icon('chevL')}</button>
       <button class="car-arrow next" aria-label="Next image">${icon('chevR')}</button>` : '';
  return `
  <article class="v-card" data-post="${p.id}">
    <div class="v-media">${media}
      <div class="v-shade"></div>
      ${p.type==='video'?`<div class="v-progress"><i></i></div>
      <button class="v-mute" aria-label="Mute or unmute">${icon('vol')}</button>
      <div class="v-play">${icon('play')}</div>`:''}
      ${dots}
    </div>
    <div class="v-top">
      <span class="v-tab on">For You</span><span class="v-tab">Following</span>
    </div>
    <div class="v-info">
      <div class="v-creator">
        <img class="avatar av-40 av-ring" src="${esc(u.avatar)}" alt="${esc(u.username)} avatar" width="40" height="40">
        <span class="uname">@${esc(u.username)}</span>
        <button class="follow-pill ${followed?'ing':'not'}" data-follow="${p.user}">${followed?'Following':'Follow'}</button>
      </div>
      <p class="v-desc">${esc(p.caption)} ${tagHTML(p.tags)}</p>
      ${p.music?`<div class="v-music">${icon('music')}<span>${esc(p.music)}</span></div>`:''}
    </div>
    <div class="v-actions">
      <button class="v-act ${liked?'liked':''}" data-like="${p.id}" aria-label="Like">${icon('heart')}<span>${p.likes.length}</span></button>
      <button class="v-act" data-comment="${p.id}" aria-label="Comments">${icon('comment')}<span>${p.comments.length}</span></button>
      <button class="v-act" data-share="${p.id}" aria-label="Share">${icon('share')}<span>Share</span></button>
      <button class="v-act ${saved?'saved':''}" data-save="${p.id}" aria-label="Save">${icon('bookmark')}<span>${saved?'Saved':'Save'}</span></button>
    </div>
  </article>`;
}

function renderFeed(){
  const me = Store.me();
  feedPosts = Store.posts().sort((a,b)=>b.ts-a.ts);
  const feed = document.getElementById('feed');
  if(!feedPosts.length){
    feed.innerHTML = `<div class="empty">${icon('film')}<b>No posts yet</b><span>Be the first to create something amazing.</span><a class="btn btn-primary" href="upload.html">Create post</a></div>`;
    return;
  }
  feed.innerHTML = feedPosts.map(p=>buildCard(p, me)).join('');
  wireFeed(feed);
}

function wireFeed(root){
  // video playback: play the most visible card
  const vids = [...root.querySelectorAll('video')];
  if('IntersectionObserver' in window){
    const io = new IntersectionObserver(entries=>{
      entries.forEach(en=>{
        const v = en.target;
        if(en.intersectionRatio > 0.6){
          v.play().catch(()=>{});
          activeVideo = v;
        } else { v.pause(); }
      });
    }, {threshold:[0,.6,1]});
    vids.forEach(v=>io.observe(v));
  }
  root.addEventListener('timeupdate', e=>{
    if(e.target.tagName!=='VIDEO') return;
    const v = e.target, bar = v.closest('.v-card')?.querySelector('.v-progress i');
    if(bar && v.duration) bar.style.width = (v.currentTime/v.duration*100)+'%';
  });
  root.addEventListener('click', e=>{
    const card = e.target.closest('.v-card'); if(!card) return;
    const post = Store.postById(card.dataset.post); const me = Store.me();
    // tap to pause/play (video only, not on buttons)
    const vid = card.querySelector('video');
    const onBtn = e.target.closest('button, a');
    if(vid && !onBtn){
      if(vid.paused){ vid.play().catch(()=>{}); card.querySelector('.v-play').classList.remove('show'); }
      else { vid.pause(); card.querySelector('.v-play').classList.add('show'); }
      return;
    }
    const likeB = e.target.closest('[data-like]');
    if(likeB){ toggleLike(likeB.dataset.like, el=>updateActBtn(el, 'like')); return; }
    const saveB = e.target.closest('[data-save]');
    if(saveB){ toggleSave(saveB.dataset.save, el=>updateActBtn(el,'save')); return; }
    const cmB = e.target.closest('[data-comment]');
    if(cmB){ openComments(cmB.dataset.comment); return; }
    const shB = e.target.closest('[data-share]');
    if(shB){ openShare(shB.dataset.share); return; }
    const flB = e.target.closest('[data-follow]');
    if(flB){ toggleFollow(flB.dataset.follow, el=>updateFollowBtn(el)); return; }
    // carousel arrows
    const arr = e.target.closest('.car-arrow');
    if(arr){ carousel(card, arr.classList.contains('next')?1:-1); return; }
    if(e.target.closest('.v-mute') && vid){
      vid.muted = !vid.muted;
      card.querySelector('.v-mute').innerHTML = icon(vid.muted?'mute':'vol');
      if(!vid.muted) vid.volume = .8;
    }
  });
}
function updateActBtn(el, kind){
  const card = el.closest('.v-card, .g-item') || document;
  const p = Store.postById(el.dataset[kind]); if(!p) return;
  const me = Store.me();
  if(kind==='like'){ el.classList.toggle('liked', p.likes.includes(me.id)); el.querySelector('span').textContent = p.likes.length; }
  if(kind==='save'){ const on=(me.saved||[]).includes(p.id); el.classList.toggle('saved', on); el.querySelector('span').textContent = on?'Saved':'Save'; }
}
function carousel(card, dir){
  const imgs = [...card.querySelectorAll('.car-img')]; if(imgs.length<2) return;
  let idx = imgs.findIndex(i=>i.classList.contains('on'));
  imgs[idx].classList.remove('on');
  idx = (idx+dir+imgs.length)%imgs.length;
  imgs[idx].classList.add('on');
  card.querySelectorAll('.car-dots i').forEach((d,i)=>d.classList.toggle('on', i===idx));
}

/* ---------- EXPLORE PAGE ---------- */
const CATS = ['All','Art','Music','Photography','Tech','Fashion'];
let exploreTab = 'videos', exploreCat = 'All', exploreQ = '';

function renderExplore(){
  const me = Store.me();
  const posts = Store.posts().sort((a,b)=>b.likes.length-a.likes.length);
  const users = Store.users().filter(u=>!me || u.id!==me.id);
  const q = exploreQ.toLowerCase().replace('#','');
  let list = posts;
  if(exploreCat!=='All') list = list.filter(p=>p.category===exploreCat);
  if(q) list = list.filter(p=> p.caption.toLowerCase().includes(q) || (p.tags||[]).some(t=>t.includes(q)) || (Store.userById(p.user)?.username||'').includes(q));
  const grid = document.getElementById('explore-grid');
  const head = document.getElementById('explore-count');
  if(exploreTab==='creators'){
    const cl = q ? users.filter(u=>u.username.includes(q)||u.name.toLowerCase().includes(q)) : users;
    head.textContent = `${cl.length} creators`;
    grid.className = 'grid-creators';
    grid.innerHTML = cl.length ? cl.map(u=>`
      <div class="card creator-card">
        <img class="avatar av-64 av-ring" src="${esc(u.avatar)}" alt="${esc(u.username)}" width="64" height="64">
        <b>@${esc(u.username)}</b><p>${esc(u.bio||'')}</p>
        <button class="follow-pill ${me&&(me.following||[]).includes(u.id)?'ing':'not'}" data-follow="${u.id}">${me&&(me.following||[]).includes(u.id)?'Following':'Follow'}</button>
      </div>`).join('')
      : emptyHTML('user','No creators found');
  } else if(exploreTab==='hashtags'){
    const counts = {};
    posts.forEach(p=>(p.tags||[]).forEach(t=>counts[t]=(counts[t]||0)+1));
    let tags = Object.entries(counts).sort((a,b)=>b[1]-a[1]);
    if(q) tags = tags.filter(([t])=>t.includes(q));
    head.textContent = `${tags.length} hashtags`;
    grid.className = 'tag-row';
    grid.innerHTML = tags.length ? tags.map(([t,n])=>`<a class="tag-chip" href="explore.html?q=%23${encodeURIComponent(t)}">#${esc(t)}<small>${n} posts</small></a>`).join('')
      : emptyHTML('search','No hashtags found');
  } else {
    const want = exploreTab==='videos' ? 'video' : 'image';
    const fl = list.filter(p=>p.type===want);
    head.textContent = `${fl.length} ${want==='video'?'videos':'image posts'}`;
    grid.className = 'grid-posts';
    grid.innerHTML = fl.length ? fl.map(p=>{
      const u = Store.userById(p.user)||{};
      const thumb = p.type==='video' ? '' : p.images[0];
      return `<div class="g-item" data-open="${p.id}" tabindex="0" role="button" aria-label="Open post by ${esc(u.username)}">
        ${p.type==='video' ? `<video src="${esc(p.src)}#t=1" preload="metadata" muted></video>` : `<img src="${esc(thumb)}" alt="Post by ${esc(u.username)}" loading="lazy">`}
        <span class="g-badge">${icon(p.type==='video'?'play':'image')}${p.type==='video'?'Video':'Photos'}</span>
        <div class="g-ov">${icon('heart')} ${p.likes.length} ${icon('comment')} ${p.comments.length}</div>
      </div>`;
    }).join('') : emptyHTML('search','Nothing here yet');
  }
}
function emptyHTML(ic, msg){ return `<div class="empty" style="grid-column:1/-1">${icon(ic)}<b>${msg}</b></div>`; }

function initExplore(){
  const params = new URLSearchParams(location.search);
  if(params.get('q')){ exploreQ = params.get('q'); document.getElementById('explore-search').value = exploreQ; }
  if(params.get('focus')) document.getElementById('explore-search').focus();
  renderExplore();
  document.querySelectorAll('.chip').forEach(c=>c.addEventListener('click', ()=>{
    document.querySelectorAll('.chip').forEach(x=>x.classList.toggle('on', x===c));
    exploreCat = c.dataset.cat; renderExplore();
  }));
  document.querySelectorAll('.tab').forEach(t=>t.addEventListener('click', ()=>{
    document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('on', x===t));
    exploreTab = t.dataset.tab; renderExplore();
  }));
  let deb;
  document.getElementById('explore-search').addEventListener('input', e=>{
    clearTimeout(deb); deb = setTimeout(()=>{ exploreQ = e.target.value.trim(); renderExplore(); }, 250);
  });
  document.getElementById('explore-grid').addEventListener('click', e=>{
    const fl = e.target.closest('[data-follow]'); if(fl){ toggleFollow(fl.dataset.follow, el=>updateFollowBtn(el)); return; }
    const it = e.target.closest('[data-open]');
    if(it) openComments(it.dataset.open);
  });
  document.getElementById('explore-grid').addEventListener('keydown', e=>{
    if(e.key==='Enter'){ const it = e.target.closest('[data-open]'); if(it) openComments(it.dataset.open); }
  });
}
document.addEventListener('DOMContentLoaded', ()=>{
  if(document.body.dataset.page==='feed') renderFeed();
  if(document.body.dataset.page==='explore') initExplore();
});