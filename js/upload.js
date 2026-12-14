/* upload.js — ARSTOK upload page: validation, previews, publish to LocalStorage */
(function () {
  'use strict';

  var MAX_VIDEO = 50 * 1024 * 1024;  // 50 MB
  var MAX_IMAGE = 5 * 1024 * 1024;   // 5 MB
  var MAX_FILES = 10;

  var drop = document.getElementById('up-drop');
  var input = document.getElementById('up-file');
  var preview = document.getElementById('up-preview');
  var progress = document.getElementById('up-progress');
  var progressFill = document.getElementById('up-progress-fill');
  var progressLabel = document.getElementById('up-progress-label');
  var errorEl = document.getElementById('up-error');
  var form = document.getElementById('upload-form');

  var files = []; // {file, url, kind, isData}

  function isVideo(f) { return f.type === 'video/mp4' || f.type === 'video/webm'; }
  function isImage(f) { return f.type.indexOf('image/') === 0; }

  function showError(msg) {
    errorEl.textContent = msg || '';
  }

  function addFiles(list) {
    showError('');
    var accepted = 0;
    Array.prototype.forEach.call(list, function (f) {
      if (files.length >= MAX_FILES) { showError('Maximum ' + MAX_FILES + ' files per post.'); return; }
      if (isVideo(f)) {
        if (f.size > MAX_VIDEO) { showError('"' + f.name + '" is over the 50 MB video limit.'); return; }
        files.push({ file: f, url: URL.createObjectURL(f), kind: 'video', isData: false });
        accepted++;
      } else if (isImage(f)) {
        if (f.size > MAX_IMAGE) { showError('"' + f.name + '" is over the 5 MB image limit.'); return; }
        files.push({ file: f, url: URL.createObjectURL(f), kind: 'image', isData: false });
        accepted++;
      } else {
        showError('"' + f.name + '" is not a supported file type.');
      }
    });
    if (accepted) renderPreview();
  }

  function renderPreview() {
    preview.innerHTML = '';
    preview.hidden = files.length === 0;
    files.forEach(function (item, i) {
      var cell = document.createElement('div');
      cell.className = 'preview-cell';
      var media;
      if (item.kind === 'video') {
        media = document.createElement('video');
        media.src = item.url;
        media.controls = true;
        media.muted = true;
        media.playsInline = true;
      } else {
        media = document.createElement('img');
        media.src = item.url;
        media.alt = 'Preview ' + (i + 1);
        media.loading = 'lazy';
      }
      media.className = 'preview-media';
      var remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'preview-remove';
      remove.setAttribute('aria-label', 'Remove file ' + (i + 1));
      remove.textContent = '×';
      remove.addEventListener('click', function () {
        URL.revokeObjectURL(item.url);
        files.splice(i, 1);
        renderPreview();
      });
      cell.appendChild(media);
      cell.appendChild(remove);
      preview.appendChild(cell);
    });
  }

  /* Simulated progress while converting small images to data URLs */
  function runProgress(done) {
    progress.hidden = false;
    var pct = 0;
    var timer = setInterval(function () {
      pct = Math.min(100, pct + 8 + Math.random() * 14);
      progressFill.style.width = pct + '%';
      progressLabel.textContent = pct < 100 ? 'Processing files… ' + Math.round(pct) + '%' : 'Finishing up…';
      if (pct >= 100) {
        clearInterval(timer);
        setTimeout(function () { progress.hidden = true; progressFill.style.width = '0%'; done(); }, 250);
      }
    }, 90);
  }

  function toDataURL(item, cb) {
    var reader = new FileReader();
    reader.onload = function () { cb(reader.result); };
    reader.onerror = function () { cb(null); };
    reader.readAsDataURL(item.file);
  }

  function parseTags(text) {
    return text.split(/\s+/).map(function (t) { return t.trim(); })
      .filter(function (t) { return t.charAt(0) === '#'; })
      .map(function (t) { return t.toLowerCase(); });
  }

  function publish(e) {
    e.preventDefault();
    var me = window.me ? me() : null;
    if (!me) { toast('Please log in to publish.', 'error'); location.href = 'login.html'; return; }
    if (!files.length) { showError('Add at least one video or image first.'); return; }

    var caption = document.getElementById('up-caption').value.trim();
    var tags = parseTags(document.getElementById('up-tags').value);
    var category = document.getElementById('up-cat').value;
    var privacyEl = form.querySelector('input[name="privacy"]:checked');
    var privacy = privacyEl ? privacyEl.value : 'public';
    var kind = files[0].kind;

    runProgress(function () {
      var pending = files.length;
      var stored = new Array(files.length);
      if (!pending) return finish();
      files.forEach(function (item, i) {
        if (item.kind === 'image' && item.file.size <= MAX_IMAGE) {
          toDataURL(item, function (data) {
            stored[i] = data || item.url;
            if (--pending === 0) finish();
          });
        } else {
          stored[i] = item.url; // videos: session-only object URL
          pending--;
          if (pending === 0) finish();
        }
      });

      function finish() {
        var posts = allPosts();
        var post = {
          id: 'p' + Date.now(),
          userId: me.id,
          type: kind === 'video' ? 'video' : 'images',
          src: kind === 'video' ? stored[0] : null,
          images: kind === 'video' ? [] : stored,
          caption: caption,
          tags: tags,
          category: category,
          privacy: privacy,
          likes: [],
          comments: [],
          createdAt: Date.now(),
          sessionOnly: kind === 'video'
        };
        posts.push(post);
        savePosts(posts);
        files.forEach(function (item) { if (!item.isData) URL.revokeObjectURL(item.url); });
        files = [];
        renderPreview();
        form.reset();
        preview.hidden = true;
        toast(kind === 'video'
          ? 'Published! Note: demo videos play for this session only.'
          : 'Published! Your post is now in the feed.', 'success');
        setTimeout(function () { location.href = 'index.html'; }, 900);
      }
    });
  }

  function resetAll() {
    files.forEach(function (item) { URL.revokeObjectURL(item.url); });
    files = [];
    renderPreview();
    form.reset();
    showError('');
    toast('Upload cancelled.', 'info');
  }

  if (!drop) return;
  drop.addEventListener('click', function () { input.click(); });
  drop.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
  input.addEventListener('change', function () { addFiles(input.files); input.value = ''; });

  ['dragenter', 'dragover'].forEach(function (ev) {
    drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('on'); });
  });
  ['dragleave', 'drop'].forEach(function (ev) {
    drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('on'); });
  });
  drop.addEventListener('drop', function (e) {
    if (e.dataTransfer && e.dataTransfer.files) addFiles(e.dataTransfer.files);
  });

  form.addEventListener('submit', publish);
  document.getElementById('up-cancel').addEventListener('click', resetAll);
})();