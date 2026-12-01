(function () {
  'use strict';
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const visitEl = $('#visitorCount');
  if (visitEl) {
    const countKey = 'timescape-local-visit-count-v1';
    const sessionKey = 'timescape-counted-this-session-v1';
    try {
      let count = Math.max(0, Number(localStorage.getItem(countKey)) || 0);
      if (!sessionStorage.getItem(sessionKey)) {
        count += 1;
        localStorage.setItem(countKey, String(count));
        sessionStorage.setItem(sessionKey, '1');
      }
      visitEl.textContent = count.toLocaleString('en-US');
    } catch (error) {
      visitEl.textContent = '0';
      visitEl.title = 'Browser storage is unavailable';
    }
  }

  const dateEl = $('#tickerDate'),
    timeEl = $('#tickerTime'),
    dateClone = $('#tickerDateClone'),
    timeClone = $('#tickerTimeClone');
  const dateFormat = new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timeFormat = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  function updateTickerClock() {
    const now = new Date(),
      dateText = 'DATE: ' + dateFormat.format(now).toUpperCase(),
      timeText = 'TIME: ' + timeFormat.format(now).toUpperCase();
    [dateEl, dateClone].forEach(el => {
      if (el) el.textContent = dateText;
    });
    [timeEl, timeClone].forEach(el => {
      if (el) el.textContent = timeText;
    });
  }
  updateTickerClock();
  window.setInterval(updateTickerClock, 1000);

  const locationEls = [$('#tickerLocation'), $('#tickerLocationClone')].filter(Boolean);
  const locateButtons = [$('#locateMe'), $('#locateMeClone')].filter(Boolean);
  function setLocation(message) {
    locationEls.forEach(el => (el.textContent = 'LOCATION: ' + message.toUpperCase()));
  }
  if (locateButtons.length) {
    locateButtons.forEach(locateButton =>
      locateButton.addEventListener('click', () => {
        if (!navigator.geolocation) {
          setLocation('Geolocation not supported');
          return;
        }
        locateButton.disabled = true;
        locateButton.textContent = 'LOCATING…';
        navigator.geolocation.getCurrentPosition(
          position => {
            const latitude = position.coords.latitude,
              longitude = position.coords.longitude;
            const lat = Math.abs(latitude).toFixed(3) + '° ' + (latitude >= 0 ? 'N' : 'S');
            const lon = Math.abs(longitude).toFixed(3) + '° ' + (longitude >= 0 ? 'E' : 'W');
            setLocation(`${lat}, ${lon}`);
            locateButtons.forEach(button => {
              button.disabled = false;
              button.textContent = 'UPDATE LOCATION';
            });
          },
          error => {
            const message =
              error.code === 1 ? 'Permission denied' : error.code === 2 ? 'Position unavailable' : 'Request timed out';
            setLocation(message);
            locateButtons.forEach(button => {
              button.disabled = false;
              button.textContent = 'TRY LOCATION AGAIN';
            });
          },
          { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
        );
      }),
    );
  }

  const navLinks = [...document.querySelectorAll('#mobileNav a[data-section-link]')];
  const sectionIds = navLinks.map(link => link.getAttribute('href')).filter(href => href && href.startsWith('#'));
  const sections = sectionIds.map(id => document.querySelector(id)).filter(Boolean);
  function setActive(id) {
    navLinks.forEach(link => {
      const active = link.getAttribute('href') === '#' + id;
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  if ('IntersectionObserver' in window && sections.length) {
    const observer = new IntersectionObserver(
      entries => {
        const visible = entries
          .filter(entry => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: [0, 0.1, 0.25, 0.5] },
    );
    sections.forEach(section => observer.observe(section));
  }
  navLinks.forEach(link => link.addEventListener('click', () => setActive(link.hash.slice(1))));
})();
