/* Shared gallery viewer for the standalone car pages (not the comparator). */
(() => {
  'use strict';
  const gallery = document.querySelector('main .gallery');
  if (!gallery || document.getElementById('individual-gallery-viewer')) return;

  const links = Array.from(gallery.querySelectorAll('a[href]')).filter(a => a.querySelector('img'));
  const hero = document.querySelector('main img.hero');
  const photos = links.map(a => ({ src: a.href, alt: a.querySelector('img').alt || '' }));
  if (!photos.length) return;

  let heroIndex = hero ? photos.findIndex(p => p.src === hero.src) : -1;
  let offset = 0;
  if (hero && heroIndex < 0 && hero.src) {
    photos.unshift({ src: hero.src, alt: hero.alt || '' });
    heroIndex = 0;
    offset = 1;
  }

  const style = document.createElement('style');
  style.textContent = `
    .gallery a[href], main img.hero[data-individual-gallery] { cursor: zoom-in; }
    #individual-gallery-viewer { box-sizing:border-box; position:fixed; inset:0; width:100%; max-width:none; height:100%; max-height:none; height:100dvh; padding:0; margin:0; border:0; border-radius:0; background:#0b1421f7; color:#fff; overflow:hidden; }
    #individual-gallery-viewer::backdrop { background:#0b1421f7; }
    #individual-gallery-viewer:not([open]) { display:none; }
    #individual-gallery-viewer[open] { display:grid; grid-template-rows:auto minmax(0,1fr) auto; align-items:center; justify-items:center; gap:0; }
    #individual-gallery-viewer .ig-bar { width:100%; box-sizing:border-box; display:flex; align-items:center; justify-content:space-between; gap:12px; padding:12px max(16px,env(safe-area-inset-right)) 8px max(16px,env(safe-area-inset-left)); }
    #individual-gallery-viewer .ig-title { font-size:clamp(14px,2.4vw,18px); font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    #individual-gallery-viewer button { font:inherit; font-size:28px; line-height:1; color:#fff; background:#26364bd9; border:1px solid #ffffff40; border-radius:50%; width:48px; height:48px; min-width:48px; padding:0; display:grid; place-items:center; cursor:pointer; box-shadow:0 3px 14px #0005; }
    #individual-gallery-viewer button:hover { background:#3c526c; }
    #individual-gallery-viewer button:focus-visible { outline:3px solid #8fc4ff; outline-offset:3px; }
    #individual-gallery-viewer button[hidden] { display:none; }
    #individual-gallery-viewer .ig-stage { position:relative; box-sizing:border-box; width:100%; height:100%; display:grid; grid-template-columns:64px minmax(0,1fr) 64px; align-items:center; justify-items:center; min-height:0; touch-action:pan-y; }
    #individual-gallery-viewer .ig-image { display:block; min-width:0; min-height:0; width:100%; height:100%; max-height:100%; object-fit:contain; border-radius:0; user-select:none; -webkit-user-drag:none; }
    #individual-gallery-viewer .ig-count { margin:0; padding:10px 12px max(18px,env(safe-area-inset-bottom)); text-align:center; font-size:15px; color:#e7edf7; font-variant-numeric:tabular-nums; }
    @media(max-width:600px) {
      #individual-gallery-viewer .ig-stage { grid-template-columns:46px minmax(0,1fr) 46px; }
      #individual-gallery-viewer .ig-stage button { width:40px;height:40px;min-width:40px;font-size:25px; }
      #individual-gallery-viewer .ig-bar { padding-top:max(12px,env(safe-area-inset-top)); }
    }
  `;
  document.head.append(style);

  const dialog = document.createElement('dialog');
  dialog.id = 'individual-gallery-viewer';
  dialog.setAttribute('aria-label', 'Galería de fotografías');
  dialog.innerHTML = '<div class="ig-bar"><span class="ig-title"></span><button type="button" class="ig-close" aria-label="Cerrar galería" title="Cerrar (Esc)">×</button></div><div class="ig-stage"><button type="button" class="ig-prev" aria-label="Fotografía anterior" title="Anterior (←)">‹</button><img class="ig-image" alt="" draggable="false"><button type="button" class="ig-next" aria-label="Fotografía siguiente" title="Siguiente (→)">›</button></div><p class="ig-count" aria-live="polite"></p>';
  document.body.append(dialog);

  const image = dialog.querySelector('.ig-image');
  const count = dialog.querySelector('.ig-count');
  const closeButton = dialog.querySelector('.ig-close');
  const prev = dialog.querySelector('.ig-prev');
  const next = dialog.querySelector('.ig-next');
  const stage = dialog.querySelector('.ig-stage');
  dialog.querySelector('.ig-title').textContent = hero?.alt || document.querySelector('h1')?.textContent || 'Galería';
  prev.hidden = next.hidden = photos.length < 2;
  let index = 0;
  let opener = null;
  let previousOverflow = '';
  let touchStart = null;

  function show(i) {
    index = (i + photos.length) % photos.length;
    const photo = photos[index];
    image.src = photo.src;
    image.alt = photo.alt || 'Fotografía ' + (index + 1);
    count.textContent = (index + 1) + ' / ' + photos.length;
  }
  function open(i, element) {
    if (dialog.open) return;
    opener = element;
    previousOverflow = document.documentElement.style.overflow;
    show(i);
    dialog.showModal();
    document.documentElement.style.overflow = 'hidden';
    closeButton.focus({ preventScroll:true });
  }
  function close() { if (dialog.open) dialog.close(); }
  dialog.addEventListener('close', () => {
    document.documentElement.style.overflow = previousOverflow;
    touchStart = null;
    opener?.focus({ preventScroll:true });
    opener = null;
  });
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  closeButton.addEventListener('click', close);
  prev.addEventListener('click', () => show(index - 1));
  next.addEventListener('click', () => show(index + 1));
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(index + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog || event.target === stage) close();
  });
  stage.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch' && event.target === image) {
      touchStart = { x:event.clientX, y:event.clientY, id:event.pointerId };
      image.setPointerCapture?.(event.pointerId);
    }
  });
  stage.addEventListener('pointerup', event => {
    if (!touchStart || touchStart.id !== event.pointerId) return;
    const dx = event.clientX - touchStart.x, dy = event.clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) show(index + (dx > 0 ? -1 : 1));
  });
  stage.addEventListener('pointercancel', () => { touchStart = null; });
  links.forEach((link, i) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      open(i + offset, link);
    });
  });
  if (hero && heroIndex >= 0) {
    hero.dataset.individualGallery = 'true';
    hero.setAttribute('tabindex', '0');
    hero.setAttribute('role', 'button');
    hero.setAttribute('aria-label', 'Abrir galería de fotografías');
    hero.setAttribute('aria-haspopup', 'dialog');
    hero.addEventListener('click', () => open(heroIndex, hero));
    hero.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(heroIndex, hero); }
    });
  }
})();
