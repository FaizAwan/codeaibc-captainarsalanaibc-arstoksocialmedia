/* ============ ARSTOK — demo authentication (LocalStorage only) ============ */
'use strict';
/* NOTE: this is a clearly-labelled FRONT-END DEMO auth system.
   Credentials live in your browser's localStorage. It is NOT secure
   real-world authentication — connect a backend before production. */

const pwEye = btn=>{
  const inp = document.getElementById(btn.dataset.for);
  inp.type = inp.type==='password' ? 'text' : 'password';
};
document.querySelectorAll('.pw-eye').forEach(b=>b.addEventListener('click', ()=>pwEye(b)));

function strengthOf(pw){
  let s = 0;
  if(pw.length>=6) s++; if(pw.length>=10) s++;
  if(/[A-Z]/.test(pw) && /[0-9]/.test(pw)) s++;
  return s;
}
function showView(id){
  document.querySelectorAll('.auth-view').forEach(v=>v.style.display='none');
  document.getElementById(id).style.display='flex';
}
function fieldErr(id, msg){
  const el = document.getElementById(id);
  el.textContent = msg; el.classList.add('show');
}
function clearErrs(form){ form.querySelectorAll('.err').forEach(e=>{e.textContent='';e.classList.remove('show');}); }

/* ---- LOGIN ---- */
const loginForm = document.getElementById('login-form');
if(loginForm){
  loginForm.addEventListener('submit', e=>{
    e.preventDefault(); clearErrs(loginForm);
    const id = document.getElementById('login-id').value.trim();
    const pw = document.getElementById('login-pw').value;
    const u = Store.users().find(x=>x.username.toLowerCase()===id.toLowerCase() || x.email===id.toLowerCase());
    if(!u || u.pass!==btoa(pw)) return fieldErr('login-err','Wrong username/email or password.');
    Store.setSession(u.id);
    toast('Welcome back, '+u.name.split(' ')[0]+' ✦');
    setTimeout(()=>location.href='index.html', 500);
  });
  const fp = document.getElementById('show-forgot');
  if(fp) fp.addEventListener('click', e=>{ e.preventDefault(); showView('view-forgot'); });
}

/* ---- FORGOT / RESET (demo flow) ---- */
const forgotForm = document.getElementById('forgot-form');
if(forgotForm){
  let resetEmail = '';
  forgotForm.addEventListener('submit', e=>{
    e.preventDefault(); clearErrs(forgotForm);
    resetEmail = document.getElementById('fp-email').value.trim().toLowerCase();
    const u = Store.users().find(x=>x.email===resetEmail);
    if(!u) return fieldErr('fp-err','No demo account found with that email.');
    showView('view-reset');
  });
  const resetForm = document.getElementById('reset-form');
  resetForm.addEventListener('submit', e=>{
    e.preventDefault(); clearErrs(resetForm);
    const p1 = document.getElementById('rp1').value, p2 = document.getElementById('rp2').value;
    if(p1.length<6) return fieldErr('rp-err','Password must be at least 6 characters.');
    if(p1!==p2) return fieldErr('rp-err','Passwords do not match.');
    const users = Store.users(); const u = users.find(x=>x.email===resetEmail);
    u.pass = btoa(p1); Store.saveUsers(users);
    toast('Password updated — log in with it now');
    setTimeout(()=>showView('view-login'), 800);
  });
  document.querySelectorAll('[data-back-login]').forEach(b=>b.addEventListener('click', ()=>showView('view-login')));
}

/* ---- SIGNUP ---- */
const signupForm = document.getElementById('signup-form');
if(signupForm){
  const pw = document.getElementById('su-pw');
  pw.addEventListener('input', ()=>{
    const bar = document.getElementById('pw-strength');
    const s = strengthOf(pw.value);
    bar.className = s<=1?'':(s===2?'mid':'good');
  });
  const avIn = document.getElementById('su-avatar');
  avIn.addEventListener('change', ()=>{
    const f = avIn.files[0]; if(!f) return;
    if(!f.type.startsWith('image/')) return;
    if(f.size>3*1024*1024){ fieldErr('su-err','Profile picture must be under 3 MB.'); return; }
    const r = new FileReader();
    r.onload = ()=>{ document.getElementById('su-avatar-prev').src = r.result; document.getElementById('su-avatar-prev').dataset.new = r.result; };
    r.readAsDataURL(f);
  });
  signupForm.addEventListener('submit', e=>{
    e.preventDefault(); clearErrs(signupForm);
    const name = document.getElementById('su-name').value.trim();
    const username = document.getElementById('su-username').value.trim().toLowerCase();
    const email = document.getElementById('su-email').value.trim().toLowerCase();
    const p1 = pw.value, p2 = document.getElementById('su-pw2').value;
    if(name.length<2) return fieldErr('su-err','Please enter your full name.');
    if(!/^[a-z0-9_]{3,20}$/.test(username)) return fieldErr('su-err','Username: 3-20 letters, numbers or _ .');
    if(!/^\S+@\S+\.\S+$/.test(email)) return fieldErr('su-err','Please enter a valid email.');
    if(p1.length<6) return fieldErr('su-err','Password must be at least 6 characters.');
    if(p1!==p2) return fieldErr('su-err','Passwords do not match.');
    const users = Store.users();
    if(users.some(u=>u.username===username)) return fieldErr('su-err','That username is taken.');
    if(users.some(u=>u.email===email)) return fieldErr('su-err','That email is already registered.');
    const nu = {id:'u_'+Date.now(), username, name, email, bio:'New on ARSTOK ✦', avatar:document.getElementById('su-avatar-prev').dataset.new || `https://picsum.photos/seed/av-${username}/200/200`, followers:[], following:[], likes:[], saved:[], pass:btoa(p1)};
    users.push(nu); Store.saveUsers(users);
    Store.setSession(nu.id);
    toast('Welcome to ARSTOK, '+name.split(' ')[0]+' ✦');
    setTimeout(()=>location.href='index.html', 600);
  });
}