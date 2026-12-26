(function () {
  'use strict';

  // ===== STATE =====
  let db = null;
  let allPhotos = [];
  let filteredPhotos = [];
  let currentCategory = 'todas';
  let isAdmin = false;
  let firebaseReady = false;
  let lightboxIndex = 0;

  // ===== INIT =====
  function init() {
    updateCounter();
    renderMoments();
    renderQuotes();
    renderCategoryTabs();
    initFirebase();
    initPetals();
    initAnimations();
    initEventListeners();
  }

  // ===== FIREBASE =====
  function isFirebaseConfigured() {
    return FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.apiKey !== 'TU_API_KEY';
  }

  function initFirebase() {
    if (!isFirebaseConfigured()) {
      document.getElementById('album-setup').hidden = false;
      document.getElementById('album-grid').style.display = 'none';
      document.getElementById('fab-admin').style.display = 'none';
      return;
    }

    firebase.initializeApp(FIREBASE_CONFIG);
    db = firebase.firestore();

    firebase.auth().signInAnonymously().then(function () {
      firebaseReady = true;
      listenToPhotos();
    }).catch(function (err) {
      console.error('Auth error:', err);
    });
  }

  function listenToPhotos() {
    db.collection('photos').orderBy('createdAt', 'desc').onSnapshot(function (snapshot) {
      allPhotos = snapshot.docs.map(function (doc) {
        return Object.assign({ id: doc.id }, doc.data());
      });
      filterAndRender();
    }, function (err) {
      console.error('Firestore error:', err);
    });
  }

  // ===== COUNTER =====
  function updateCounter() {
    var now = new Date();
    var ms = now - FECHA_INICIO;
    var days = Math.floor(ms / 86400000);
    var el = document.getElementById('counter-number');
    if (el && days >= 0) el.textContent = days;
  }

  // ===== RENDER MOMENTS =====
  function renderMoments() {
    var container = document.getElementById('moments-list');
    if (!container) return;

    var html = '';
    MOMENTOS.forEach(function (m) {
      var isTextOnly = !m.imagen;
      var extraClass = isTextOnly ? ' moment-card--text-only' : '';

      html += '<article class="moment-card' + extraClass + '">';

      if (m.imagen) {
        html += '<img src="' + m.imagen + '" alt="' + m.titulo + '" class="moment-card__img" loading="lazy" onerror="this.style.display=\'none\'">';
      }

      html += '<div class="moment-card__body">';
      html += '<p class="moment-card__date">' + m.fecha + '</p>';
      html += '<h3 class="moment-card__title">' + m.titulo + '</h3>';
      html += '<p class="moment-card__text moment-card__text--truncated">' + escapeHtml(m.texto) + '</p>';
      html += '<button class="moment-card__toggle" data-state="collapsed">Leer más</button>';
      html += '</div>';
      html += '</article>';
    });

    container.innerHTML = html;

    container.querySelectorAll('.moment-card__toggle').forEach(function (btn) {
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
  }

  // ===== RENDER QUOTES =====
  function renderQuotes() {
    var container = document.getElementById('quotes-grid');
    if (!container) return;

    var html = '';
    FRASES.forEach(function (q) {
      html += '<blockquote class="quote-card">';
      html += '<p class="quote-card__text">"' + escapeHtml(q.texto) + '"</p>';
      if (q.fuente) {
        html += '<span class="quote-card__source">' + escapeHtml(q.fuente) + '</span>';
      }
      html += '</blockquote>';
    });

    container.innerHTML = html;
  }

  // ===== CATEGORY TABS =====
  function renderCategoryTabs() {
    var container = document.getElementById('album-tabs');
    if (!container) return;

    var html = '';
    CATEGORIAS.forEach(function (cat) {
      var active = cat.id === currentCategory ? ' album__tab--active' : '';
      html += '<button class="album__tab' + active + '" data-category="' + cat.id + '">' + cat.nombre + '</button>';
    });
    container.innerHTML = html;

    container.querySelectorAll('.album__tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        currentCategory = tab.dataset.category;
        container.querySelectorAll('.album__tab').forEach(function (t) {
          t.classList.remove('album__tab--active');
        });
        tab.classList.add('album__tab--active');
        filterAndRender();
      });
    });
  }

  function populateUploadCategories() {
    var select = document.getElementById('upload-category');
    if (!select) return;

    var html = '';
    CATEGORIAS.forEach(function (cat) {
      if (cat.id !== 'todas') {
        html += '<option value="' + cat.id + '">' + cat.nombre + '</option>';
      }
    });
    select.innerHTML = html;
  }

  // ===== GALLERY =====
  function filterAndRender() {
    if (currentCategory === 'todas') {
      filteredPhotos = allPhotos.slice();
    } else {
      filteredPhotos = allPhotos.filter(function (p) {
        return p.category === currentCategory;
      });
    }
    renderGallery();
  }

  function renderGallery() {
    var grid = document.getElementById('album-grid');
    var empty = document.getElementById('album-empty');
    if (!grid) return;

    if (filteredPhotos.length === 0) {
      grid.innerHTML = '';
      if (empty && firebaseReady) empty.hidden = false;
      return;
    }

    if (empty) empty.hidden = true;

    var html = '';
    filteredPhotos.forEach(function (photo, i) {
      var catName = '';
      CATEGORIAS.forEach(function (c) {
        if (c.id === photo.category) catName = c.nombre;
      });

      html += '<div class="album__item" data-index="' + i + '">';
      var src = photo.imageData || photo.url || '';
      html += '<img src="' + src + '" alt="' + escapeHtml(photo.caption || '') + '" loading="lazy">';
      if (currentCategory === 'todas' && catName) {
        html += '<span class="album__item__category">' + catName + '</span>';
      }
      if (photo.caption) {
        html += '<div class="album__item__overlay"><p class="album__item__caption">' + escapeHtml(photo.caption) + '</p></div>';
      }
      html += '</div>';
    });

    grid.innerHTML = html;

    grid.querySelectorAll('.album__item').forEach(function (item) {
      item.addEventListener('click', function () {
        openLightbox(parseInt(item.dataset.index, 10));
      });
    });
  }

  // ===== LIGHTBOX =====
  function openLightbox(index) {
    lightboxIndex = index;
    var lightbox = document.getElementById('lightbox');
    if (!lightbox) return;

    updateLightbox();
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';

    var deleteBtn = document.getElementById('lightbox-delete');
    if (deleteBtn) deleteBtn.hidden = !isAdmin;
  }

  function closeLightbox() {
    var lightbox = document.getElementById('lightbox');
    if (lightbox) lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  function updateLightbox() {
    var photo = filteredPhotos[lightboxIndex];
    if (!photo) return;

    document.getElementById('lightbox-img').src = photo.imageData || photo.url || '';
    document.getElementById('lightbox-img').alt = photo.caption || '';
    var caption = document.getElementById('lightbox-caption');
    caption.textContent = photo.caption || '';
    caption.style.display = photo.caption ? '' : 'none';

    var prev = document.getElementById('lightbox-prev');
    var next = document.getElementById('lightbox-next');
    if (prev) prev.style.visibility = lightboxIndex > 0 ? 'visible' : 'hidden';
    if (next) next.style.visibility = lightboxIndex < filteredPhotos.length - 1 ? 'visible' : 'hidden';
  }

  function lightboxNav(dir) {
    var newIndex = lightboxIndex + dir;
    if (newIndex >= 0 && newIndex < filteredPhotos.length) {
      lightboxIndex = newIndex;
      updateLightbox();
    }
  }

  // ===== UPLOAD =====
  function openUploadModal() {
    var modal = document.getElementById('modal-upload');
    if (!modal) return;

    populateUploadCategories();
    document.getElementById('form-upload').reset();
    var preview = document.getElementById('upload-preview');
    if (preview) { preview.hidden = true; preview.src = ''; }
    var placeholder = document.getElementById('dropzone-placeholder');
    if (placeholder) placeholder.style.display = '';
    document.getElementById('upload-progress').hidden = true;
    document.getElementById('btn-upload').disabled = false;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeModal(id) {
    var modal = document.getElementById(id);
    if (modal) modal.hidden = true;
    if (!document.querySelector('.modal:not([hidden])') && !document.querySelector('.lightbox:not([hidden])')) {
      document.body.style.overflow = '';
    }
  }

  function handleFileSelect() {
    var fileInput = document.getElementById('upload-file');
    var preview = document.getElementById('upload-preview');
    var placeholder = document.getElementById('dropzone-placeholder');

    if (fileInput.files && fileInput.files[0]) {
      var reader = new FileReader();
      reader.onload = function (e) {
        preview.src = e.target.result;
        preview.hidden = false;
        if (placeholder) placeholder.style.display = 'none';
      };
      reader.readAsDataURL(fileInput.files[0]);
    }
  }

  function resizeImage(file, maxWidth) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () {
        var w = img.width;
        var h = img.height;

        var ratio = Math.min(maxWidth / w, 1);
        var canvas = document.createElement('canvas');
        canvas.width = Math.round(w * ratio);
        canvas.height = Math.round(h * ratio);

        var ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        var dataUrl = canvas.toDataURL('image/jpeg', 0.6);
        resolve(dataUrl);
      };
      img.src = URL.createObjectURL(file);
    });
  }

  function handleUpload(e) {
    e.preventDefault();

    var fileInput = document.getElementById('upload-file');
    var category = document.getElementById('upload-category').value;
    var caption = document.getElementById('upload-caption').value.trim();

    if (!fileInput.files || !fileInput.files[0]) return;
    if (!firebaseReady) return;

    var submitBtn = document.getElementById('btn-upload');
    submitBtn.disabled = true;

    var progressEl = document.getElementById('upload-progress');
    var barEl = document.getElementById('upload-bar');
    var textEl = document.getElementById('upload-text');
    progressEl.hidden = false;
    barEl.style.width = '30%';
    textEl.textContent = 'Comprimiendo...';

    resizeImage(fileInput.files[0], 1200).then(function (dataUrl) {
      barEl.style.width = '70%';
      textEl.textContent = 'Guardando...';

      return db.collection('photos').add({
        imageData: dataUrl,
        category: category,
        caption: caption,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    }).then(function () {
      barEl.style.width = '100%';
      textEl.textContent = '¡Listo!';
      setTimeout(function () {
        closeModal('modal-upload');
        submitBtn.disabled = false;
        progressEl.hidden = true;
      }, 500);
    }).catch(function (err) {
      console.error('Save error:', err);
      textEl.textContent = 'Error al guardar';
      submitBtn.disabled = false;
    });
  }

  function deletePhoto() {
    var photo = filteredPhotos[lightboxIndex];
    if (!photo || !firebaseReady) return;

    if (!confirm('¿Eliminar esta foto?')) return;

    db.collection('photos').doc(photo.id).delete().then(function () {
      closeLightbox();
    }).catch(function (err) {
      console.error('Delete error:', err);
    });
  }

  // ===== ADMIN =====
  function toggleAdmin() {
    if (isAdmin) {
      isAdmin = false;
      updateAdminUI();
      return;
    }

    var modal = document.getElementById('modal-password');
    if (modal) {
      document.getElementById('admin-password').value = '';
      document.getElementById('password-error').hidden = true;
      modal.hidden = false;
    }
  }

  function checkPassword() {
    var input = document.getElementById('admin-password');
    if (input.value === ADMIN_PASSWORD) {
      isAdmin = true;
      closeModal('modal-password');
      updateAdminUI();
    } else {
      document.getElementById('password-error').hidden = false;
    }
  }

  function updateAdminUI() {
    var addBtn = document.getElementById('fab-add');
    var adminBtn = document.getElementById('fab-admin');
    var deleteBtn = document.getElementById('lightbox-delete');

    if (addBtn) addBtn.hidden = !isAdmin;
    if (adminBtn) adminBtn.classList.toggle('is-active', isAdmin);
    if (deleteBtn) deleteBtn.hidden = !isAdmin;
  }

  // ===== PETALS =====
  function initPetals() {
    var container = document.getElementById('petals');
    if (!container) return;

    var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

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

  // ===== ANIMATIONS =====
  function initAnimations() {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.moment-card').forEach(function (el) {
        el.classList.add('is-visible');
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

    document.querySelectorAll('.moment-card').forEach(function (el) {
      observer.observe(el);
    });
  }

  // ===== EVENT LISTENERS =====
  function initEventListeners() {
    // Close modal buttons
    document.querySelectorAll('[data-close]').forEach(function (el) {
      el.addEventListener('click', function () {
        closeModal(el.dataset.close);
      });
    });

    // FAB add
    var fabAdd = document.getElementById('fab-add');
    if (fabAdd) fabAdd.addEventListener('click', openUploadModal);

    // FAB admin
    var fabAdmin = document.getElementById('fab-admin');
    if (fabAdmin) fabAdmin.addEventListener('click', toggleAdmin);

    // Admin password
    var btnAdmin = document.getElementById('btn-admin-enter');
    if (btnAdmin) btnAdmin.addEventListener('click', checkPassword);

    var passwordInput = document.getElementById('admin-password');
    if (passwordInput) {
      passwordInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') checkPassword();
      });
    }

    // Upload form
    var uploadForm = document.getElementById('form-upload');
    if (uploadForm) uploadForm.addEventListener('submit', handleUpload);

    // File preview
    var fileInput = document.getElementById('upload-file');
    if (fileInput) fileInput.addEventListener('change', handleFileSelect);

    // Lightbox
    var lbClose = document.getElementById('lightbox-close');
    if (lbClose) lbClose.addEventListener('click', closeLightbox);

    var lbPrev = document.getElementById('lightbox-prev');
    if (lbPrev) lbPrev.addEventListener('click', function () { lightboxNav(-1); });

    var lbNext = document.getElementById('lightbox-next');
    if (lbNext) lbNext.addEventListener('click', function () { lightboxNav(1); });

    var lbDelete = document.getElementById('lightbox-delete');
    if (lbDelete) lbDelete.addEventListener('click', deletePhoto);

    // Lightbox backdrop click
    var lightbox = document.getElementById('lightbox');
    if (lightbox) {
      lightbox.querySelector('.lightbox__backdrop').addEventListener('click', closeLightbox);
    }

    // Lightbox keyboard nav
    document.addEventListener('keydown', function (e) {
      var lightbox = document.getElementById('lightbox');
      if (!lightbox || lightbox.hidden) return;

      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') lightboxNav(-1);
      if (e.key === 'ArrowRight') lightboxNav(1);
    });

    // Lightbox touch swipe
    var touchStartX = 0;
    var lightboxEl = document.getElementById('lightbox');
    if (lightboxEl) {
      lightboxEl.addEventListener('touchstart', function (e) {
        touchStartX = e.changedTouches[0].screenX;
      }, { passive: true });

      lightboxEl.addEventListener('touchend', function (e) {
        var diff = touchStartX - e.changedTouches[0].screenX;
        if (Math.abs(diff) > 60) {
          lightboxNav(diff > 0 ? 1 : -1);
        }
      }, { passive: true });
    }

    // Escape closes any modal
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        var openModal = document.querySelector('.modal:not([hidden])');
        if (openModal) closeModal(openModal.id);
      }
    });
  }

  // ===== HELPERS =====
  function escapeHtml(str) {
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ===== START =====
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
