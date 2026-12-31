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

  const video = document.querySelector('.window-glass video');
  const toggle = document.querySelector('.motion-toggle');
  function syncVideo() {
    toggle.setAttribute('aria-pressed', String(video.paused));
    toggle.setAttribute('aria-label', video.paused ? 'Play video' : 'Pause video');
  }
  toggle.addEventListener('click', () => { video.paused ? video.play() : video.pause(); });
  video.addEventListener('play', syncVideo);
  video.addEventListener('pause', syncVideo);
  if (reduceMotion.matches) { video.autoplay = false; video.pause(); }
  syncVideo();

  if (reduceMotion.matches) return;

  // Drifting blossom petals in the hero and the closing section
  const petalColours = ['#f7bccb', '#fbd5de', '#d3c3f1', '#fff6f8'];
  document.querySelectorAll('#hero, #final-cta').forEach(section => {
    for (let index = 0; index < 16; index++) {
      const petal = document.createElement('span');
      const size = 9 + Math.random() * 9;
      petal.className = 'petal';
      petal.setAttribute('aria-hidden', 'true');
      petal.style.left = Math.random() * 100 + '%';
      petal.style.width = size + 'px';
      petal.style.height = size * .8 + 'px';
      petal.style.background = petalColours[index % petalColours.length];
      petal.style.setProperty('--drift', Math.random() * 160 - 80 + 'px');
      petal.style.setProperty('--time', 11 + Math.random() * 9 + 's');
      petal.style.setProperty('--delay', -Math.random() * 20 + 's');
      section.append(petal);
    }
  });

  // Section entrances, same as the Lost Heiress page
  const groups = [
    '#experience .section-text', '#rehearsals .journey-header', '#rehearsals .id-body',
    '#ticket-includes .inclusion-strip', '#tickets .tix-head', '#tickets .tix-rows',
    '#testimonials .tm-head', '#dress .dress-copy', '#music .music-copy', '#faq .faq-hdr',
  ];
  const revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      revealObserver.unobserve(entry.target);
      [...entry.target.children].forEach((child, index) => {
        child.style.setProperty('--reveal-delay', `${Math.min(index, 4) * 85}ms`);
        child.classList.add('in-view-reveal');
      });
    }
  }, { rootMargin: '0px 0px -12% 0px', threshold: .08 });
  document.querySelectorAll(groups.join(',')).forEach(group => revealObserver.observe(group));
})();
