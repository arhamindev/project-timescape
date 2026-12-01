(function () {
  'use strict';
  const toggle = document.getElementById('mobileToggle');
  const drawer = document.getElementById('mobileNav');
  const backdrop = document.getElementById('navBackdrop');
  const closeButton = document.getElementById('closeMobile');
  if (!toggle || !drawer || !backdrop || !closeButton) return;

  let lastFocused = null;
  const focusableSelector = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function openDrawer() {
    if (drawer.classList.contains('open')) return;
    lastFocused = document.activeElement;
    backdrop.hidden = false;
    drawer.removeAttribute('inert');
    drawer.setAttribute('aria-hidden', 'false');
    drawer.classList.add('open');
    backdrop.classList.add('visible');
    toggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('nav-open');
    window.requestAnimationFrame(() => closeButton.focus());
  }

  function closeDrawer(returnFocus = true) {
    if (!drawer.classList.contains('open')) return;
    drawer.classList.remove('open');
    backdrop.classList.remove('visible');
    drawer.setAttribute('aria-hidden', 'true');
    drawer.setAttribute('inert', '');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('nav-open');
    window.setTimeout(() => {
      backdrop.hidden = true;
    }, 360);
    if (returnFocus && lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  toggle.addEventListener('click', openDrawer);
  closeButton.addEventListener('click', () => closeDrawer());
  backdrop.addEventListener('click', () => closeDrawer());

  drawer.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', () => closeDrawer(false));
  });

  document.addEventListener('keydown', event => {
    if (!drawer.classList.contains('open')) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeDrawer();
      return;
    }
    if (event.key === 'Tab') {
      const items = [...drawer.querySelectorAll(focusableSelector)].filter(el => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
})();
