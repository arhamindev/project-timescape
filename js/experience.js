(function () {
  const root = document.querySelector('#experience');
  if (!root) return;

  const chapters = [
    {
      image: 'assets/images/experience-movement.jpg',
      alt: 'Intricate skeleton watch movement',
      label: '01 · THE MOVEMENT',
      title: 'Precision in<br>every motion.',
      desc: 'A glimpse into the mechanical heart: layered components, considered geometry and the quiet rhythm of a carefully assembled movement.',
    },
    {
      image: 'assets/images/experience-finish.jpg',
      alt: 'Chronograph dial and finishing detail',
      label: '02 · THE FINISH',
      title: 'Light finds<br>every detail.',
      desc: 'Brushed surfaces, polished edges and finely balanced textures reveal themselves differently as the light moves across the case.',
    },
    {
      image: 'assets/images/experience-presence.jpg',
      alt: 'Luxury watch dial close-up',
      label: '03 · THE PRESENCE',
      title: 'Made to be<br>remembered.',
      desc: 'A confident silhouette, a considered dial and a tactile finish, designed to feel just as distinctive on the wrist as it looks in the studio.',
    },
  ];

  const $in = selector => root.querySelector(selector);
  const img = $in('#kxMainImage');
  const label = $in('#kxLabel');
  const title = $in('#kxTitle');
  const desc = $in('#kxDescription');
  const index = $in('#kxIndex');
  const progress = $in('#kxProgress');
  const stage = $in('#kxStage');
  const tabs = [...root.querySelectorAll('.kx-chapter')];
  let current = 0;

  img.addEventListener('error', () => {
    img.style.opacity = '1';
    img.style.transform = 'none';
    img.alt = 'Watch photograph unavailable';
  });

  function show(n) {
    current = (n + chapters.length) % chapters.length;
    const chapter = chapters[current];

    img.style.opacity = '0';
    img.style.transform = 'translateY(10px) scale(.97)';
    setTimeout(() => {
      img.src = chapter.image;
      img.alt = chapter.alt;
      label.textContent = chapter.label;
      title.innerHTML = chapter.title;
      desc.textContent = chapter.desc;
      index.textContent = '0' + (current + 1) + ' / 03';
      img.style.opacity = '1';
      img.style.transform = '';
    }, 180);

    progress.style.width = ((current + 1) / 3) * 100 + '%';
    tabs.forEach((tab, i) => {
      tab.classList.toggle('active', i === current);
      tab.setAttribute('aria-selected', i === current ? 'true' : 'false');
    });
  }

  tabs.forEach(tab => tab.addEventListener('click', () => show(+tab.dataset.kx)));
  $in('#kxPrev').addEventListener('click', () => show(current - 1));
  $in('#kxNext').addEventListener('click', () => show(current + 1));

  stage.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = stage.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    img.style.filter = 'drop-shadow(' + -x * 18 + 'px ' + (24 - y * 12) + 'px 32px #000b)';
  });
  stage.addEventListener('pointerleave', () => {
    img.style.filter = '';
  });

  show(0);
})();
