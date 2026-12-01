const CONTACT = {
  whatsapp: '923013354964',
  phoneDisplay: '0301 3354964',
  email: 'arhamk4an@gmail.com',
  address: 'Aptech Computer Education North Nazimabad Center, Block-B North Nazimabad Town, Karachi',
  hours: '12:00 AM to 12:00 PM',
  brand: 'TIMESCAPE',
};

const wa = text =>
  CONTACT.whatsapp ? 'https://wa.me/' + CONTACT.whatsapp + '?text=' + encodeURIComponent(text) : '#contact';

const greeting = 'Hi ' + CONTACT.brand + "! I'd like to know more about your watches.";

function setupWhatsAppLink(link, message) {
  if (!link) return;
  link.href = wa(message);
  if (!CONTACT.whatsapp) link.hidden = true;
}

(function () {
  const box = $('#heroSlider');
  if (!box) return;

  const cards = $$('.product')
    .filter(card => !card.classList.contains('extra-watch'))
    .slice(0, 6);
  const slides = cards.map(card => ({ name: card.dataset.name, img: card.dataset.image, price: card.dataset.price }));
  if (slides.length < 2) return;

  $('.slide', box).src = slides[0].img;
  slides.slice(1).forEach(slide => {
    const img = document.createElement('img');
    img.className = 'slide';
    img.alt = slide.name + ' wristwatch';
    img.src = slide.img;
    box.appendChild(img);
  });

  const images = $$('.slide', box);
  const dots = $('#heroDots');
  const nameEl = $('#heroName');
  const priceEl = $('#heroPrice');
  const meta = $('.hero-meta');
  let current = 0;
  let timer = null;

  dots.innerHTML = slides
    .map(
      (slide, i) =>
        `<button type="button" role="tab" aria-label="Show ${esc(slide.name)}" data-i="${i}" class="${i ? '' : 'on'}"></button>`,
    )
    .join('');

  function showDetails(i) {
    nameEl.textContent = slides[i].name;
    priceEl.textContent = money(slides[i].price);
  }

  function show(i) {
    if (i === current) return;
    meta.classList.add('swap');
    images[current].classList.remove('active');
    images[i].classList.add('active');
    current = i;
    $$('button', dots).forEach((dot, k) => dot.classList.toggle('on', k === i));
    setTimeout(() => {
      showDetails(i);
      meta.classList.remove('swap');
    }, 350);
  }

  function stop() {
    if (!timer) return;
    clearInterval(timer);
    timer = null;
  }

  function start() {
    stop();
    timer = setInterval(() => {
      if (!document.hidden) show((current + 1) % slides.length);
    }, 4500);
  }

  dots.addEventListener('click', event => {
    const dot = event.target.closest('button');
    if (!dot) return;
    show(+dot.dataset.i);
    start();
  });

  const visual = $('.hero-visual');
  visual.addEventListener('mouseenter', stop);
  visual.addEventListener('mouseleave', start);
  document.addEventListener('currencychange', () => showDetails(current));

  showDetails(0);
  start();
})();

setupWhatsAppLink($('#waFloat'), greeting);

(function () {
  const cartLink = $('#cartWa');

  function cartMessage() {
    if (!cart.length) return 'Hi ' + CONTACT.brand + "! I'd like help choosing a watch.";
    const lines = cart.map(item => '• ' + item.name + ' × ' + item.qty + ' : ' + money(item.price * item.qty));
    return (
      'Hi ' +
      CONTACT.brand +
      "! I'd like to order:\n" +
      lines.join('\n') +
      '\nTotal: ' +
      money(cartSubtotal()) +
      '\nPlease confirm availability and delivery.'
    );
  }

  const refresh = () => (cartLink.href = wa(cartMessage()));
  if (!CONTACT.whatsapp) cartLink.hidden = true;
  cartLink.addEventListener('click', refresh);
  cartLink.addEventListener('mouseenter', refresh);
  cartLink.addEventListener('touchstart', refresh, { passive: true });
  refresh();
})();

(function () {
  const pendingNumber = 'Business number pending';
  const cards = [
    {
      cls: 'wa',
      icon: 'fa-brands fa-whatsapp',
      label: 'WhatsApp',
      value: CONTACT.whatsapp ? CONTACT.phoneDisplay : pendingNumber,
      href: CONTACT.whatsapp ? wa('Hi ' + CONTACT.brand + '!') : '',
    },
    {
      icon: 'fa-solid fa-phone',
      label: 'Call',
      value: CONTACT.whatsapp ? CONTACT.phoneDisplay : pendingNumber,
      href: CONTACT.whatsapp ? 'tel:+' + CONTACT.whatsapp : '',
    },
    {
      icon: 'fa-solid fa-envelope',
      label: 'Email',
      value: CONTACT.email || 'Business email pending',
      href: CONTACT.email ? 'mailto:' + CONTACT.email : '',
    },
    { icon: 'fa-solid fa-location-dot', label: 'Visit', value: CONTACT.address },
    { icon: 'fa-regular fa-clock', label: 'Hours', value: CONTACT.hours },
  ];

  $('#contactCards').innerHTML = cards
    .map(card => {
      const inner = `<span class="c-ico"><i class="${card.icon}" aria-hidden="true"></i></span><span><small>${card.label}</small><strong>${esc(card.value)}</strong></span>`;
      if (!card.href) return `<div class="c-card">${inner}</div>`;
      const newTab = card.href.startsWith('http') ? 'target="_blank" rel="noopener"' : '';
      return `<a class="c-card ${card.cls || ''}" href="${esc(card.href)}" ${newTab}>${inner}</a>`;
    })
    .join('');

  $('#contactInterest').innerHTML =
    '<option value="General question">General question</option>' +
    $$('.product')
      .map(card => `<option value="${esc(card.dataset.name)}">${esc(card.dataset.name)}</option>`)
      .join('');

  const form = $('#contactForm');
  const errorEl = $('#cfError');

  function readForm() {
    const data = new FormData(form);
    const name = (data.get('name') || '').trim();
    const message = (data.get('message') || '').trim();
    if (!name || !message) {
      errorEl.textContent = 'Please enter your name and a short message.';
      return null;
    }
    errorEl.textContent = '';
    return { name, phone: (data.get('phone') || '').trim(), interest: data.get('interest'), message };
  }

  $('#cfWhatsapp').addEventListener('click', () => {
    if (!CONTACT.whatsapp) {
      errorEl.textContent = 'WhatsApp contact details are unavailable right now.';
      return;
    }
    const data = readForm();
    if (!data) return;
    const text =
      'Hi ' +
      CONTACT.brand +
      "! I'm " +
      data.name +
      (data.phone ? ' (' + data.phone + ')' : '') +
      '.\nInterested in: ' +
      data.interest +
      '\n' +
      data.message;
    window.open(wa(text), '_blank', 'noopener');
  });

  $('#cfEmail').addEventListener('click', () => {
    if (!CONTACT.email) {
      errorEl.textContent = 'Business email has not been configured yet.';
      return;
    }
    const data = readForm();
    if (!data) return;
    const body =
      'Name: ' + data.name + '\nPhone: ' + data.phone + '\nInterested in: ' + data.interest + '\n\n' + data.message;
    location.href =
      'mailto:' +
      CONTACT.email +
      '?subject=' +
      encodeURIComponent('Enquiry: ' + data.interest) +
      '&body=' +
      encodeURIComponent(body);
  });

  form.addEventListener('submit', event => event.preventDefault());
})();

(function () {
  const mobileCurrency = $('#mCurrency');
  if (!mobileCurrency) return;

  const syncActive = () => {
    const current = activeCurrency();
    $$('button', mobileCurrency).forEach(button => button.classList.toggle('active', button.dataset.cur === current));
  };

  mobileCurrency.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const realButton = $('#currencySwitch button[data-cur="' + button.dataset.cur + '"]');
    if (realButton) realButton.click();
  });
  document.addEventListener('currencychange', syncActive);
  syncActive();

  setupWhatsAppLink($('#mWa'), greeting);
  $$('#mobileNav a:not(.m-wa)').forEach(link =>
    link.addEventListener('click', () => $('#mobileNav').classList.remove('open')),
  );
})();
