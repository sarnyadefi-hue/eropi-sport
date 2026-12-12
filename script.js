(() => {
  'use strict';

  const WA_NUMBER = '6285293818593';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (reducedMotion) document.body.classList.add('reduced-motion');

  /* ================= Parallax engine kelas atas =================
     Satu loop requestAnimationFrame, hanya transform dan opacity.
     Kedalaman berlapis jelas: latar paling lambat, tengah sedang,
     depan paling cepat. Damping berbasis waktu (bebas frame rate)
     supaya rasa geraknya sama di 60Hz dan 120Hz. Scroll dan mouse
     digabung di desktop, di HP cukup scroll. Loop berhenti sendiri
     saat semua nilai sudah diam. prefers-reduced-motion: diam total. */
  const hero = document.getElementById('hero');
  const heroLayers = hero ? [...hero.querySelectorAll('[data-depth]')] : [];
  const parallaxImgs = [...document.querySelectorAll('.parallax-img')];
  const parallaxEls = [...document.querySelectorAll('[data-parallax]')];
  const ramadanPoster = document.getElementById('ramadan-poster');
  const ramadanGlow = document.querySelector('.ramadan-glow');
  const finalRings = document.querySelector('.final-rings');
  const progressBar = document.getElementById('scroll-progress-bar');
  const header = document.getElementById('site-header');
  const floatingWa = document.querySelector('.floating-wa');

  let mouseX = 0, mouseY = 0, curMouseX = 0, curMouseY = 0;
  let scrollY = window.scrollY, curScroll = scrollY;
  let rafId = null;
  let lastT = 0;

  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  // Damping eksponensial: faktor per detik, bukan per frame
  const damp = (cur, target, lambda, dt) => cur + (target - cur) * (1 - Math.exp(-lambda * dt));

  function frame(now) {
    rafId = null;
    const dt = clamp((now - lastT) / 1000, 0.001, 0.05);
    lastT = now;
    if (reducedMotion) {
      curMouseX = mouseX; curMouseY = mouseY; curScroll = scrollY;
    } else {
      curMouseX = damp(curMouseX, mouseX, 5.5, dt);
      curMouseY = damp(curMouseY, mouseY, 5.5, dt);
      curScroll = damp(curScroll, scrollY, 9, dt);
    }
    const vh = window.innerHeight;
    const scrollDelta = curScroll - scrollY; // sisa lag untuk gerak turunan halus

    // Lapisan hero: scroll + mouse, tiap kedalaman beda kecepatan,
    // ditambah rotasi dan skala turunan kecil supaya terasa hidup
    if (hero) {
      const heroRect = hero.getBoundingClientRect();
      if (heroRect.bottom > 0 && heroRect.top < vh) {
        const scrolled = clamp(-heroRect.top, 0, heroRect.height);
        const progress = clamp(scrolled / heroRect.height, 0, 1);
        for (const layer of heroLayers) {
          const depth = parseFloat(layer.dataset.depth || '0');
          let x = curMouseX * depth * 52;
          let y = scrolled * depth * 0.55 + curMouseY * depth * 34;
          let extra = '';
          if (layer.classList.contains('hero-word')) {
            x += -scrolled * 0.09; // kata raksasa meluncur menyamping paling lambat
          } else if (layer.classList.contains('hero-compass-giant')) {
            extra = ` rotate(${(progress * 14).toFixed(2)}deg)`;
          } else if (layer.classList.contains('hero-photo-main')) {
            extra = ` scale(${(1 + progress * 0.045).toFixed(4)})`;
          } else if (layer.classList.contains('hero-photo-small')) {
            extra = ` rotate(${(3 - progress * 2.2).toFixed(2)}deg)`;
          } else if (layer.classList.contains('hero-chip')) {
            extra = ` rotate(${(curMouseX * depth * 7).toFixed(2)}deg)`;
          } else if (layer.classList.contains('compass-mark')) {
            extra = ` rotate(${(progress * 70).toFixed(2)}deg)`;
          }
          layer.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)${extra}`;
        }
      }
    }

    // Elemen dekorasi generik: kata raksasa, stiker, dan sejenisnya.
    // data-parallax = kecepatan vertikal, data-parallax-x = menyamping,
    // data-parallax-rotate = derajat putar sepanjang perjalanan layar.
    for (const el of parallaxEls) {
      const r = el.getBoundingClientRect();
      if (r.bottom < -80 || r.top > vh + 80) continue;
      const progress = clamp((vh - r.top) / (vh + r.height), 0, 1);
      const speed = parseFloat(el.dataset.parallax || '0.3');
      const speedX = parseFloat(el.dataset.parallaxX || '0');
      const rot = parseFloat(el.dataset.parallaxRotate || '0');
      const y = (0.5 - progress) * 160 * speed + scrollDelta * speed * 0.35;
      const x = (0.5 - progress) * 160 * speedX;
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)` +
        (rot ? ` rotate(${((0.5 - progress) * rot).toFixed(2)}deg)` : '');
    }

    // Gambar kategori: bergerak pelan di dalam bingkainya, skala tetap
    // sedikit di atas 1 supaya tepi tidak pernah kosong
    for (const img of parallaxImgs) {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) continue;
      const progress = clamp((vh - r.top) / (vh + r.height), 0, 1);
      const shift = (progress - 0.5) * r.height * 0.14;
      img.style.transform = `translate3d(0, ${shift.toFixed(2)}px, 0) scale(1.06)`;
    }

    // Poster Ramadan: naik, meluruskan miring, skala membesar tipis
    if (ramadanPoster) {
      const r = ramadanPoster.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        const progress = clamp((vh - r.top) / (vh + r.height), 0, 1);
        const y = (0.5 - progress) * 70;
        const rot = 2.4 - progress * 2.4;
        const scale = 0.97 + progress * 0.03;
        ramadanPoster.style.transform =
          `translate3d(0, ${y.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      }
    }
    if (ramadanGlow) {
      const r = ramadanGlow.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        const progress = clamp((vh - r.top) / (vh + r.height), 0, 1);
        ramadanGlow.style.transform = `translate3d(${(progress * -90).toFixed(1)}px, ${(progress * 60).toFixed(1)}px, 0)`;
        ramadanGlow.style.opacity = (0.55 + progress * 0.45).toFixed(3);
      }
    }

    // Cincin kompas penutup: berputar mengikuti scroll
    if (finalRings) {
      const r = finalRings.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        const progress = clamp((vh - r.top) / (vh + r.height), 0, 1);
        finalRings.style.transform = `translate(-50%, -50%) rotate(${(progress * 50).toFixed(2)}deg)`;
      }
    }

    // Bilah kemajuan scroll, header, tombol WA melayang
    const maxScroll = document.documentElement.scrollHeight - vh;
    if (progressBar) progressBar.style.transform = `scaleX(${maxScroll > 0 ? clamp(curScroll / maxScroll, 0, 1) : 0})`;
    if (header) header.classList.toggle('is-scrolled', scrollY > 24);
    if (floatingWa) floatingWa.classList.toggle('is-visible', scrollY > 520);

    const stillMoving =
      Math.abs(mouseX - curMouseX) > 0.0008 ||
      Math.abs(mouseY - curMouseY) > 0.0008 ||
      Math.abs(scrollY - curScroll) > 0.4;
    if (stillMoving) requestFrame();
  }

  function requestFrame() {
    if (rafId === null) {
      lastT = performance.now();
      rafId = requestAnimationFrame(frame);
    }
  }

  window.addEventListener('scroll', () => { scrollY = window.scrollY; requestFrame(); }, { passive: true });
  window.addEventListener('resize', requestFrame, { passive: true });

  if (hero && finePointer && !reducedMotion) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      mouseX = clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1);
      mouseY = clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1, 1);
      requestFrame();
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { mouseX = 0; mouseY = 0; requestFrame(); });
  }
  requestFrame();

  /* ================= Reveal saat scroll ================= */
  const revealEls = [...document.querySelectorAll('.reveal')];
  if ('IntersectionObserver' in window && !reducedMotion) {
    // Beri jeda bertingkat pada elemen bersaudara supaya masuknya berurutan
    const seenParents = new Map();
    for (const el of revealEls) {
      const parent = el.parentElement;
      const idx = seenParents.get(parent) || 0;
      seenParents.set(parent, idx + 1);
      el.style.transitionDelay = `${Math.min(idx, 5) * 70}ms`;
    }
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
          setTimeout(() => { entry.target.style.transitionDelay = '0ms'; }, 1400);
        }
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-in'));
  }

  /* ================= Angka beranimasi ================= */
  const counters = [...document.querySelectorAll('[data-count]')];
  function animateCount(el) {
    const target = parseInt(el.dataset.count, 10);
    if (reducedMotion || !Number.isFinite(target)) { el.textContent = String(target); return; }
    const start = performance.now();
    const duration = 1100;
    const tick = (now) => {
      const p = clamp((now - start) / duration, 0, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window) {
    const cio = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) { animateCount(entry.target); cio.unobserve(entry.target); }
      }
    }, { threshold: 0.5 });
    counters.forEach((el) => cio.observe(el));
  } else {
    counters.forEach(animateCount);
  }

  /* ================= Toast ================= */
  const toast = document.getElementById('toast');
  let toastTimer = null;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    requestAnimationFrame(() => toast.classList.add('is-show'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-show');
      setTimeout(() => { toast.hidden = true; }, 320);
    }, 2600);
  }

  /* ================= Pembuat pesan order ================= */
  const state = {
    category: 'Jersey tim dan komunitas',
    design: 'Desain sendiri, referensi menyusul di chat',
    qty: 1,
    name: '',
    note: '',
  };

  const previewText = document.getElementById('preview-text');
  const sendLink = document.getElementById('builder-send');

  function buildMessage() {
    const lines = [
      'Halo Eropi Sport, saya mau order.',
      '',
      `Kategori: ${state.category}`,
      `Desain acuan: ${state.design}`,
      `Jumlah: ${state.qty} pcs`,
    ];
    if (state.name.trim()) lines.push(`Nama tim/nama saya: ${state.name.trim()}`);
    if (state.note.trim()) lines.push(`Catatan: ${state.note.trim()}`);
    lines.push('', 'Mohon info harga dan langkah berikutnya. Terima kasih.');
    return lines.join('\n');
  }

  function refreshBuilder() {
    const message = buildMessage();
    if (previewText) previewText.textContent = message;
    if (sendLink) sendLink.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
    const qtyNote = document.getElementById('qty-note');
    if (qtyNote) {
      qtyNote.textContent = state.qty <= 1
        ? 'Satuan pun bisa, tanpa minimal order.'
        : state.qty >= 12
          ? 'Jumlah tim, admin akan hitungkan harga terbaiknya.'
          : 'Tanpa minimal order, jumlah segini tetap bisa.';
    }
  }

  // Pilihan kategori
  const categoryButtons = [...document.querySelectorAll('#choice-category .choice')];
  function setCategory(value, announce) {
    state.category = value;
    for (const btn of categoryButtons) {
      const active = btn.dataset.value === value;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    }
    refreshBuilder();
    if (announce) showToast(`Kategori dipilih: ${value}`);
  }
  categoryButtons.forEach((btn) => btn.addEventListener('click', () => setCategory(btn.dataset.value, false)));

  // Pemilih desain dari galeri
  const galleryItems = [...document.querySelectorAll('.gallery-item')];
  const designPicker = document.getElementById('design-picker');
  const designOptions = [];

  function setDesign(value) {
    state.design = value;
    for (const opt of designOptions) {
      const active = opt.dataset.value === value;
      opt.classList.toggle('is-active', active);
      opt.setAttribute('aria-checked', String(active));
    }
    refreshBuilder();
  }

  if (designPicker) {
    for (const item of galleryItems) {
      const img = item.querySelector('img');
      const title = item.querySelector('figcaption strong')?.textContent || item.dataset.design;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'design-option';
      btn.dataset.value = item.dataset.design;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', 'false');
      btn.innerHTML = `<img src="${img.getAttribute('src')}" alt="" loading="lazy" width="200" height="200"><span>${title}</span>`;
      btn.addEventListener('click', () => setDesign(item.dataset.design));
      designPicker.appendChild(btn);
      designOptions.push(btn);
    }
    const own = document.createElement('button');
    own.type = 'button';
    own.className = 'design-option design-option-own is-active';
    own.dataset.value = state.design;
    own.setAttribute('role', 'radio');
    own.setAttribute('aria-checked', 'true');
    own.innerHTML = '<b>+</b><span>Desain sendiri</span>';
    own.addEventListener('click', () => setDesign(own.dataset.value));
    designPicker.appendChild(own);
    designOptions.push(own);
  }

  // Jumlah
  const qtyInput = document.getElementById('qty-input');
  const qtyPresets = [...document.querySelectorAll('.qty-presets button')];
  function setQty(value) {
    state.qty = clamp(Math.round(Number(value) || 1), 1, 9999);
    if (qtyInput) qtyInput.value = String(state.qty);
    for (const btn of qtyPresets) {
      btn.classList.toggle('is-active', parseInt(btn.dataset.qty, 10) === state.qty);
    }
    refreshBuilder();
  }
  document.getElementById('qty-minus')?.addEventListener('click', () => setQty(state.qty - 1));
  document.getElementById('qty-plus')?.addEventListener('click', () => setQty(state.qty + 1));
  qtyInput?.addEventListener('input', () => setQty(qtyInput.value));
  qtyInput?.addEventListener('blur', () => setQty(qtyInput.value));
  qtyPresets.forEach((btn) => btn.addEventListener('click', () => setQty(btn.dataset.qty)));

  // Nama dan catatan
  document.getElementById('note-name')?.addEventListener('input', (e) => { state.name = e.target.value; refreshBuilder(); });
  document.getElementById('note-text')?.addEventListener('input', (e) => { state.note = e.target.value; refreshBuilder(); });

  document.getElementById('builder-form')?.addEventListener('submit', (e) => e.preventDefault());
  refreshBuilder();

  function goToBuilder() {
    document.getElementById('order-builder')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  }

  // Tombol kategori di bagian lain ikut mengisi pembuat pesan
  document.querySelectorAll('[data-pick-category]').forEach((el) => {
    el.addEventListener('click', () => setCategory(el.dataset.pickCategory, false));
  });

  // Tombol pakai desain ini di galeri
  galleryItems.forEach((item) => {
    item.querySelector('.pick-design')?.addEventListener('click', () => {
      setDesign(item.dataset.design);
      if (item.dataset.category === 'jersey') setCategory('Jersey tim dan komunitas', false);
      if (item.dataset.category === 'kaos') setCategory('Kaos custom', false);
      showToast('Desain dipilih, tinggal lengkapi jumlahnya.');
      goToBuilder();
    });
  });

  /* ================= Filter galeri ================= */
  const filterButtons = [...document.querySelectorAll('[data-filter]')];
  filterButtons.forEach((button) => {
    button.setAttribute('aria-pressed', String(button.classList.contains('is-active')));
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;
      for (const item of filterButtons) {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      }
      for (const item of galleryItems) {
        const show = filter === 'semua' || item.dataset.category === filter;
        if (show && item.hidden) {
          item.hidden = false;
          item.classList.add('is-in');
          if (!reducedMotion) {
            item.animate(
              [{ opacity: 0, transform: 'scale(.94) translateY(14px)' }, { opacity: 1, transform: 'scale(1) translateY(0)' }],
              { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' }
            );
          }
        } else if (!show) {
          item.hidden = true;
        }
      }
    });
  });

  /* ================= Tilt kartu galeri (desktop) ================= */
  if (finePointer && !reducedMotion) {
    for (const item of galleryItems) {
      let raf = null;
      item.addEventListener('pointerenter', () => {
        item.style.transitionDelay = '0ms';
        item.style.transition = 'transform .14s ease-out, box-shadow .3s ease';
      });
      item.addEventListener('pointermove', (e) => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = null;
          const r = item.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          item.style.transform = `rotateX(${(-py * 7).toFixed(2)}deg) rotateY(${(px * 7).toFixed(2)}deg) translateY(-4px)`;
        });
      }, { passive: true });
      item.addEventListener('pointerleave', () => {
        item.style.transition = 'transform .5s cubic-bezier(.22,1,.36,1), box-shadow .3s ease';
        item.style.transform = '';
        setTimeout(() => { item.style.transition = ''; }, 520);
      });
    }
  }

  /* ================= Lightbox ================= */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxSub = document.getElementById('lightbox-sub');
  let lightboxIndex = 0;
  let lastFocus = null;

  function visibleItems() {
    return galleryItems.filter((item) => !item.hidden);
  }

  function showLightbox(item) {
    const items = visibleItems();
    lightboxIndex = Math.max(0, items.indexOf(item));
    renderLightbox();
    lastFocus = document.activeElement;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => lightbox.classList.add('is-open'));
    document.getElementById('lightbox-close')?.focus();
  }

  function renderLightbox() {
    const items = visibleItems();
    const item = items[lightboxIndex];
    if (!item) return;
    const img = item.querySelector('img');
    lightboxImg.src = img.getAttribute('src');
    lightboxImg.alt = img.alt;
    lightboxTitle.textContent = item.querySelector('figcaption strong')?.textContent || '';
    lightboxSub.textContent = item.querySelector('figcaption span')?.textContent || '';
    lightbox.dataset.design = item.dataset.design;
    lightbox.dataset.category = item.dataset.category;
    if (!reducedMotion) {
      lightboxImg.animate(
        [{ opacity: 0, transform: 'scale(.97)' }, { opacity: 1, transform: 'scale(1)' }],
        { duration: 320, easing: 'cubic-bezier(.22,1,.36,1)' }
      );
    }
  }

  function stepLightbox(dir) {
    const items = visibleItems();
    lightboxIndex = (lightboxIndex + dir + items.length) % items.length;
    renderLightbox();
  }

  function closeLightbox() {
    lightbox.classList.remove('is-open');
    document.body.style.overflow = '';
    setTimeout(() => { lightbox.hidden = true; }, reducedMotion ? 0 : 280);
    if (lastFocus) lastFocus.focus();
  }

  galleryItems.forEach((item) => {
    item.querySelector('.gallery-open')?.addEventListener('click', () => showLightbox(item));
  });
  document.getElementById('lightbox-close')?.addEventListener('click', closeLightbox);
  document.getElementById('lightbox-prev')?.addEventListener('click', () => stepLightbox(-1));
  document.getElementById('lightbox-next')?.addEventListener('click', () => stepLightbox(1));
  document.getElementById('lightbox-pick')?.addEventListener('click', () => {
    setDesign(lightbox.dataset.design);
    if (lightbox.dataset.category === 'jersey') setCategory('Jersey tim dan komunitas', false);
    if (lightbox.dataset.category === 'kaos') setCategory('Kaos custom', false);
    closeLightbox();
    showToast('Desain dipilih, tinggal lengkapi jumlahnya.');
    setTimeout(goToBuilder, reducedMotion ? 0 : 300);
  });
  lightbox?.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });

  // Geser di layar sentuh untuk pindah foto
  let touchStartX = null;
  lightbox?.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
  lightbox?.addEventListener('touchend', (e) => {
    if (touchStartX === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 48) stepLightbox(dx < 0 ? 1 : -1);
    touchStartX = null;
  }, { passive: true });

  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') stepLightbox(-1);
    if (e.key === 'ArrowRight') stepLightbox(1);
  });

  /* ================= FAQ accordion ================= */
  document.querySelectorAll('.faq-item').forEach((item) => {
    const btn = item.querySelector('.faq-q');
    const panel = item.querySelector('.faq-a');
    btn.addEventListener('click', () => {
      const open = item.classList.contains('is-open');
      // Tutup yang lain supaya fokusnya satu jawaban
      document.querySelectorAll('.faq-item.is-open').forEach((other) => {
        if (other === item) return;
        other.classList.remove('is-open');
        other.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
        const otherPanel = other.querySelector('.faq-a');
        if (reducedMotion) { otherPanel.hidden = true; return; }
        otherPanel.animate(
          [{ height: `${otherPanel.offsetHeight}px`, opacity: 1 }, { height: '0px', opacity: 0 }],
          { duration: 300, easing: 'cubic-bezier(.22,1,.36,1)' }
        ).onfinish = () => { otherPanel.hidden = true; };
      });

      if (open) {
        item.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
        if (reducedMotion) { panel.hidden = true; return; }
        panel.animate(
          [{ height: `${panel.offsetHeight}px`, opacity: 1 }, { height: '0px', opacity: 0 }],
          { duration: 300, easing: 'cubic-bezier(.22,1,.36,1)' }
        ).onfinish = () => { panel.hidden = true; };
      } else {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
        panel.hidden = false;
        if (!reducedMotion) {
          panel.animate(
            [{ height: '0px', opacity: 0 }, { height: `${panel.scrollHeight}px`, opacity: 1 }],
            { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)' }
          );
        }
      }
    });
  });
})();
