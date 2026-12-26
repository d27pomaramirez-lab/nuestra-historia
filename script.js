(function () {
  'use strict';

  // ===== STATE =====
  var db = null;
  var firebaseReady = false;
  var isAdmin = false;

  var categories = [];
  var currentCategoryId = null;
  var albumPhotos = [];
  var viewerIndex = 0;
  var lightboxPhotos = [];
  var lightboxIndex = 0;

  // ===== INIT =====
  function init() {
    updateCounter();
    setInterval(updateCounter, 60000);
    renderMoments();
    renderQuotes();
    initFirebase();
    initPetals();
    initEventListeners();
    initAutoScroll();
    initDragScroll();
    scheduleAnimations();
  }

  // ===== FIREBASE =====
  function isFirebaseConfigured() {
    return FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.apiKey !== 'TU_API_KEY';
  }

  function initFirebase() {
    if (!isFirebaseConfigured()) {
      hide('albums-grid');
      show('albums-setup');
      el('fab-admin').style.display = 'none';
      return;
    }

    firebase.initializeApp(FIREBASE_CONFIG);
    db = firebase.firestore();

    firebase.auth().signInAnonymously().then(function () {
      firebaseReady = true;
      listenToCategories();
    }).catch(function (err) {
      console.error('Auth error:', err);
    });
  }

  function listenToCategories() {
    db.collection('categories').orderBy('order', 'asc').onSnapshot(function (snap) {
      categories = snap.docs.map(function (doc) {
        return Object.assign({ id: doc.id }, doc.data());
      });
      renderAlbumsGrid();
    }, function (err) {
      console.error('Categories error:', err);
    });
  }

  // ===== COUNTER =====
  function updateCounter() {
    var now = new Date();
    var start = FECHA_INICIO;
    if (now < start) return;

    var months = (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth());
    var tempDate = new Date(start.getTime());
    tempDate.setMonth(tempDate.getMonth() + months);
    if (tempDate > now) {
      months--;
      tempDate = new Date(start.getTime());
      tempDate.setMonth(tempDate.getMonth() + months);
    }

    var diff = now - tempDate;
    var days = Math.floor(diff / 86400000);
    diff -= days * 86400000;
    var hours = Math.floor(diff / 3600000);
    diff -= hours * 3600000;
    var minutes = Math.floor(diff / 60000);

    var em = el('counter-months');
    var ed = el('counter-days');
    var eh = el('counter-hours');
    var emin = el('counter-minutes');
    if (em) em.textContent = months;
    if (ed) ed.textContent = days;
    if (eh) eh.textContent = hours;
    if (emin) emin.textContent = minutes;
  }

  // ===== MOMENTS =====
  function renderMoments() {
    var track = el('moments-track');
    if (!track) return;

    var html = '';
    MOMENTOS.forEach(function (m, idx) {
      if (idx === 0) {
        html += '<article class="moment-card moment-card--intro">';
        html += '<div class="moment-card__body">';
        html += '<span class="moment-card__icon">\u2726</span>';
        html += '<h3 class="moment-card__title">' + esc(m.titulo) + '</h3>';
        html += '<p class="moment-card__date">' + esc(m.fecha) + '</p>';
        html += '</div></article>';
        return;
      }

      var hasImg = !!m.imagen;
      var cls = hasImg ? 'moment-card moment-card--has-image' : 'moment-card moment-card--text-only';

      html += '<article class="' + cls + '">';
      if (hasImg) {
        html += '<img src="' + m.imagen + '" alt="' + esc(m.titulo) + '" class="moment-card__img" loading="lazy" onerror="this.style.display=\'none\'">';
        html += '<div class="moment-card__overlay"></div>';
      }
      html += '<div class="moment-card__body">';
      html += '<p class="moment-card__date">' + esc(m.fecha) + '</p>';
      html += '<h3 class="moment-card__title">' + esc(m.titulo) + '</h3>';
      html += '<p class="moment-card__text moment-card__text--truncated">' + esc(m.texto) + '</p>';
      html += '<button class="moment-card__toggle" data-state="collapsed">Leer más</button>';
      html += '</div></article>';
    });

    track.innerHTML = html;

    track.querySelectorAll('.moment-card__toggle').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var text = btn.previousElementSibling;
        if (btn.dataset.state === 'collapsed') {
          text.classList.remove('moment-card__text--truncated');
          btn.textContent = 'Leer menos';
          btn.dataset.state = 'expanded';
        } else {
          text.classList.add('moment-card__text--truncated');
          btn.textContent = 'Leer más';
          btn.dataset.state = 'collapsed';
        }
      });
    });

    scheduleAnimations();
  }

  // ===== QUOTES =====
  function renderQuotes() {
    var grid = el('quotes-grid');
    if (!grid) return;

    var html = '';
    FRASES.forEach(function (q) {
      html += '<blockquote class="quote-card">';
      html += '<p class="quote-card__text">"' + esc(q.texto) + '"</p>';
      if (q.fuente) html += '<span class="quote-card__source">' + esc(q.fuente) + '</span>';
      html += '</blockquote>';
    });
    grid.innerHTML = html;
    scheduleAnimations();
  }

  // ===== ALBUMS GRID =====
  function renderAlbumsGrid() {
    var grid = el('albums-grid');
    var empty = el('albums-empty');
    if (!grid) return;

    if (categories.length === 0) {
      grid.innerHTML = '';
      if (empty && firebaseReady) show('albums-empty');
      return;
    }
    hide('albums-empty');

    var photoCounts = {};
    db.collection('photos').get().then(function (snap) {
      snap.docs.forEach(function (doc) {
        var cid = doc.data().categoryId;
        photoCounts[cid] = (photoCounts[cid] || 0) + 1;
      });
      buildGrid(photoCounts);
    }).catch(function () {
      buildGrid({});
    });

    function buildGrid(counts) {
      var html = '';
      categories.forEach(function (cat) {
        var n = counts[cat.id] || 0;
        html += '<div class="album-card" data-id="' + cat.id + '">';

        if (cat.coverData) {
          html += '<img src="' + cat.coverData + '" class="album-card__cover" alt="" loading="lazy">';
          html += '<div class="album-card__overlay"></div>';
        } else {
          html += '<div class="album-card__no-cover"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15L16 10L5 21"/></svg></div>';
          html += '<div class="album-card__overlay"></div>';
        }

        html += '<div class="album-card__body">';
        html += '<h3 class="album-card__name">' + esc(cat.name) + '</h3>';
        html += '<span class="album-card__count">' + n + ' foto' + (n !== 1 ? 's' : '') + '</span>';
        html += '</div>';

        if (isAdmin) {
          html += '<button class="album-card__delete" data-delete="' + cat.id + '" title="Eliminar álbum">';
          html += '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6V20a2 2 0 01-2 2H7a2 2 0 01-2-2V6M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>';
          html += '</button>';
        }

        html += '</div>';
      });

      grid.innerHTML = html;
      scheduleAnimations();

      grid.querySelectorAll('.album-card').forEach(function (card) {
        card.addEventListener('click', function (e) {
          if (e.target.closest('.album-card__delete')) return;
          openAlbumView(card.dataset.id);
        });
      });

      grid.querySelectorAll('.album-card__delete').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          deleteCategory(btn.dataset.delete);
        });
      });
    }
  }

  // ===== ALBUM VIEW =====
  function openAlbumView(categoryId) {
    currentCategoryId = categoryId;
    var cat = categories.find(function (c) { return c.id === categoryId; });
    if (!cat) return;

    el('album-view-title').textContent = cat.name;
    el('album-view-desc').textContent = cat.description || '';

    hide('albums');
    show('album-view');
    updateFabContext();

    listenToAlbumPhotos(categoryId);
  }

  function closeAlbumView() {
    currentCategoryId = null;
    hide('album-view');
    show('albums');
    updateFabContext();
    if (albumUnsub) { albumUnsub(); albumUnsub = null; }
  }

  var albumUnsub = null;
  function listenToAlbumPhotos(categoryId) {
    if (albumUnsub) albumUnsub();

    albumUnsub = db.collection('photos')
      .where('categoryId', '==', categoryId)
      .onSnapshot(function (snap) {
        albumPhotos = snap.docs.map(function (doc) {
          return Object.assign({ id: doc.id }, doc.data());
        }).sort(function (a, b) {
          var ta = a.createdAt ? a.createdAt.toMillis() : 0;
          var tb = b.createdAt ? b.createdAt.toMillis() : 0;
          return ta - tb;
        });
        renderAlbumViewer();
      }, function (err) {
        console.error('Photos error:', err);
      });
  }

  function renderAlbumViewer() {
    var viewer = el('album-viewer');
    var thumbs = el('album-thumbs');
    var empty = el('album-photos-empty');

    if (albumPhotos.length === 0) {
      hide('album-viewer');
      thumbs.innerHTML = '';
      show('album-photos-empty');
      return;
    }

    hide('album-photos-empty');
    show('album-viewer');

    if (viewerIndex >= albumPhotos.length) viewerIndex = albumPhotos.length - 1;
    if (viewerIndex < 0) viewerIndex = 0;

    var photo = albumPhotos[viewerIndex];
    el('viewer-photo').src = photo.imageData || photo.url || '';
    el('viewer-photo').alt = photo.caption || '';
    el('viewer-caption').textContent = photo.caption || '';
    el('viewer-caption').style.display = photo.caption ? '' : 'none';
    el('viewer-counter').textContent = (viewerIndex + 1) + ' / ' + albumPhotos.length;

    el('viewer-prev').style.visibility = viewerIndex > 0 ? 'visible' : 'hidden';
    el('viewer-next').style.visibility = viewerIndex < albumPhotos.length - 1 ? 'visible' : 'hidden';

    var html = '';
    albumPhotos.forEach(function (p, i) {
      var active = i === viewerIndex ? ' album-view__thumb--active' : '';
      html += '<div class="album-view__thumb' + active + '" data-index="' + i + '">';
      html += '<img src="' + (p.imageData || p.url || '') + '" alt="" loading="lazy">';
      html += '</div>';
    });
    thumbs.innerHTML = html;

    thumbs.querySelectorAll('.album-view__thumb').forEach(function (thumb) {
      thumb.addEventListener('click', function () {
        viewerIndex = parseInt(thumb.dataset.index, 10);
        renderAlbumViewer();
      });
    });

    var active = thumbs.querySelector('.album-view__thumb--active');
    if (active) active.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }

  function viewerNav(dir) {
    var idx = viewerIndex + dir;
    if (idx >= 0 && idx < albumPhotos.length) {
      viewerIndex = idx;
      renderAlbumViewer();
    }
  }

  // ===== LIGHTBOX =====
  function openLightbox(photos, index) {
    lightboxPhotos = photos;
    lightboxIndex = index;
    updateLightbox();
    show('lightbox');
    document.body.style.overflow = 'hidden';
    el('lightbox-delete').hidden = !isAdmin;
  }

  function closeLightbox() {
    hide('lightbox');
    document.body.style.overflow = '';
  }

  function updateLightbox() {
    var photo = lightboxPhotos[lightboxIndex];
    if (!photo) return;

    el('lightbox-img').src = photo.imageData || photo.url || '';
    el('lightbox-img').alt = photo.caption || '';
    el('lightbox-caption').textContent = photo.caption || '';
    el('lightbox-caption').style.display = photo.caption ? '' : 'none';
    el('lightbox-counter').textContent = (lightboxIndex + 1) + ' / ' + lightboxPhotos.length;

    el('lightbox-prev').style.visibility = lightboxIndex > 0 ? 'visible' : 'hidden';
    el('lightbox-next').style.visibility = lightboxIndex < lightboxPhotos.length - 1 ? 'visible' : 'hidden';
  }

  function lightboxNav(dir) {
    var idx = lightboxIndex + dir;
    if (idx >= 0 && idx < lightboxPhotos.length) {
      lightboxIndex = idx;
      updateLightbox();
    }
  }

  // ===== CATEGORY CRUD =====
  function openCreateCategoryModal() {
    el('form-category').reset();
    var preview = el('cat-preview');
    if (preview) { preview.hidden = true; preview.src = ''; }
    var placeholder = el('cat-placeholder');
    if (placeholder) placeholder.style.display = '';
    show('modal-category');
    document.body.style.overflow = 'hidden';
  }

  function handleCreateCategory(e) {
    e.preventDefault();
    if (!firebaseReady) return;

    var name = el('cat-name').value.trim();
    if (!name) return;

    var desc = el('cat-desc').value.trim();
    var btn = el('btn-create-cat');
    btn.disabled = true;

    var fileInput = el('cat-cover');
    var order = categories.length;

    if (fileInput.files && fileInput.files[0]) {
      resizeImage(fileInput.files[0], 800).then(function (dataUrl) {
        return db.collection('categories').add({
          name: name,
          description: desc,
          coverData: dataUrl,
          order: order,
          createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
      }).then(function () {
        btn.disabled = false;
        closeModal('modal-category');
      }).catch(function (err) {
        console.error('Create category error:', err);
        btn.disabled = false;
      });
    } else {
      db.collection('categories').add({
        name: name,
        description: desc,
        coverData: null,
        order: order,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      }).then(function () {
        btn.disabled = false;
        closeModal('modal-category');
      }).catch(function (err) {
        console.error('Create category error:', err);
        btn.disabled = false;
      });
    }
  }

  function deleteCategory(catId) {
    if (!confirm('¿Eliminar este álbum y todas sus fotos?')) return;
    if (!firebaseReady) return;

    db.collection('photos').where('categoryId', '==', catId).get().then(function (snap) {
      var batch = db.batch();
      snap.docs.forEach(function (doc) { batch.delete(doc.ref); });
      batch.delete(db.collection('categories').doc(catId));
      return batch.commit();
    }).catch(function (err) {
      console.error('Delete category error:', err);
    });
  }

  // ===== PHOTO UPLOAD =====
  function openUploadModal() {
    el('form-upload').reset();
    var preview = el('upload-preview');
    if (preview) { preview.hidden = true; preview.src = ''; }
    var placeholder = el('dropzone-placeholder');
    if (placeholder) placeholder.style.display = '';
    el('upload-progress').hidden = true;
    el('btn-upload').disabled = false;
    show('modal-upload');
    document.body.style.overflow = 'hidden';
  }

  function handleFilePreview(inputId, previewId, placeholderId) {
    var input = el(inputId);
    if (!input) return;
    input.addEventListener('change', function () {
      var preview = el(previewId);
      var placeholder = el(placeholderId);
      if (input.files && input.files[0]) {
        var reader = new FileReader();
        reader.onload = function (e) {
          preview.src = e.target.result;
          preview.hidden = false;
          if (placeholder) placeholder.style.display = 'none';
        };
        reader.readAsDataURL(input.files[0]);
      }
    });
  }

  function handleUpload(e) {
    e.preventDefault();
    if (!firebaseReady || !currentCategoryId) return;

    var fileInput = el('upload-file');
    var caption = el('upload-caption').value.trim();
    if (!fileInput.files || !fileInput.files[0]) return;

    var btn = el('btn-upload');
    btn.disabled = true;

    var bar = el('upload-bar');
    var text = el('upload-text');
    show('upload-progress');
    bar.style.width = '30%';
    text.textContent = 'Comprimiendo...';

    resizeImage(fileInput.files[0], 1200).then(function (dataUrl) {
      bar.style.width = '70%';
      text.textContent = 'Guardando...';

      return db.collection('photos').add({
        imageData: dataUrl,
        categoryId: currentCategoryId,
        caption: caption,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    }).then(function () {
      bar.style.width = '100%';
      text.textContent = '¡Listo!';
      setTimeout(function () {
        closeModal('modal-upload');
        btn.disabled = false;
        el('upload-progress').hidden = true;
      }, 500);
    }).catch(function (err) {
      console.error('Upload error:', err);
      text.textContent = 'Error al guardar';
      btn.disabled = false;
    });
  }

  function deletePhotoFromLightbox() {
    var photo = lightboxPhotos[lightboxIndex];
    if (!photo || !firebaseReady) return;
    if (!confirm('¿Eliminar esta foto?')) return;

    db.collection('photos').doc(photo.id).delete().then(function () {
      closeLightbox();
    }).catch(function (err) {
      console.error('Delete error:', err);
    });
  }

  // ===== IMAGE RESIZE =====
  function resizeImage(file, maxWidth) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () {
        var w = img.width, h = img.height;
        var ratio = Math.min(maxWidth / w, 1);
        var canvas = document.createElement('canvas');
        canvas.width = Math.round(w * ratio);
        canvas.height = Math.round(h * ratio);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.6));
      };
      img.src = URL.createObjectURL(file);
    });
  }

  // ===== ADMIN =====
  function toggleAdmin() {
    if (isAdmin) {
      isAdmin = false;
      updateAdminUI();
      return;
    }
    el('admin-password').value = '';
    hide('password-error');
    show('modal-password');
  }

  function checkPassword() {
    if (el('admin-password').value === ADMIN_PASSWORD) {
      isAdmin = true;
      closeModal('modal-password');
      updateAdminUI();
    } else {
      show('password-error');
    }
  }

  function updateAdminUI() {
    var fab = el('fab-admin');
    if (fab) fab.classList.toggle('is-active', isAdmin);
    updateFabContext();
    renderAlbumsGrid();
  }

  function updateFabContext() {
    var fabAdd = el('fab-add');
    if (!fabAdd) return;

    if (!isAdmin) {
      fabAdd.hidden = true;
      return;
    }

    fabAdd.hidden = false;
  }

  // ===== CLOSE MODAL =====
  function closeModal(id) {
    hide(id);
    if (!document.querySelector('.modal:not([hidden])') && !document.querySelector('.lightbox:not([hidden])')) {
      document.body.style.overflow = '';
    }
  }

  // ===== PETALS =====
  function initPetals() {
    var container = el('petals');
    if (!container || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var count = window.innerWidth < 640 ? 10 : 18;
    for (var i = 0; i < count; i++) {
      var petal = document.createElement('div');
      petal.className = 'petal';
      petal.style.left = Math.random() * 100 + 'vw';
      petal.style.animationDuration = 4 + Math.random() * 3 + 's';
      petal.style.animationDelay = Math.random() * 2 + 's';
      petal.style.opacity = 0.4 + Math.random() * 0.4;
      var size = 6 + Math.random() * 8;
      petal.style.width = size + 'px';
      petal.style.height = size + 'px';
      container.appendChild(petal);
    }
    setTimeout(function () { container.innerHTML = ''; }, 8000);
  }

  // ===== SCROLL ANIMATIONS =====
  function scheduleAnimations() {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.moment-card,.album-card,.quote-card').forEach(function (e) {
        e.classList.add('is-visible');
      });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    document.querySelectorAll('.moment-card:not(.is-visible),.album-card:not(.is-visible),.quote-card:not(.is-visible)').forEach(function (e) {
      observer.observe(e);
    });
  }

  // ===== EVENT LISTENERS =====
  function initEventListeners() {
    // Close modal buttons
    document.querySelectorAll('[data-close]').forEach(function (btn) {
      btn.addEventListener('click', function () { closeModal(btn.dataset.close); });
    });

    // FABs
    el('fab-add').addEventListener('click', function () {
      if (currentCategoryId) {
        openUploadModal();
      } else {
        openCreateCategoryModal();
      }
    });
    el('fab-admin').addEventListener('click', toggleAdmin);

    // Admin password
    el('btn-admin-enter').addEventListener('click', checkPassword);
    el('admin-password').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') checkPassword();
    });

    // Category form
    el('form-category').addEventListener('submit', handleCreateCategory);
    handleFilePreview('cat-cover', 'cat-preview', 'cat-placeholder');

    // Upload form
    el('form-upload').addEventListener('submit', handleUpload);
    handleFilePreview('upload-file', 'upload-preview', 'dropzone-placeholder');

    // Album view back
    el('album-back').addEventListener('click', closeAlbumView);

    // Viewer nav
    el('viewer-prev').addEventListener('click', function () { viewerNav(-1); });
    el('viewer-next').addEventListener('click', function () { viewerNav(1); });
    el('viewer-fullscreen').addEventListener('click', function () {
      if (albumPhotos.length > 0) openLightbox(albumPhotos, viewerIndex);
    });

    // Lightbox
    el('lightbox-close').addEventListener('click', closeLightbox);
    el('lightbox-prev').addEventListener('click', function () { lightboxNav(-1); });
    el('lightbox-next').addEventListener('click', function () { lightboxNav(1); });
    el('lightbox-delete').addEventListener('click', deletePhotoFromLightbox);
    document.querySelector('.lightbox__backdrop').addEventListener('click', closeLightbox);

    // Keyboard
    document.addEventListener('keydown', function (e) {
      var lb = el('lightbox');
      if (lb && !lb.hidden) {
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') lightboxNav(-1);
        if (e.key === 'ArrowRight') lightboxNav(1);
        return;
      }
      if (e.key === 'Escape') {
        var open = document.querySelector('.modal:not([hidden])');
        if (open) closeModal(open.id);
      }
    });

    // Touch swipe on lightbox
    var touchX = 0;
    var lbEl = el('lightbox');
    if (lbEl) {
      lbEl.addEventListener('touchstart', function (e) { touchX = e.changedTouches[0].screenX; }, { passive: true });
      lbEl.addEventListener('touchend', function (e) {
        var diff = touchX - e.changedTouches[0].screenX;
        if (Math.abs(diff) > 60) lightboxNav(diff > 0 ? 1 : -1);
      }, { passive: true });
    }

    // Touch swipe on album viewer stage
    var stageX = 0;
    var stage = el('album-viewer');
    if (stage) {
      stage.addEventListener('touchstart', function (e) { stageX = e.changedTouches[0].screenX; }, { passive: true });
      stage.addEventListener('touchend', function (e) {
        var diff = stageX - e.changedTouches[0].screenX;
        if (Math.abs(diff) > 60) viewerNav(diff > 0 ? 1 : -1);
      }, { passive: true });
    }

    // Moments carousel arrows
    var prevArrow = el('moments-prev');
    var nextArrow = el('moments-next');
    if (prevArrow && nextArrow) {
      var mTrack = el('moments-track');
      prevArrow.addEventListener('click', function () {
        stopAutoScroll();
        var card = mTrack.querySelector('.moment-card');
        if (card) mTrack.scrollBy({ left: -(card.offsetWidth + 20), behavior: 'smooth' });
        setTimeout(startAutoScroll, 5000);
      });
      nextArrow.addEventListener('click', function () {
        stopAutoScroll();
        var card = mTrack.querySelector('.moment-card');
        if (card) mTrack.scrollBy({ left: card.offsetWidth + 20, behavior: 'smooth' });
        setTimeout(startAutoScroll, 5000);
      });
    }
  }

  // ===== HELPERS =====
  function el(id) { return document.getElementById(id); }
  function show(id) { var e = el(id); if (e) e.hidden = false; }
  function hide(id) { var e = el(id); if (e) e.hidden = true; }
  function esc(str) {
    var d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  }

  // ===== AUTO SCROLL =====
  var autoScrollTimer = null;

  function stopAutoScroll() {
    clearInterval(autoScrollTimer);
    autoScrollTimer = null;
  }

  function startAutoScroll() {
    var track = el('moments-track');
    if (!track || autoScrollTimer) return;
    autoScrollTimer = setInterval(function () {
      var card = track.querySelector('.moment-card');
      if (!card) return;
      var step = card.offsetWidth + 20;
      var max = track.scrollWidth - track.clientWidth;
      if (track.scrollLeft >= max - 10) {
        track.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        track.scrollBy({ left: step, behavior: 'smooth' });
      }
    }, 5000);
  }

  function initAutoScroll() {
    var track = el('moments-track');
    if (!track || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    startAutoScroll();
    track.addEventListener('mouseenter', stopAutoScroll);
    track.addEventListener('mouseleave', startAutoScroll);
    track.addEventListener('touchstart', stopAutoScroll, { passive: true });
    track.addEventListener('touchend', function () {
      setTimeout(startAutoScroll, 3000);
    }, { passive: true });
  }

  function initDragScroll() {
    var track = el('moments-track');
    if (!track) return;

    var isDown = false, startX, sl;

    track.addEventListener('mousedown', function (e) {
      isDown = true;
      track.classList.add('is-dragging');
      startX = e.pageX - track.offsetLeft;
      sl = track.scrollLeft;
    });
    document.addEventListener('mouseup', function () {
      if (isDown) {
        isDown = false;
        track.classList.remove('is-dragging');
      }
    });
    track.addEventListener('mousemove', function (e) {
      if (!isDown) return;
      e.preventDefault();
      var x = e.pageX - track.offsetLeft;
      track.scrollLeft = sl - (x - startX);
    });
  }

  // ===== START =====
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
