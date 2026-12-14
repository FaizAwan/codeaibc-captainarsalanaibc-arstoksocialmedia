/* ============ ARSTOK data layer: seed data, localStorage, IndexedDB ============ */
"use strict";

const ARSTOK = {
  LS: {
    users: "arstok_users",
    session: "arstok_session",
    posts: "arstok_posts",
    likes: "arstok_likes",
    follows: "arstok_follows",
    comments: "arstok_comments",
    commentLikes: "arstok_comment_likes",
    seeded: "arstok_seeded_v1"
  },
  get(key, fallback) {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch { return fallback; }
  },
  set(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* quota */ }
  },
  /* ---------- IndexedDB for uploaded media blobs ---------- */
  db: null,
  openDB() {
    if (this.db) return Promise.resolve(this.db);
    return new Promise((res, rej) => {
      const req = indexedDB.open("arstok_media", 1);
      req.onupgradeneeded = () => req.result.createObjectStore("media");
      req.onsuccess = () => { this.db = req.result; res(this.db); };
      req.onerror = () => rej(req.error);
    });
  },
  async putMedia(id, blob) {
    const db = await this.openDB();
    return new Promise((res, rej) => {
      const tx = db.transaction("media", "readwrite");
      tx.objectStore("media").put(blob, id);
      tx.oncomplete = res; tx.onerror = () => rej(tx.error);
    });
  },
  async getMedia(id) {
    const db = await this.openDB();
    return new Promise((res, rej) => {
      const req = db.transaction("media").objectStore("media").get(id);
      req.onsuccess = () => res(req.result || null);
      req.onerror = () => rej(req.error);
    });
  },
  async deleteMedia(id) {
    const db = await this.openDB();
    return new Promise((res) => {
      const tx = db.transaction("media", "readwrite");
      tx.objectStore("media").delete(id);
      tx.oncomplete = res;
    });
  },

  /* ---------- current user / auth helpers ---------- */
  me() {
    const id = this.get(this.LS.session, null);
    if (!id) return null;
    return this.get(this.LS.users, []).find(u => u.id === id) || null;
  },
  users() { return this.get(this.LS.users, []); },
  userById(id) { return this.users().find(u => u.id === id) || null; },
  posts() { return this.get(this.LS.posts, []); },
  postById(id) { return this.posts().find(p => p.id === id) || null; },
  likes() { return this.get(this.LS.likes, {}); },      // {postId:[userIds]}
  follows() { return this.get(this.LS.follows, {}); },  // {viewerId:[creatorIds]}
  comments() { return this.get(this.LS.comments, {}); },// {postId:[{id,userId,text,ts,likes,replyTo}]}
  commentLikes() { return this.get(this.LS.commentLikes, {}); }, // {commentId:[userIds]}

  isLiked(postId, uid) { return uid ? (this.likes()[postId] || []).includes(uid) : false; },
  isFollowing(creatorId, uid) { return uid ? (this.follows()[uid] || []).includes(creatorId) : false; },
  likeCount(post) { return (this.likes()[post.id] || []).length + post.baseLikes; },
  followerCount(creatorId) {
    const base = (this.seedUsers().find(u => u.id === creatorId) || {}).baseFollowers || 0;
    let extra = 0;
    Object.values(this.follows()).forEach(list => { if (list.includes(creatorId)) extra++; });
    return base + extra;
  },
  commentsFor(postId) { return this.comments()[postId] || []; },
  commentCount(postId) { return this.commentsFor(postId).length; },

  /* ---------- seed demo data ---------- */
  seedUsers() {
    return [
      { id: "u1", username: "neon.nova",  name: "Nova",  baseFollowers: 128400, avatar: "https://picsum.photos/seed/av1/100/100", bio: "Neon artist. City lights after dark." },
      { id: "u2", username: "kai.moves",  name: "Kai",   baseFollowers: 54200,  avatar: "https://picsum.photos/seed/av2/100/100", bio: "Dancer. Motion is my language." },
      { id: "u3", username: "zara.frames",name: "Zara",  baseFollowers: 89100,  avatar: "https://picsum.photos/seed/av3/100/100", bio: "Cinematic shorts, every day." },
      { id: "u4", username: "orbit.dev",  name: "Orbit", baseFollowers: 23800,  avatar: "https://picsum.photos/seed/av4/100/100", bio: "Code + camera. Building in public." },
      { id: "u5", username: "mira.beats", name: "Mira",  baseFollowers: 76300,  avatar: "https://picsum.photos/seed/av5/100/100", bio: "Music producer. Bass heavy." }
    ];
  },
  seedPosts() {
    const V = "https://storage.googleapis.com/gtv-videos-bucket/sample/";
    return [
      { id: "p1", userId: "u1", type: "video", src: V + "ForBiggerBlazes.mp4",  thumb: "https://picsum.photos/seed/th1/540/960",  caption: "City lights hit different at 2am #neon #nightvibe", tags: ["neon", "nightvibe"], baseLikes: 12400, views: 184000 },
      { id: "p2", userId: "u2", type: "video", src: V + "ForBiggerJoyrides.mp4", thumb: "https://picsum.photos/seed/th2/540/960",  caption: "New routine drop #dance #motion", tags: ["dance", "motion"], baseLikes: 8300, views: 96000 },
      { id: "p3", userId: "u3", type: "image", src: "https://picsum.photos/seed/arstok3/720/1280", thumb: "https://picsum.photos/seed/arstok3/540/960", caption: "Golden hour frame #photography #aesthetic", tags: ["photography", "aesthetic"], baseLikes: 5600, views: 61000 },
      { id: "p4", userId: "u4", type: "video", src: V + "ForBiggerEscapes.mp4", thumb: "https://picsum.photos/seed/th4/540/960",  caption: "Shipping v3 today #code #buildinpublic", tags: ["code", "buildinpublic"], baseLikes: 3100, views: 42000 },
      { id: "p5", userId: "u5", type: "video", src: V + "ForBiggerFun.mp4",     thumb: "https://picsum.photos/seed/th5/540/960",  caption: "Bass test, headphones ON #music #bass", tags: ["music", "bass"], baseLikes: 9700, views: 132000 },
      { id: "p6", userId: "u1", type: "image", src: "https://picsum.photos/seed/arstok6/720/1280", thumb: "https://picsum.photos/seed/arstok6/540/960", caption: "Neon reflections #neon #aesthetic", tags: ["neon", "aesthetic"], baseLikes: 7200, views: 88000 },
      { id: "p7", userId: "u3", type: "video", src: V + "Sintel.mp4",           thumb: "https://picsum.photos/seed/th7/540/960",  caption: "Cinematic cut #film #cinematic", tags: ["film", "cinematic"], baseLikes: 15200, views: 210000 },
      { id: "p8", userId: "u2", type: "image", src: "https://picsum.photos/seed/arstok8/720/1280", thumb: "https://picsum.photos/seed/arstok8/540/960", caption: "Studio light study #photography", tags: ["photography"], baseLikes: 2400, views: 31000 },
      { id: "p9", userId: "u5", type: "video", src: V + "ForBiggerMeltdowns.mp4", thumb: "https://picsum.photos/seed/th9/540/960", caption: "Late night studio session #music #nightvibe", tags: ["music", "nightvibe"], baseLikes: 6100, views: 74000 },
      { id: "p10", userId: "u4", type: "image", src: "https://picsum.photos/seed/arstok10/720/1280", thumb: "https://picsum.photos/seed/arstok10/540/960", caption: "Desk setup reset #code #setup", tags: ["code", "setup"], baseLikes: 1800, views: 26000 }
    ];
  },
  seedComments() {
    return {
      p1: [{ id: "c1", userId: "u2", text: "This transition is unreal", ts: Date.now() - 8e6, likes: 210, replyTo: null },
           { id: "c2", userId: "u5", text: "What LUT is this?", ts: Date.now() - 5e6, likes: 44, replyTo: null }],
      p2: [{ id: "c3", userId: "u1", text: "Steps tutorial when?", ts: Date.now() - 9e6, likes: 88, replyTo: null }],
      p5: [{ id: "c4", userId: "u3", text: "Bass is clean", ts: Date.now() - 3e6, likes: 130, replyTo: null }]
    };
  },
  seed() {
    if (this.get(this.LS.seeded, false)) return;
    this.set(this.LS.posts, this.seedPosts());
    this.set(this.LS.comments, this.seedComments());
    this.set(this.LS.seeded, true);
  }
};
ARSTOK.seed();