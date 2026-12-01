(function () {
  const SPECS = {
    'Meridian Blue': {
      case: '40mm Stainless Steel',
      movement: 'Automatic NH35',
      crystal: 'Sapphire',
      water: '100m',
      strap: 'Steel bracelet',
    },
    'Aurelia Gold': {
      case: '38mm Yellow Gold PVD',
      movement: 'Automatic',
      crystal: 'Sapphire',
      water: '50m',
      strap: 'Gold-tone bracelet',
    },
    'Nocturne Chrono': {
      case: '42mm Steel',
      movement: 'Chronograph Quartz',
      crystal: 'Sapphire',
      water: '100m',
      strap: 'Steel Bracelet',
    },
    'Verdant 40': {
      case: '40mm Titanium',
      movement: 'Automatic',
      crystal: 'Sapphire',
      water: '100m',
      strap: 'Steel bracelet',
    },
    'Axiom Skeleton': {
      case: '41mm Steel',
      movement: 'Skeleton Automatic',
      crystal: 'Sapphire',
      water: '50m',
      strap: 'Steel bracelet',
    },
    'Rosewood Classic': {
      case: '39mm Rose Gold PVD',
      movement: 'Automatic',
      crystal: 'Sapphire',
      water: '50m',
      strap: 'Alligator Leather',
    },
    'Meridian Night': {
      case: '40mm DLC Steel',
      movement: 'Automatic',
      crystal: 'Sapphire',
      water: '100m',
      strap: 'Steel bracelet',
    },
    'Obsidian Sport': {
      case: '43mm Steel',
      movement: 'Automatic',
      crystal: 'Sapphire',
      water: '200m',
      strap: 'Steel bracelet',
    },
    'Axiom Reserve': {
      case: '41mm Steel',
      movement: 'Automatic COSC',
      crystal: 'Sapphire',
      water: '50m',
      strap: 'Steel bracelet',
    },
  };
  const DEFAULT_SPECS = {
    case: '40mm Steel',
    movement: 'Automatic',
    crystal: 'Sapphire',
    water: '100m',
    strap: 'Leather',
  };

  const ADDONS = [
    { id: 'warranty', name: 'Extended 3-Year Warranty', price: 120 },
    { id: 'engraving', name: 'Personal Engraving', price: 45 },
    { id: 'strap', name: 'Extra Leather Strap', price: 85 },
    { id: 'gift', name: 'Premium Gift Box', price: 35 },
  ];

  const modal = $('#productModal');
  const copy = $('.modal-copy', modal);
  let card = null;

  function getSpecs(name) {
    const key = Object.keys(SPECS).find(k => name.includes(k) || k.includes(name.split(' ')[0]));
    return key ? SPECS[key] : DEFAULT_SPECS;
  }

  const photoCaptions = productCard => {
    const onWrist = /wrist/i.test(productCard.dataset.tag || '');
    return [
      onWrist ? 'On the wrist' : 'Full view',
      'Dial close-up',
      onWrist ? 'Strap & wrist detail' : 'Bracelet detail',
    ];
  };

  function buildGallery() {
    const photos = [card.dataset.image, card.dataset.wrist, card.dataset.detail].filter(Boolean);
    const captions = photoCaptions(card);
    const list = photos.map((src, i) => ({ src, title: card.dataset.name, sub: captions[i] }));
    const holder = $('.modal-image', modal);
    const mainImage = $('#modalProductImage');
    let selected = 0;

    mainImage.src = photos[0];
    $$('.pg-thumbs, .pg-hint', holder).forEach(node => node.remove());

    const hint = document.createElement('div');
    hint.className = 'pg-hint';
    hint.innerHTML = '<i class="fa-solid fa-expand" aria-hidden="true"></i> Tap to enlarge';
    holder.appendChild(hint);

    const thumbs = document.createElement('div');
    thumbs.className = 'pg-thumbs';
    thumbs.innerHTML = list
      .map(
        (item, i) =>
          `<button type="button" class="${i ? '' : 'on'}" aria-label="${esc(item.sub)}" data-i="${i}"><img src="${item.src}" alt="${esc(item.sub)}"/></button>`,
      )
      .join('');
    holder.appendChild(thumbs);

    thumbs.onclick = event => {
      const button = event.target.closest('button');
      if (!button) return;
      selected = +button.dataset.i;
      mainImage.src = list[selected].src;
      $$('button', thumbs).forEach((thumb, i) => thumb.classList.toggle('on', i === selected));
    };
    mainImage.onclick = () => openLightbox(list, selected);
  }

  function addonHTML(addon) {
    const row = `<div class="addon-item"><label><input type="checkbox" data-addon="${addon.id}" data-price="${addon.price}" data-name="${addon.name}"> ${addon.name}</label><span class="addon-price"></span></div>`;
    if (addon.id !== 'engraving') return row;
    return (
      row +
      '<div class="addon-engrave"><input type="text" maxlength="12" placeholder="Your text (max 12 letters)" aria-label="Engraving text" autocomplete="off"><small>Engraved on the case back.</small></div>'
    );
  }

  function ensureExtrasWrap() {
    let wrap = $('.specs-wrap', modal);
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'specs-wrap';
      const anchor = $('#modalProductDescription');
      anchor.parentNode.insertBefore(wrap, anchor.nextSibling);
      wrap.addEventListener('change', refreshExtras);
      wrap.addEventListener('input', refreshExtras);
      wrap.addEventListener('click', event => {
        if (event.target.closest('#modalAddEnhanced')) addCurrentToCart();
      });
    }
    return wrap;
  }

  function buildExtras() {
    const specs = getSpecs(card.dataset.name);
    ensureExtrasWrap().innerHTML = `
      <table class="specs-table">
        <tr><td>Case</td><td>${specs.case}</td></tr>
        <tr><td>Movement</td><td>${specs.movement}</td></tr>
        <tr><td>Crystal</td><td>${specs.crystal}</td></tr>
        <tr><td>Water Resistance</td><td>${specs.water}</td></tr>
        <tr><td>Strap</td><td>${specs.strap}</td></tr>
      </table>
      <div class="addons-box">
        <h4>Add-ons</h4>
        ${ADDONS.map(addonHTML).join('')}
      </div>
      <div class="addon-total"><span>Total</span><strong></strong></div>
      <div class="modal-actions">
        <button class="btn-primary" id="modalAddEnhanced">Add to Cart</button>
        <button class="btn-ghost" data-close-modal>Close</button>
      </div>`;
  }

  function ensureWhatsAppButton() {
    let link = $('#modalWa');
    if (!link) {
      link = document.createElement('a');
      link.id = 'modalWa';
      link.className = 'wa-btn';
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = 'Ask / Order on WhatsApp';
    }
    link.hidden = !CONTACT.whatsapp;
    copy.appendChild(link);
    return link;
  }

  const wrapEl = () => $('.specs-wrap', modal);
  const checkedAddons = () => $$('input[data-addon]:checked', wrapEl());
  const engravingToggle = () => $('input[data-addon="engraving"]', wrapEl());
  const engravingInput = () => $('.addon-engrave input', wrapEl());
  const extrasPrice = () => checkedAddons().reduce((sum, box) => sum + (parseFloat(box.dataset.price) || 0), 0);

  function selectionLabel() {
    const text = engravingInput() && engravingInput().value.trim();
    const names = checkedAddons().map(box =>
      box.dataset.addon === 'engraving' && text ? box.dataset.name + ' “' + text.toUpperCase() + '”' : box.dataset.name,
    );
    return names.length ? card.dataset.name + ' (+' + names.join(', ') + ')' : card.dataset.name;
  }

  function refreshExtras() {
    if (!card || !modal.classList.contains('open')) return;
    const wrap = wrapEl();
    const total = (parseFloat(card.dataset.price) || 0) + extrasPrice();

    $$('.addon-item', wrap).forEach(item => {
      $('.addon-price', item).textContent = '+' + money($('input[data-addon]', item).dataset.price);
    });
    $('.addon-engrave', wrap).classList.toggle('show', engravingToggle().checked);
    $('.addon-total strong', wrap).textContent = money(total);
    $('#modalAddEnhanced', wrap).textContent = 'Add to Cart · ' + money(total);
    $('#modalWa').href = wa(
      'Hi ' + CONTACT.brand + "! I'm interested in: " + selectionLabel() + ' : ' + money(total) + '. Is it available?',
    );
  }

  function addCurrentToCart() {
    const input = engravingInput();
    if (engravingToggle().checked && !input.value.trim()) {
      input.focus();
      input.placeholder = 'Enter engraving text first';
      return;
    }
    addToCart(selectionLabel(), (parseFloat(card.dataset.price) || 0) + extrasPrice());
    closeModals();
  }

  document.addEventListener('productopen', event => {
    card = event.detail;
    buildGallery();
    buildExtras();
    ensureWhatsAppButton();
    refreshExtras();
  });
  document.addEventListener('currencychange', refreshExtras);
})();
