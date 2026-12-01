const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

const CART_KEY = 'TIMESCAPE-cart-v2';
const WISH_KEY = 'TIMESCAPE-wishlist-v2';
const USD_TO_PKR = 278;
const ICON_NE = '<i class="fa-solid fa-arrow-up icon-ne" aria-hidden="true"></i>';
const VIEW_CLOSEUP = 'View close-up ' + ICON_NE;
const VIEW_FULL = 'View full watch ' + ICON_NE;
const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

const esc = value => String(value).replace(/[&<>"']/g, char => HTML_ESCAPES[char]);

function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch (error) {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (error) {}
}

function readList(key) {
  try {
    const list = JSON.parse(readStorage(key) || '[]');
    return Array.isArray(list) ? list : [];
  } catch (error) {
    return [];
  }
}

function activeCurrency() {
  const active = $('#currencySwitch .active');
  return active && active.dataset.cur === 'PKR' ? 'PKR' : 'USD';
}

function money(usd) {
  if (activeCurrency() === 'PKR') {
    return 'Rs. ' + Math.round(Number(usd) * USD_TO_PKR).toLocaleString('en-PK');
  }
  return '$' + Number(usd).toLocaleString('en-US');
}

const cartPanel = $('#cartPanel');
const cartOverlay = $('#cartOverlay');
const cartItems = $('#cartItems');
const cartTotal = $('#cartTotal');
const cartCount = $('#cartCount');

let cart = readList(CART_KEY)
  .map(item => ({
    name: String((item && item.name) || ''),
    price: Number(item && item.price),
    qty: Math.max(1, parseInt(item && item.qty) || 1),
  }))
  .filter(item => item.name && isFinite(item.price) && item.price >= 0);

const cartSubtotal = () => cart.reduce((sum, item) => sum + item.price * item.qty, 0);

function cartItemHTML(item) {
  const name = esc(item.name);
  return `
    <div class="cart-item">
      <div class="cart-item-info">
        <strong>${name}</strong>
        <div class="cart-price">${money(item.price)} each</div>
        <div class="cart-qty">
          <button type="button" data-qty="-1" data-name="${name}" aria-label="Decrease quantity"><i class="fa-solid fa-minus" aria-hidden="true"></i></button>
          <span>${item.qty}</span>
          <button type="button" data-qty="1" data-name="${name}" aria-label="Increase quantity"><i class="fa-solid fa-plus" aria-hidden="true"></i></button>
        </div>
      </div>
      <button type="button" class="cart-remove" data-remove="${name}" title="Remove" aria-label="Remove item"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
    </div>`;
}

function renderCart() {
  const units = cart.reduce((sum, item) => sum + item.qty, 0);
  cartCount.textContent = units;

  if (cart.length) {
    cartItems.innerHTML =
      cart.map(cartItemHTML).join('') +
      `<div class="cart-actions"><span>${units} item(s)</span><button type="button" id="clearCart">Clear bag</button></div>`;
  } else {
    cartItems.innerHTML = '<div class="cart-empty-msg">Your bag is currently empty.</div>';
  }

  cartTotal.textContent = money(cartSubtotal());
  writeStorage(CART_KEY, JSON.stringify(cart));
}

function addToCart(name, price) {
  const existing = cart.find(item => item.name === name);
  if (existing) existing.qty++;
  else cart.push({ name, price: Number(price), qty: 1 });
  renderCart();
  openCart();
}

function clearCart() {
  cart = [];
  renderCart();
}

function changeQuantity(name, change) {
  const item = cart.find(entry => entry.name === name);
  if (!item) return;
  item.qty += change;
  if (item.qty <= 0) cart = cart.filter(entry => entry !== item);
  renderCart();
}

function openCart() {
  cartPanel.classList.add('open');
  cartOverlay.classList.add('open');
}

function closeCart() {
  cartPanel.classList.remove('open');
  cartOverlay.classList.remove('open');
}

$('#cartToggle').addEventListener('click', () => (cartPanel.classList.contains('open') ? closeCart() : openCart()));
$('#closeCart').addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

let wishlist = readList(WISH_KEY);

function renderWishlist() {
  writeStorage(WISH_KEY, JSON.stringify(wishlist));
  $$('.wish').forEach(button => {
    const saved = wishlist.includes(button.dataset.wish);
    button.classList.toggle('saved', saved);
    button.innerHTML = saved
      ? '<i class="fa-solid fa-heart" aria-hidden="true"></i> Saved'
      : '<i class="fa-regular fa-heart" aria-hidden="true"></i> Wishlist';
    button.setAttribute('aria-pressed', String(saved));
  });
}

function toggleWishlist(name) {
  wishlist = wishlist.includes(name) ? wishlist.filter(entry => entry !== name) : [...wishlist, name];
  renderWishlist();
}

function changePhoto(card) {
  const img = $('img', card);
  const showingCloseUp = img.dataset.view === 'close';

  img.src = showingCloseUp ? card.dataset.image : card.dataset.wrist;
  img.dataset.view = showingCloseUp ? 'main' : 'close';
  $('.photo-tag', card).textContent = showingCloseUp ? card.dataset.tag || 'STUDIO VIEW' : 'DIAL CLOSE-UP';
  $('.photo-toggle', card).innerHTML = showingCloseUp ? VIEW_CLOSEUP : VIEW_FULL;
}

let selectedProduct = null;
let modalShowingCloseUp = false;

function setModalOpen(id, isOpen) {
  const modal = $('#' + id);
  modal.classList.toggle('open', isOpen);
  modal.setAttribute('aria-hidden', String(!isOpen));
}

function openProduct(card) {
  selectedProduct = card;
  modalShowingCloseUp = false;
  $('#modalProductImage').src = card.dataset.image;
  $('#modalProductName').textContent = card.dataset.name;
  $('#modalProductMeta').textContent = card.dataset.category + ' · TIMESCAPE COLLECTION';
  $('#modalProductDescription').textContent = card.dataset.description;
  $('#modalProductPrice').textContent = money(card.dataset.price);
  $('#modalImageToggle').innerHTML = VIEW_CLOSEUP;
  setModalOpen('productModal', true);
  document.dispatchEvent(new CustomEvent('productopen', { detail: card }));
}

function closeModals() {
  setModalOpen('productModal', false);
  setModalOpen('galleryModal', false);
}

document.addEventListener('click', event => {
  if (event.target.closest('[data-close-modal]')) closeModals();
});
$$('.modal-backdrop').forEach(backdrop =>
  backdrop.addEventListener('click', event => {
    if (event.target === backdrop) closeModals();
  }),
);

$('#modalImageToggle').addEventListener('click', () => {
  if (!selectedProduct) return;
  modalShowingCloseUp = !modalShowingCloseUp;
  $('#modalProductImage').src = modalShowingCloseUp ? selectedProduct.dataset.wrist : selectedProduct.dataset.image;
  $('#modalImageToggle').innerHTML = modalShowingCloseUp ? VIEW_FULL : VIEW_CLOSEUP;
});

$('#modalAdd').addEventListener('click', () => {
  if (!selectedProduct) return;
  addToCart(selectedProduct.dataset.name, selectedProduct.dataset.price);
  closeModals();
});

document.addEventListener('click', event => {
  const target = event.target;

  const addButton = target.closest('.add');
  if (addButton) return addToCart(addButton.dataset.name, addButton.dataset.price);

  const photoToggle = target.closest('.photo-toggle');
  if (photoToggle) {
    event.preventDefault();
    return changePhoto(photoToggle.closest('.product'));
  }

  const detailsButton = target.closest('.details-btn');
  if (detailsButton) return openProduct(detailsButton.closest('.product'));

  const wishButton = target.closest('.wish');
  if (wishButton) return toggleWishlist(wishButton.dataset.wish);

  const removeButton = target.closest('[data-remove]');
  if (removeButton) {
    cart = cart.filter(item => item.name !== removeButton.dataset.remove);
    return renderCart();
  }

  const quantityButton = target.closest('[data-qty]');
  if (quantityButton) return changeQuantity(quantityButton.dataset.name, Number(quantityButton.dataset.qty));

  if (target.id === 'clearCart') clearCart();
});

function updateProductPrices() {
  $$('.product').forEach(card => {
    const priceEl = $('.price', card);
    if (priceEl) priceEl.textContent = money(card.dataset.price);
  });
}

$$('#currencySwitch button').forEach(button =>
  button.addEventListener('click', () => {
    $$('#currencySwitch button').forEach(other => other.classList.toggle('active', other === button));
    updateProductPrices();
    renderCart();
    document.dispatchEvent(new CustomEvent('currencychange'));
  }),
);

const search = $('#watchSearch');
const filter = $('#watchFilter');
const sort = $('#watchSort');
const grid = $('#productGrid');

function sortCards(cards) {
  const byPrice = (a, b) => Number(a.dataset.price) - Number(b.dataset.price);
  const comparers = {
    low: byPrice,
    high: (a, b) => byPrice(b, a),
    name: (a, b) => a.dataset.name.localeCompare(b.dataset.name),
  };
  return cards.sort(comparers[sort.value] || comparers.name);
}

function filterProducts() {
  const query = search.value.trim().toLowerCase();
  const lineup = filter.value;
  const isFiltering = query || lineup !== 'all';
  const cards = $$('.product', grid);

  if (isFiltering) $$('.extra-watch').forEach(card => card.classList.add('show'));

  cards.forEach(card => {
    const lineups = (card.dataset.lineups || '').split('|').filter(Boolean);
    const matchesText = card.textContent.toLowerCase().includes(query);
    const matchesLineup = lineup === 'all' || lineups.includes(lineup);
    card.hidden = !(matchesText && matchesLineup);
  });

  if (sort.value !== 'featured') {
    sortCards(cards.filter(card => !card.hidden)).forEach(card => grid.appendChild(card));
  }

  const visibleCount = cards.filter(card => !card.hidden).length;
  const emptyMessage = $('#emptyResults');
  $('#resultCount').textContent = visibleCount + ' timepiece' + (visibleCount === 1 ? '' : 's');
  emptyMessage.hidden = visibleCount !== 0;
  emptyMessage.textContent =
    visibleCount === 0 && lineup !== 'all' && !query
      ? lineup +
        ' are not currently in the sample catalogue. Add verified product details and images to list this line-up.'
      : 'No timepieces match your search.';
}

search.addEventListener('input', filterProducts);
filter.addEventListener('change', filterProducts);
sort.addEventListener('change', filterProducts);

$$('[data-gallery-filter]').forEach(button =>
  button.addEventListener('click', () => {
    const category = button.dataset.galleryFilter;
    $$('[data-gallery-filter]').forEach(other => other.classList.toggle('active', other === button));
    $$('.portfolio-tile').forEach(tile => (tile.hidden = category !== 'all' && tile.dataset.kind !== category));
    $('#portfolioGrid').classList.toggle('is-filtered', category !== 'all');
  }),
);

const revealTargets = $$('section:not(.hero), .product, .portfolio-tile');
revealTargets.forEach(el => el.classList.add('reveal'));

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(
    entries =>
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }),
    { threshold: 0.08 },
  );
  revealTargets.forEach(el => revealObserver.observe(el));
} else {
  revealTargets.forEach(el => el.classList.add('visible'));
}

$$('img').forEach(img =>
  img.addEventListener(
    'error',
    () => {
      img.style.opacity = '0';
      img.alt = 'Image not found. Keep the images folder beside index.html';
      const holder = img.parentElement;
      if (!holder) return;
      holder.style.background = 'linear-gradient(135deg,#142331,#080b10)';
      holder.style.position = 'relative';
      const note = document.createElement('span');
      note.textContent = 'IMAGE COULD NOT LOAD';
      note.style.cssText =
        'position:absolute;inset:auto 12px 12px;color:#BDEBFF;font:10px Arial,sans-serif;letter-spacing:.08em;text-align:center';
      holder.appendChild(note);
    },
    { once: true },
  ),
);

const CLOCK_ZONE = 'Asia/Karachi';
const clockTimeFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: CLOCK_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});
const clockDayFormat = new Intl.DateTimeFormat('en-GB', { timeZone: CLOCK_ZONE, day: '2-digit' });
const clockDateFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: CLOCK_ZONE,
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});
let lastClockTime = '';

function updateClock() {
  const now = new Date();
  const parts = {};
  clockTimeFormat.formatToParts(now).forEach(part => (parts[part.type] = part.value));

  const seconds = Number(parts.second) + now.getMilliseconds() / 1000;
  const minutes = Number(parts.minute) + seconds / 60;
  const hours = (Number(parts.hour) % 12) + minutes / 60;
  $('#hourHand').style.transform = `rotate(${hours * 30}deg)`;
  $('#minuteHand').style.transform = `rotate(${minutes * 6}deg)`;
  $('#secondHand').style.transform = `rotate(${seconds * 6}deg)`;

  const timeText = `${parts.hour}:${parts.minute}:${parts.second}`;
  if (timeText !== lastClockTime) {
    lastClockTime = timeText;
    $('#liveDigital').textContent = timeText;
    $('#watchDate').textContent = clockDayFormat.format(now);
    $('#liveDate').textContent = clockDateFormat.format(now);
  }
  requestAnimationFrame(updateClock);
}

const signup = $('#signup');
if (signup) {
  signup.addEventListener('submit', event => {
    event.preventDefault();
    $('#signupMessage').textContent = 'Thank you for joining the TIMESCAPE Dispatch.';
    signup.reset();
  });
}

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  closeModals();
  closeCart();
});

let loaderHidden = false;

function hideLoader() {
  if (loaderHidden) return;
  loaderHidden = true;
  const loader = $('#pageLoader');
  if (loader) loader.classList.add('hide');
  document.body.classList.add('hero-go');
}

window.addEventListener('load', () => setTimeout(hideLoader, Math.max(350, 3300 - performance.now())));
setTimeout(hideLoader, 7000);

renderCart();
renderWishlist();
updateClock();
