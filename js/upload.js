/* ============ ARSTOK upload: file picker, validation, preview, save ============ */
"use strict";

function renderUploadPage(app) {
  const me = ARSTOK.me();
  if (!me) {
    app.innerHTML = '<div class="auth-wrap"><div class="auth-card"><h1>Log in to upload</h1>' +
      '<p class="lead">Create a free account to share your videos and images on ARSTOK.</p>' +
      '<a class="btn btn-primary btn-block" href="#/login">Log in / Sign up</a></div></div>';
    return;
  }
  app.innerHTML =
    '<div class="page" style="max-width:560px">' +
    '<h1 class="page-title">Upload</h1>' +
    '<p class="page-sub">Share a short video or an image with the ARSTOK community.</p>' +
    '<form id="uploadForm" novalidate>' +
    '<div class="dropzone" id="dropzone" role="button" tabindex="0" aria-label="Choose a video or image file">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 16V4m0 0-4 4m4-4 4 4"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg>' +
      "<p><b>Tap to choose a file</b></p><p class='hint' style='color:var(--muted);font-size:.8rem;margin-top:4px'>MP4 / WebM video or JPG / PNG / WebP image · max 25 MB</p>" +
      '<input type="file" id="fileInput" accept="video/mp4,video/webm,image/jpeg,image/png,image/webp" hidden>' +
    "</div>" +
    '<div id="previewWrap" hidden></div>' +
    '<div class="field" style="margin-top:16px"><label for="capInput">Caption</label>' +
    '<textarea id="capInput" rows="3" maxlength="200" placeholder="Write a caption… use #hashtags"></textarea>' +
    '<p class="hint">Hashtags help people discover your post.</p></div>' +
    '<div class="progress" id="upProgress" hidden><div class="progress-bar" id="upBar"></div></div>' +
    '<button class="btn btn-primary btn-block" type="submit" id="upBtn" disabled>Post to ARSTOK</button>' +
    "</form></div>";

  const dz = $("#dropzone"), fi = $("#fileInput"), preview = $("#previewWrap");
  let file = null, objectURL = null;

  const openPicker = () => fi.click();
  dz.addEventListener("click", openPicker);
  dz.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openPicker(); } });
  ["dragover", "dragenter"].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.add("drag"); }));
  ["dragleave", "drop"].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.remove("drag"); }));
  dz.addEventListener("drop", e => { if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); });
  fi.addEventListener("change", () => { if (fi.files[0]) handleFile(fi.files[0]); });

  function handleFile(f) {
    const isVideo = f.type.startsWith("video/");
    const isImage = f.type.startsWith("image/");
    if (!isVideo && !isImage) { toast("Invalid file type. Use MP4, WebM, JPG, PNG or WebP.", "error"); return; }
    if (f.size > 25 * 1024 * 1024) { toast("File too large. Maximum size is 25 MB.", "error"); return; }
    file = f;
    if (objectURL) URL.revokeObjectURL(objectURL);
    objectURL = URL.createObjectURL(f);
    preview.hidden = false;
    preview.innerHTML = '<div class="preview-box">' +
      (isVideo
        ? '<video src="' + objectURL + '" controls muted playsinline></video>'
        : '<img src="' + objectURL + '" alt="Selected image preview">') +
      "</div>";
    $("#upBtn").disabled = false;
    toast("File ready: " + f.name, "success");
  }

  $("#uploadForm").addEventListener("submit", async e => {
    e.preventDefault();
    if (!file) { toast("Choose a file first", "error"); return; }
    const caption = $("#capInput").value.trim();
    if (caption.length < 3) { toast("Caption must be at least 3 characters", "error"); return; }
    const btn = $("#upBtn");
    btn.disabled = true; btn.textContent = "Uploading…";
    const prog = $("#upProgress"), bar = $("#upBar");
    prog.hidden = false;
    /* simulated progress while encoding/saving */
    let pct = 0;
    const timer = setInterval(() => { pct = Math.min(pct + 12, 90); bar.style.width = pct + "%"; }, 120);
    try {
      const id = "up_" + Date.now();
      await ARSTOK.putMedia(id, file);
      const tags = [...caption.matchAll(/#([\w]+)/g)].map(m => m[1].toLowerCase()).slice(0, 5);
      const posts = ARSTOK.posts();
      posts.unshift({
        id, userId: me.id, type: file.type.startsWith("video/") ? "video" : "image",
        src: "", local: true, thumb: objectURL, caption, tags,
        baseLikes: 0, views: Math.floor(Math.random() * 50) + 1
      });
      ARSTOK.set(ARSTOK.LS.posts, posts);
      clearInterval(timer);
      bar.style.width = "100%";
      toast("Upload complete! Your post is live.", "success");
      setTimeout(() => navigate("#/profile"), 700);
    } catch (err) {
      clearInterval(timer);
      toast("Upload failed: storage error. Try a smaller file.", "error");
      btn.disabled = false; btn.textContent = "Post to ARSTOK";
    }
  });
}