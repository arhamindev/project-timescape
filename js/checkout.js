(function () {
  const modal = $('#checkoutModal');
  const body = $('#checkoutBody');

  function openCheckout() {
    if (!cart.length) {
      alert('Your bag is empty. Add a watch first.');
      return;
    }

    const rows = cart
      .map(
        item =>
          `<div class="checkout-summary-row"><span>${esc(item.name)} × ${item.qty}</span><span>${money(item.price * item.qty)}</span></div>`,
      )
      .join('');

    body.innerHTML = `<h2>Checkout</h2>
      <div class="checkout-summary">${rows}<div class="checkout-summary-row total"><span>Total</span><span>${money(cartSubtotal())}</span></div></div>
      <form class="checkout-form" id="checkoutForm">
        <div class="row"><input type="text" name="name" placeholder="Full Name" required><input type="email" name="email" placeholder="Email" required></div>
        <input class="full" type="text" name="address" placeholder="Shipping Address" required>
        <div class="row"><input type="text" name="city" placeholder="City" required><input type="text" name="zip" placeholder="ZIP Code" required></div>
        <p class="checkout-demo-note">Academic demo only. No card details are requested and no payment is processed.</p>
        <button type="submit" class="place-order-btn">Place Order</button>
      </form>`;

    closeCart();
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');

    $('#checkoutForm').addEventListener('submit', event => {
      event.preventDefault();
      body.innerHTML = `<div class="order-success">
        <div class="check"><i class="fa-solid fa-check" aria-hidden="true"></i></div>
        <h3>Demo Checkout Complete</h3>
        <p>Your form validation was successful.<br>No payment was processed and no order was sent to a server.</p>
        <button type="button" class="place-order-btn" id="doneCheckout" style="margin-top:16px">Continue Shopping</button>
      </div>`;
      clearCart();
    });
  }

  function closeCheckout() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }

  document.addEventListener('click', event => {
    if (event.target.closest('#checkout')) {
      event.preventDefault();
      openCheckout();
    } else if (event.target.closest('#closeCheckout, #doneCheckout') || event.target === modal) {
      closeCheckout();
    }
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeCheckout();
  });
})();
