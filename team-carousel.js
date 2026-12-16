document.querySelectorAll('.team-carousel--profiles').forEach((carousel) => {
  const slides = [...carousel.querySelectorAll('.team-slide')];
  const dots = [...carousel.querySelectorAll('[data-carousel-dot]')];
  const status = carousel.querySelector('.team-carousel__status');
  if (slides.length < 2) return;
  let active = 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !reducedMotion.matches;
  let hovered = false;
  let focused = false;
  let visible = true;
  let timer;
  const rotation = document.createElement('button');
  rotation.type = 'button';
  rotation.className = 'carousel-rotation';
  carousel.querySelector('.team-carousel__controls').insertAdjacentElement('afterend', rotation);
  const updateRotation = () => {
    window.clearInterval(timer);
    rotation.textContent = playing ? 'Pause slideshow' : 'Play slideshow';
    status.setAttribute('aria-live', playing && !focused ? 'off' : 'polite');
    if (playing && !hovered && !focused && visible && !document.hidden) {
      timer = window.setInterval(() => show(active + 1), 7000);
    }
  };
  const show = (index) => {
    active = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.hidden = i !== active;
      slide.classList.toggle('is-active', i === active);
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === active);
      if (i === active) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    status.textContent = `${active + 1} / ${slides.length}`;
  };
  rotation.addEventListener('click', () => {
    playing = !playing;
    updateRotation();
  });
  carousel.addEventListener('mouseenter', () => { hovered = true; updateRotation(); });
  carousel.addEventListener('mouseleave', () => { hovered = false; updateRotation(); });
  carousel.addEventListener('focusin', () => { focused = true; updateRotation(); });
  carousel.addEventListener('focusout', (event) => {
    if (!carousel.contains(event.relatedTarget)) { focused = false; updateRotation(); }
  });
  document.addEventListener('visibilitychange', updateRotation);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) playing = false;
    updateRotation();
  });
  if ('IntersectionObserver' in window) {
    visible = false;
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updateRotation();
    }).observe(carousel);
  }
  updateRotation();
  carousel.querySelector('[data-carousel-prev]').addEventListener('click', () => show(active - 1));
  carousel.querySelector('[data-carousel-next]').addEventListener('click', () => show(active + 1));
  dots.forEach((dot, i) => dot.addEventListener('click', () => show(i)));
  carousel.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    show(event.key === 'Home' ? 0 : event.key === 'End' ? slides.length - 1 : active + (event.key === 'ArrowRight' ? 1 : -1));
  });
  let touchStart = null;
  carousel.addEventListener('touchstart', (event) => {
    touchStart = event.touches.length === 1 ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null;
  }, { passive: true });
  carousel.addEventListener('touchend', (event) => {
    if (!touchStart) return;
    const dx = event.changedTouches[0].clientX - touchStart.x;
    const dy = event.changedTouches[0].clientY - touchStart.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(active + (dx < 0 ? 1 : -1));
    touchStart = null;
  }, { passive: true });
  carousel.addEventListener('touchcancel', () => { touchStart = null; }, { passive: true });
});
