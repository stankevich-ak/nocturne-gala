document.querySelectorAll('.review-carousel').forEach(section => {
  const track = section.querySelector('.tm-layout');
  const controls = section.querySelector('.review-controls');
  const previous = controls.querySelector('[data-review-prev]');
  const next = controls.querySelector('[data-review-next]');
  const playback = controls.querySelector('[data-review-playback]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !reduceMotion.matches;
  let hovered = false;
  let inView = false;

  function updateControls() {
    controls.hidden = track.scrollWidth <= track.clientWidth + 1;
    playback.textContent = playing ? 'Pause rotation' : 'Play rotation';
  }

  function move(direction) {
    const maximum = track.scrollWidth - track.clientWidth;
    const [first, second] = track.children;
    if (!second || maximum <= 1) return;
    const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    const end = direction > 0 && track.scrollLeft >= maximum - 2;
    const start = direction < 0 && track.scrollLeft <= 2;
    track.scrollTo({
      left: end ? 0 : start ? maximum : track.scrollLeft + direction * step,
      behavior: reduceMotion.matches || end || start ? 'instant' : 'smooth',
    });
  }

  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  playback.addEventListener('click', () => {
    playing = !playing;
    updateControls();
  });
  section.addEventListener('pointerenter', () => { hovered = true; });
  section.addEventListener('pointerleave', () => { hovered = false; });
  track.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  });
  reduceMotion.addEventListener('change', () => {
    if (reduceMotion.matches) playing = false;
    updateControls();
  });
  new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; }).observe(section);
  new ResizeObserver(updateControls).observe(track);
  window.setInterval(() => {
    if (playing && inView && !hovered && !document.hidden && !section.contains(document.activeElement)) move(1);
  }, 5000);
  updateControls();
});
