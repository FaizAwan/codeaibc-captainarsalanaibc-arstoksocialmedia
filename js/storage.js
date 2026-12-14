/* ============ ARSTOK — LocalStorage demo database ============ */
'use strict';
const LS = {
  get(k, d){ try{ const v = localStorage.getItem('arstok_'+k); return v ? JSON.parse(v) : d; }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem('arstok_'+k, JSON.stringify(v)); }catch(e){ console.warn('Storage full', e); } },
  del(k){ localStorage.removeItem('arstok_'+k); }
};

const VID = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/';
const img = (seed,w,h)=>`https://picsum.photos/seed/${seed}/${w}/${h}`;

function seedUsers(){
  const mk = (id,username,name,bio,s)=>({id,username,name,bio,avatar:img('av-'+s,200,200),followers:[],following:[],likes:[],saved:[],pass:btoa('demo123')});
  return [
    mk('u_neo','neo','Kael Neo','Motion designer crafting neon futures. Demo account — log in with neo / demo123.','neo'),
    mk('u_nova','nova','Nova Sterling','Digital artist ✦ neon dreams & chrome skies','nova'),
    mk('u_luna','luna','Luna Reyes','Night photographer. City lights hunter.','luna'),
    mk('u_kai','kai','Kai Mercer','Tech reviews & futuristic gadgets.','kai'),
    mk('u_vex','vex','Vex Orion','Synthwave producer 🎧 new track every Friday','vex'),
    mk('u_aria','aria','Aria Chen','Fashion, design and everything aesthetic.','aria')
  ];
}
function seedPosts(){
  const t = Date.now(), H = 3600e3;
  const c = (id,u,txt,r)=>({id,user:u,text:txt,ts:t-H*2,replies:r||[]});
  return [
    {id:'p1',user:'u_nova',type:'video',src:VID+'BigBuckBunny.mp4',caption:'Chasing neon sunsets tonight ✦ which city should I render next?',tags:['neonart','digitalart','sunset'],category:'Art',music:'Vex Orion — Chrome Sky',likes:['u_neo','u_luna','u_kai'],comments:[c('c1','u_luna','This color grading is unreal 🔥'),c('c2','u_vex','The vibes match my new track perfectly',[{id:'r1',user:'u_nova',text:'That it does 🎧',ts:t-H}])],ts:t-H*3},
    {id:'p2',user:'u_vex',type:'video',src:VID+'ForBiggerBlazes.mp4',caption:'Studio session for the new synthwave EP. Turn it up.',tags:['synthwave','music','studio'],category:'Music',music:'Vex Orion — Midnight Drive (demo)',likes:['u_nova'],comments:[],ts:t-H*5},
    {id:'p3',user:'u_luna',type:'image',images:[img('arstok-city1',800,1100),img('arstok-city2',800,1100),img('arstok-city3',800,1100)],caption:'3am city lights. Swipe for the full set ✦',tags:['photography','nightcity','aesthetic'],category:'Photography',music:'',likes:['u_neo','u_aria'],comments:[c('c3','u_aria','Slide 2 is a masterpiece')],ts:t-H*7},
    {id:'p4',user:'u_kai',type:'video',src:VID+'ForBiggerEscapes.mp4',caption:'Unboxing the future — holographic display first look!',tags:['tech','gadgets','future'],category:'Tech',music:'Original sound — kai',likes:['u_neo','u_vex','u_nova'],comments:[],ts:t-H*9},
    {id:'p5',user:'u_aria',type:'image',images:[img('arstok-fashion1',800,1100),img('arstok-fashion2',800,1100)],caption:'Chrome & silk. New collection drop soon.',tags:['fashion','design','style'],category:'Fashion',music:'',likes:[],comments:[],ts:t-H*11},
    {id:'p6',user:'u_neo',type:'video',src:VID+'ForBiggerFun.mp4',caption:'My first ARSTOK render — welcome to the future.',tags:['motion','3d','neonart'],category:'Art',music:'Nova Sterling — Pulse',likes:['u_nova','u_luna'],comments:[c('c4','u_nova','Welcome to ARSTOK ✦')],ts:t-H*13},
    {id:'p7',user:'u_nova',type:'image',images:[img('arstok-art1',800,1100)],caption:'“Chrome Bloom” — finished piece from last night\'s stream.',tags:['digitalart','neonart'],category:'Art',music:'',likes:['u_kai'],comments:[],ts:t-H*16},
    {id:'p8',user:'u_luna',type:'video',src:VID+'Sintel.mp4',caption:'Cinematic mode test through the old town.',tags:['cinematic','photography'],category:'Photography',music:'Ambient loops — luna',likes:[],comments:[],ts:t-H*20},
    {id:'p9',user:'u_kai',type:'image',images:[img('arstok-tech1',800,1100),img('arstok-tech2',800,1100),img('arstok-tech3',800,1100),img('arstok-tech4',800,1100)],caption:'Desk setup 2.0 — full tour tomorrow.',tags:['tech','setup','workspace'],category:'Tech',music:'',likes:['u_neo'],comments:[],ts:t-H*24},
    {id:'p10',user:'u_vex',type:'video',src:VID+'TearsOfSteel.mp4',caption:'Visualizer for “Midnight Drive” — out now on ARSTOK.',tags:['synthwave','music','visualizer'],category:'Music',music:'Vex Orion — Midnight Drive',likes:['u_aria','u_kai'],comments:[],ts:t-H*28},
    {id:'p11',user:'u_aria',type:'video',src:VID+'ElephantsDream.mp4',caption:'Behind the scenes of the chrome & silk shoot.',tags:['fashion','bts'],category:'Fashion',music:'Original sound — aria',likes:[],comments:[],ts:t-H*32},
    {id:'p12',user:'u_neo',type:'image',images:[img('arstok-mono1',800,1100),img('arstok-mono2',800,1100)],caption:'Monochrome studies. Which one goes on the wall?',tags:['design','monochrome','art'],category:'Art',music:'',likes:['u_vex','u_aria'],comments:[],ts:t-H*36}
  ];
}
function seedNotifs(){
  const t = Date.now();
  return [
    {id:'n1',type:'follow',from:'u_nova',post:'',text:'started following you',ts:t-1800e3,read:false},
    {id:'n2',type:'like',from:'u_luna',post:'p1',text:'liked your video',ts:t-5400e3,read:false},
    {id:'n3',type:'comment',from:'u_vex',post:'p6',text:'commented: “That it does 🎧”',ts:t-86400e3,read:true},
    {id:'n4',type:'mention',from:'u_aria',post:'',text:'mentioned you in a comment',ts:t-2*86400e3,read:true}
  ];
}
function seedConvos(){
  const t = Date.now();
  return [
    {id:'cv1',user:'u_nova',unread:true,messages:[
      {from:'u_nova',text:'Hey! Loved your first render 🔥',ts:t-3600e3},
      {from:'u_neo',text:'Thanks Nova! Yours are next level ✦',ts:t-3500e3},
      {from:'u_nova',text:'Want to collab on a neon series?',ts:t-1200e3}]},
    {id:'cv2',user:'u_kai',unread:false,messages:[
      {from:'u_kai',text:'That holographic display video drops Friday.',ts:t-86400e3},
      {from:'u_neo',text:'Can\'t wait 👀',ts:t-86000e3}]}
  ];
}

const Store = {
  seed(){
    if(!LS.get('users',null)){ LS.set('users',seedUsers()); LS.set('posts',seedPosts()); LS.set('notifs',seedNotifs()); LS.set('convos',seedConvos()); }
    // ensure demo account always exists
    const users = LS.get('users',[]);
    if(!users.some(u=>u.username==='neo')){ LS.set('users',seedUsers()); }
  },
  users(){ return LS.get('users',[]); },
  saveUsers(u){ LS.set('users',u); },
  posts(){ return LS.get('posts',[]).filter(p=>!(p.type==='video' && (p.src||'').startsWith('blob:'))); },
  allPosts(){ return LS.get('posts',[]); },
  savePosts(p){ LS.set('posts',p); },
  notifs(){ return LS.get('notifs',[]); },
  saveNotifs(n){ LS.set('notifs',n); },
  convos(){ return LS.get('convos',[]); },
  saveConvos(c){ LS.set('convos',c); },
  session(){ return LS.get('session',null); },
  setSession(id){ LS.set('session',id); },
  me(){
    const s = this.session(); if(!s) return null;
    return this.users().find(u=>u.id===s) || null;
  },
  userByusername(un){ return this.users().find(u=>u.username.toLowerCase()===un.toLowerCase()); },
  userById(id){ return this.users().find(u=>u.id===id); },
  postById(id){ return this.allPosts().find(p=>p.id===id); }
};
Store.seed();