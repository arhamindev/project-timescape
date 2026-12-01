(function () {
  const ZOOM_IN = '<i class="fa-solid fa-magnifying-glass-plus" aria-hidden="true"></i> Zoom';
  const ZOOM_OUT = '<i class="fa-solid fa-magnifying-glass-minus" aria-hidden="true"></i> Zoom';
  const lightbox = $('#lightbox');
  const stage = $('#lbStage');
  const image = $('#lbImg');
  const caption = $('#lbCap');
  const counter = $('#lbCount');
  const thumbs = $('#lbThumbs');
  const zoomButton = $('#lbZoom');
  const prevButton = $('#lbPrev');
  const nextButton = $('#lbNext');

  let items = [];
  let index = 0;

  function render() {
    const item = items[index];
    stage.classList.remove('zoomed');
    zoomButton.innerHTML = ZOOM_IN;

    image.style.opacity = 0;
    image.src = item.src;
    image.alt = item.title || '';
    image.onload = () => {
      image.style.opacity = 1;
    };

    caption.innerHTML = (item.title ? '<b>' + esc(item.title) + '</b>' : '') + esc(item.sub || '');
    counter.textContent = index + 1 + ' / ' + items.length;

    $$('button', thumbs).forEach((thumb, i) => {
      thumb.classList.toggle('on', i === index);
      if (i === index) thumb.scrollIntoView({ block: 'nearest', inline: 'center' });
    });

    prevButton.style.display = nextButton.style.display = items.length > 1 ? '' : 'none';

    [1, -1].forEach(step => {
      const neighbour = items[(index + step + items.length) % items.length];
      if (neighbour) new Image().src = neighbour.src;
    });
  }

  function openLightbox(list, startIndex) {
    items = list;
    index = startIndex || 0;
    thumbs.innerHTML = items
      .map((item, i) => `<button type="button" aria-label="Photo ${i + 1}"><img src="${item.src}" alt=""/></button>`)
      .join('');
    thumbs.style.display = items.length > 1 ? '' : 'none';
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    render();
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function go(step) {
    index = (index + step + items.length) % items.length;
    render();
  }

  function toggleZoom() {
    const zoomed = stage.classList.toggle('zoomed');
    zoomButton.innerHTML = zoomed ? ZOOM_OUT : ZOOM_IN;
    if (!zoomed) image.style.transformOrigin = '';
  }

  $('#lbClose').addEventListener('click', closeLightbox);
  prevButton.addEventListener('click', () => go(-1));
  nextButton.addEventListener('click', () => go(1));
  lightbox.addEventListener('click', event => {
    if (event.target === lightbox) closeLightbox();
  });
  thumbs.addEventListener('click', event => {
    const thumb = event.target.closest('button');
    if (!thumb) return;
    index = $$('button', thumbs).indexOf(thumb);
    render();
  });

  image.addEventListener('click', toggleZoom);
  zoomButton.addEventListener('click', toggleZoom);
  stage.addEventListener('mousemove', event => {
    if (!stage.classList.contains('zoomed')) return;
    const box = image.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * 100;
    const y = ((event.clientY - box.top) / box.height) * 100;
    image.style.transformOrigin = x + '% ' + y + '%';
  });

  document.addEventListener(
    'keydown',
    event => {
      if (!lightbox.classList.contains('open')) return;
      if (event.key === 'Escape') {
        event.stopImmediatePropagation();
        closeLightbox();
      } else if (event.key === 'ArrowRight') go(1);
      else if (event.key === 'ArrowLeft') go(-1);
    },
    true,
  );

  let touchStartX = null;
  lightbox.addEventListener(
    'touchstart',
    event => {
      touchStartX = event.touches[0].clientX;
    },
    { passive: true },
  );
  lightbox.addEventListener('touchend', event => {
    if (touchStartX === null || stage.classList.contains('zoomed')) return;
    const distance = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(distance) > 50) go(distance < 0 ? 1 : -1);
    touchStartX = null;
  });

  document.addEventListener(
    'click',
    event => {
      const tile = event.target.closest('.portfolio-tile');
      if (!tile) return;
      event.stopImmediatePropagation();
      const visibleTiles = $$('.portfolio-tile').filter(item => !item.hidden);
      const list = visibleTiles.map(item => ({
        src: item.dataset.image,
        title: ($('strong', item) || {}).textContent || '',
        sub: (($('small', item) || {}).textContent || '').replace(/^\d+\s*\/\s*/, ''),
      }));
      openLightbox(list, Math.max(0, visibleTiles.indexOf(tile)));
    },
    true,
  );

  window.openLightbox = openLightbox;
})();
