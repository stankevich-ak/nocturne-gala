document.querySelectorAll('.review-carousel').forEach(section => {
  const track = section.querySelector('.tm-layout');
  const controls = section.querySelector('.review-controls');
  const previous = controls.querySelector('[data-review-prev]');
  const next = controls.querySelector('[data-review-next]');
  const playback = controls.querySelector('[data-review-playback]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const cards = Array.from(track.children);
  const copies = cards.map(card => {
    const copy = card.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    copy.inert = true;
    copy.hidden = true;
    return copy;
  });
  track.append(...copies);

  let playing = !reduceMotion.matches;
  let hovered = false;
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
    controls.hidden = !overflows;
    playback.textContent = playing ? 'Pause rotation' : 'Play rotation';
    playback.hidden = reduceMotion.matches;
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

  function schedule() {
    if (!frame && playing && cycle && inView && !document.hidden && !hovered &&
        !section.contains(document.activeElement)) {
      lastTime = 0;
      frame = requestAnimationFrame(advance);
    }
  }

  function advance(time) {
    if (!playing || !cycle || !inView || document.hidden || hovered ||
        section.contains(document.activeElement)) {
      frame = 0;
      return;
    }
    if (time >= resumeAfter && lastTime) {
      // Keep fractional progress even when scrollLeft rounds to a full pixel.
      if (track.scrollLeft !== lastScroll) position = track.scrollLeft;
      position = (position + Math.min(time - lastTime, 40) * 0.04) % cycle;
      track.scrollLeft = position;
      lastScroll = track.scrollLeft;
    }
    lastTime = time;
    frame = requestAnimationFrame(advance);
  }

  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  playback.addEventListener('click', () => {
    playing = !playing;
    updateLayout();
  });
  section.addEventListener('pointerenter', event => { hovered = event.pointerType === 'mouse'; });
  section.addEventListener('pointerleave', () => { hovered = false; schedule(); });
  section.addEventListener('focusout', () => requestAnimationFrame(schedule));
  track.addEventListener('touchstart', hold, { passive: true });
  track.addEventListener('touchmove', hold, { passive: true });
  track.addEventListener('touchend', hold, { passive: true });
  track.addEventListener('wheel', hold, { passive: true });
  track.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  });
  reduceMotion.addEventListener('change', () => {
    if (reduceMotion.matches) playing = false;
    updateLayout();
  });
  document.addEventListener('visibilitychange', schedule);
  new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; schedule(); }).observe(track);
  new ResizeObserver(updateLayout).observe(track);
  updateLayout();
});
