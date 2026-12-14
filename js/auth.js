/* ============ ARSTOK auth: login / signup (localStorage demo) ============ */
"use strict";

function renderAuthPage(app, query) {
  const isSignup = currentRoute() === "signup";
  app.innerHTML =
    '<div class="auth-wrap"><div class="auth-card">' +
    '<h1>' + (isSignup ? "Create your account" : "Welcome back") + "</h1>" +
    '<p class="lead">' + (isSignup
      ? "Join ARSTOK to like, comment, follow and upload short videos and images."
      : "Log in to continue scrolling, liking and posting on ARSTOK.") + "</p>" +
    '<div id="authError" class="form-error" hidden></div>' +
    '<form id="authForm" novalidate>' +
    (isSignup
      ? '<div class="field"><label for="auUser">Username</label><input id="auUser" autocomplete="username" maxlength="20" placeholder="e.g. neon.nova"><p class="hint">Letters, numbers, dots and underscores only.</p></div>'
      : "") +
    '<div class="field"><label for="auEmail">Email</label><input id="auEmail" type="email" autocomplete="email" placeholder="you@example.com"></div>' +
    '<div class="field"><label for="auPass">Password</label><input id="auPass" type="password" autocomplete="' + (isSignup ? "new-password" : "current-password") + '" minlength="6" placeholder="At least 6 characters"></div>' +
    '<button class="btn btn-primary btn-block" type="submit">' + (isSignup ? "Sign up" : "Log in") + "</button>" +
    "</form>" +
    '<p class="auth-switch">' + (isSignup
      ? 'Already have an account? <a href="#/login">Log in</a>'
      : 'New to ARSTOK? <a href="#/signup">Create an account</a>') + "</p>" +
    '<div class="trust"><span>Free forever</span><span>No ads</span><span>Your data stays local</span></div>' +
    "</div></div>";

  const errBox = $("#authError");
  const showErr = msg => { errBox.textContent = msg; errBox.hidden = false; };

  $("#authForm").addEventListener("submit", e => {
    e.preventDefault();
    errBox.hidden = true;
    const email = $("#auEmail").value.trim().toLowerCase();
    const pass = $("#auPass").value;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showErr("Please enter a valid email address."); return; }
    if (pass.length < 6) { showErr("Password must be at least 6 characters."); return; }
    const users = ARSTOK.users();

    if (isSignup) {
      const username = $("#auUser").value.trim().toLowerCase();
      if (!/^[a-z0-9._]{3,20}$/.test(username)) { showErr("Username must be 3-20 characters (a-z, 0-9, dot, underscore)."); return; }
      if (users.some(u => u.email === email)) { showErr("This email is already registered. Try logging in."); return; }
      if (users.some(u => u.username === username)) { showErr("Username is taken. Pick another."); return; }
      const user = {
        id: "u_" + Date.now(), username, name: username, email,
        pass: btoa(pass), /* demo only — real apps must hash on a server */
        avatar: "https://picsum.photos/seed/" + encodeURIComponent(username) + "/100/100",
        bio: "New on ARSTOK."
      };
      users.push(user);
      ARSTOK.set(ARSTOK.LS.users, users);
      ARSTOK.set(ARSTOK.LS.session, user.id);
      toast("Account created. Welcome to ARSTOK!", "success");
      navigate("#/");
    } else {
      const user = users.find(u => u.email === email);
      if (!user || user.pass !== btoa(pass)) { showErr("Wrong email or password."); return; }
      ARSTOK.set(ARSTOK.LS.session, user.id);
      toast("Logged in as @" + user.username, "success");
      navigate("#/");
    }
    renderNav();
  });
}