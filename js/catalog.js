(function () {
  const body = document.getElementById('priceListBody');
  if (!body) return;

  const products = [...document.querySelectorAll('#productGrid .product')];

  function render() {
    body.innerHTML = products
      .map(card => {
        const name = esc(card.dataset.name);
        const lineups = esc((card.dataset.lineups || 'Luxury').split('|').filter(Boolean).join(', '));
        const style = esc(card.dataset.category || 'Timepiece');
        return `<tr>
          <td><a href="#collection" class="price-product-link" data-price-target="${name}">${name}</a></td>
          <td>${lineups}</td>
          <td>${style}</td>
          <td class="price-cell">${money(card.dataset.price)}</td>
        </tr>`;
      })
      .join('');
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('[data-price-target]');
    if (!link) return;
    const card = products.find(item => item.dataset.name === link.dataset.priceTarget);
    if (!card) return;

    if (card.classList.contains('extra-watch')) card.classList.add('show', 'visible');
    card.hidden = false;
    document.getElementById('watchSearch').value = '';
    document.getElementById('watchFilter').value = 'all';
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  document.addEventListener('currencychange', render);
  render();
})();
