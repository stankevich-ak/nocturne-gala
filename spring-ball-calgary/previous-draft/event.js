(() => {
  const nav = document.querySelector('#nav .nav-links a[href="/events/"]');
  nav.classList.add('active');
  nav.setAttribute('aria-current', 'page');

  // Keep site navigation usable when the draft is opened directly from disk.
  if (location.protocol === 'file:') {
    document.querySelectorAll('#nav [href^="/"], footer [href^="/"]').forEach(link => {
      link.href = '..' + link.getAttribute('href') + 'index.html';
    });
    document.querySelector('#nav .nav-logo').src = '../logo.svg';
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hero = document.querySelector('#hero');
  const tickets = document.querySelector('#tickets');
  const sticky = document.querySelector('#sticky');

  const stickyObserver = new IntersectionObserver(() => {
    const heroPassed = hero.getBoundingClientRect().bottom <= 0;
    const ticketBounds = tickets.getBoundingClientRect();
    const ticketsVisible = ticketBounds.top < innerHeight && ticketBounds.bottom > 0;
    const show = heroPassed && !ticketsVisible;
    sticky.classList.toggle('is-visible', show);
    sticky.inert = !show;
  });
  stickyObserver.observe(hero);
  stickyObserver.observe(tickets);

  const gallery = document.querySelector('.photo-album');
  const controls = document.querySelector('.album-controls');
  const previous = controls.querySelector('[data-album-prev]');
  const next = controls.querySelector('[data-album-next]');

  function syncGallery() {
    const maximum = gallery.scrollWidth - gallery.clientWidth;
    controls.hidden = maximum <= 1;
    previous.disabled = gallery.scrollLeft <= 1;
    next.disabled = gallery.scrollLeft >= maximum - 1;
  }

  function moveGallery(direction) {
    const [first, second] = gallery.children;
    const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    gallery.scrollBy({ left: direction * step, behavior: reduceMotion.matches ? 'instant' : 'smooth' });
  }

  previous.addEventListener('click', () => moveGallery(-1));
  next.addEventListener('click', () => moveGallery(1));
  gallery.addEventListener('scroll', syncGallery, { passive: true });
  new ResizeObserver(syncGallery).observe(gallery);

  if (!reduceMotion.matches) {
    const stars = document.querySelector('.hero-stars');
    for (let index = 0; index < 28; index++) {
      const star = document.createElement('span');
      const size = 3 + Math.random() * 4;
      star.style.left = Math.random() * 100 + '%';
      star.style.top = Math.random() * 100 + '%';
      star.style.width = star.style.height = size + 'px';
      star.style.setProperty('--duration', 4 + Math.random() * 5 + 's');
      star.style.setProperty('--delay', Math.random() * 5 + 's');
      stars.append(star);
    }

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      });
    }, { threshold: .12 });
    document.querySelectorAll('[data-reveal]').forEach(element => revealObserver.observe(element));
  }
})();
