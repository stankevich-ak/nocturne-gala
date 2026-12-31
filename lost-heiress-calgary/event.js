(() => {
  const $ = selector => document.querySelector(selector);
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const nav = $('#nav');
  const syncNav = () => nav.classList.toggle('scrolled', scrollY > 0);
  addEventListener('scroll', syncNav, { passive: true });
  syncNav();

  // Sticky bar: after the hero, except while the tickets are on screen
  const hero = $('#hero'), tickets = $('#tickets'), sticky = $('#sticky');
  const stickyObserver = new IntersectionObserver(() => {
    const box = tickets.getBoundingClientRect();
    const show = hero.getBoundingClientRect().bottom <= 0 && !(box.top < innerHeight && box.bottom > 0);
    sticky.classList.toggle('is-visible', show);
    sticky.inert = !show;
  });
  stickyObserver.observe(hero);
  stickyObserver.observe(tickets);

  // Hero video
  const video = $('#heroVideo'), button = $('#motion');
  const syncIcon = () => {
    button.querySelector('path').setAttribute('d', video.paused ? 'M4 2l10 6-10 6z' : 'M3 2h4v12H3zM9 2h4v12H9z');
    button.setAttribute('aria-label', video.paused ? 'Play background video' : 'Pause background video');
  };
  video.addEventListener('play', syncIcon);
  video.addEventListener('pause', syncIcon);
  button.addEventListener('click', () => video.paused ? video.play().catch(() => {}) : video.pause());
  if (reduceMotion) { video.autoplay = false; video.pause(); }
  syncIcon();

  // Photo carousel
  const track = $('#hlTrack'), prev = $('#hlPrev'), next = $('#hlNext');
  const syncTrack = () => {
    prev.disabled = track.scrollLeft < 8;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 8;
  };
  const move = direction => track.scrollBy({ left: direction * Math.max(track.clientWidth * .8, 260), behavior: reduceMotion ? 'instant' : 'smooth' });
  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  track.addEventListener('scroll', syncTrack, { passive: true });
  new ResizeObserver(syncTrack).observe(track);

  // YouTube needs a web address, so a page opened from disk shows a poster that links to the video
  if (location.protocol === 'file:' || document.body.hasAttribute('data-preview')) {
    document.querySelectorAll('iframe[data-poster]').forEach(iframe => {
      const link = document.createElement('a'), poster = document.createElement('img'), label = document.createElement('span');
      link.className = 'video-link';
      link.href = 'https://www.youtube.com/watch?v=' + iframe.src.split('/embed/')[1];
      link.target = '_blank';
      link.rel = 'noopener';
      poster.src = iframe.dataset.poster;
      poster.alt = '';
      label.textContent = iframe.dataset.label;
      link.append(poster, label);
      iframe.replaceWith(link);
    });
  }

  if (reduceMotion) return;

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
    '#ticket-includes .inclusion-strip', '#tickets .tix-head', '#tickets .tix-rows', '#final-cta .final-c',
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
