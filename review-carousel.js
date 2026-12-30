document.querySelectorAll('.review-carousel').forEach(section => {
  const track = section.querySelector('.tm-layout');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const cards = Array.from(track.children);
  if (cards.length < 2) return;
  const copies = cards.map(card => {
    const copy = card.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    copy.inert = true;
    copy.hidden = true;
    return copy;
  });
  track.append(...copies);

  let paused = false;
  let hovered = false;
  let crossingSpeed = 0;
  let inView = false;
  let cycle = 0;
  let frame = 0;
  let lastTime = 0;
  let position = 0;
  let lastScroll = 0;
  let resumeAfter = 0;

  function distance(first, second) {
    return second.getBoundingClientRect().left - first.getBoundingClientRect().left;
  }

  function updateLayout() {
    crossingSpeed = track.clientWidth / 30000;
    const last = cards.at(-1);
    const width = distance(cards[0], last) + last.getBoundingClientRect().width;
    const overflows = width > track.clientWidth + 1;
    const loop = overflows && !reduceMotion.matches;
    const previousCycle = cycle;
    const previousPosition = track.scrollLeft;
    copies.forEach(copy => { copy.hidden = !loop; });
    track.classList.toggle('review-loop', loop);
    cycle = loop ? distance(cards[0], copies[0]) : 0;
    if (previousCycle && !cycle) track.scrollLeft = previousPosition % previousCycle;
    schedule();
  }

  function move(direction) {
    const maximum = track.scrollWidth - track.clientWidth;
    if (cards.length < 2 || maximum <= 1) return;
    const step = distance(cards[0], cards[1]);
    let left = track.scrollLeft;
    if (cycle) {
      left %= cycle;
      if (direction < 0 && left < step && left + cycle <= maximum) left += cycle;
      track.scrollLeft = left;
    }
    const end = direction > 0 && left >= maximum - 2;
    const start = direction < 0 && left <= 2;
    hold();
    track.scrollTo({
      left: end ? 0 : start ? maximum : left + direction * step,
      behavior: reduceMotion.matches || end || start ? 'instant' : 'smooth',
    });
  }

  function hold() {
    resumeAfter = performance.now() + 1000;
  }

  function hasKeyboardFocus() {
    return section.contains(document.activeElement) && document.activeElement.matches(':focus-visible');
  }

  function schedule() {
    if (!frame && !paused && cycle && inView && !document.hidden && !hasKeyboardFocus()) {
      lastTime = 0;
      frame = requestAnimationFrame(advance);
    }
  }

  function advance(time) {
    if (paused || !cycle || !inView || document.hidden || hasKeyboardFocus()) {
      frame = 0;
      return;
    }
    if (time >= resumeAfter && lastTime) {
      // Keep fractional progress even when scrollLeft rounds to a full pixel.
      if (track.scrollLeft !== lastScroll) position = track.scrollLeft;
      const speed = hovered ? crossingSpeed / 2 : crossingSpeed;
      position = (position + Math.min(time - lastTime, 40) * speed) % cycle;
      track.scrollLeft = position;
      lastScroll = track.scrollLeft;
    }
    lastTime = time;
    frame = requestAnimationFrame(advance);
  }

  function togglePlayback() {
    if (!cycle) return;
    paused = !paused;
    schedule();
  }

  track.addEventListener('click', event => {
    if (event.target.closest('a, button') || window.getSelection()?.type === 'Range') return;
    togglePlayback();
  });
  section.addEventListener('pointerenter', event => { hovered = event.pointerType === 'mouse'; });
  section.addEventListener('pointerleave', () => { hovered = false; schedule(); });
  section.addEventListener('focusout', () => requestAnimationFrame(schedule));
  track.addEventListener('touchstart', hold, { passive: true });
  track.addEventListener('touchmove', hold, { passive: true });
  track.addEventListener('touchend', hold, { passive: true });
  track.addEventListener('wheel', hold, { passive: true });
  track.addEventListener('keydown', event => {
    if (event.key === ' ' && event.target === track && cycle) {
      event.preventDefault();
      togglePlayback();
      return;
    }
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  });
  reduceMotion.addEventListener('change', updateLayout);
  document.addEventListener('visibilitychange', schedule);
  new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; schedule(); }).observe(track);
  new ResizeObserver(updateLayout).observe(track);
  updateLayout();
});
