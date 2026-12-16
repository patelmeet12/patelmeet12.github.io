// Native, progressive motion: content never depends on an animation to be visible.
const root = document.documentElement;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const running = new Map();
let enabled = false;

/** @param {HTMLElement} element */
function finish(element) {
  const animation = running.get(element);
  if (animation) {
    animation.cancel();
    running.delete(element);
  }
}

/** @param {HTMLElement} element */
function enter(element, delay = 0, kind = 'reveal') {
  if (!enabled || element.hidden || document.hidden) return;
  finish(element);
  const subtle = root.dataset.motionQuality === 'subtle';
  // Keep the main heading opaque for LCP, and never fade a focused control.
  const opaque = kind === 'headline' || element.contains(document.activeElement);
  const distance = kind === 'step' ? 10 : subtle ? 12 : 22;
  const animation = element.animate([
    { opacity: opaque ? 1 : kind === 'step' ? 0.7 : 0, transform: `translate3d(0, ${distance}px, 0)` },
    { opacity: 1, transform: 'translate3d(0, 0, 0)' }
  ], { duration: kind === 'step' ? 280 : subtle ? 420 : 620, delay, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' });
  running.set(element, animation);
  animation.onfinish = () => { if (running.get(element) === animation) running.delete(element); };
}

export function initMotion() {
  const button = /** @type {HTMLButtonElement} */ (document.getElementById('motion-toggle'));
  if (!button || !('IntersectionObserver' in window) || typeof Element.prototype.animate !== 'function') return;
  let paused = root.dataset.motion === 'paused';
  const connection = /** @type {Navigator & {connection?: {saveData?: boolean}}} */ (navigator).connection;
  root.dataset.motionQuality = matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency < 4) || connection?.saveData ? 'subtle' : 'full';
  /** @type {Map<HTMLElement, {delay: number, kind: string, seen: boolean}>} */
  const reveals = new Map();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const element = /** @type {HTMLElement} */ (entry.target);
      const state = reveals.get(element);
      if (!entry.isIntersecting || element.hidden || !state || state.seen) continue;
      state.seen = true;
      element.dataset.motionSeen = 'true';
      observer.unobserve(element);
      enter(element, state.delay, state.kind);
    }
  }, { threshold: 0.08, rootMargin: '0px 0px 24px 0px' });

  function register(selector, stagger = 65) {
    document.querySelectorAll(selector).forEach((node, index) => {
      const element = /** @type {HTMLElement} */ (node);
      if (reveals.has(element)) return;
      const kind = element.matches('h1') ? 'headline' : 'reveal';
      reveals.set(element, { delay: (index % 4) * stagger, kind, seen: false });
      element.dataset.motionReveal = kind;
    });
  }
  // Shared components cover every generated route without page-specific scripts.
  register('.hero-topline, .hero-copy > *, .portrait-stage', 45);
  register('.hero-proof > div, .stack-ribbon .container > span', 55);
  register('.section-heading > *, .about-grid > *, .certificate-layout > *, .faq-layout > div:first-child, .contact-copy > *');
  register('.service-grid > *, .featured-grid > *, .portfolio-grid > *, .ai-grid > *, .values-grid > *, .technology-grid > *, .engagement-grid > *, .article-grid > *');
  register('.process-list > details, .faq-list > details, .estimator-grid > *, .contact-form, .technology-section > h3');
  register('.breadcrumbs, .detail-hero > *, .detail-grid > *, .case-art, .project-gallery > *, .project-gallery-section > h2');
  register('.article-header > *, .article-toc, .article-prose > section, .article-sources, .article-share, .blog-topics, .closing-cta > *');
  register('.policy > h1, .policy > h2, .policy > p, .footer-top > *, .footer-links > *, .footer-bottom');

  const scenes = [...document.querySelectorAll('.hero, .portrait-stage, .detail-hero, .closing-cta')];
  const sceneObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => entry.target.classList.toggle('is-scene-visible', entry.isIntersecting));
  }, { rootMargin: '40px' });
  scenes.forEach(scene => scene.setAttribute('data-motion-scene', ''));

  // One passive scroll handler, one scheduled frame; no permanent JavaScript loop.
  const progress = document.querySelector('.reading-progress');
  let scrollFrame = 0;
  function updateProgress() {
    if (!progress || scrollFrame || !enabled || document.hidden) return;
    scrollFrame = requestAnimationFrame(() => {
      const distance = document.documentElement.scrollHeight - innerHeight;
      const position = distance > 0 ? Math.min(1, Math.max(0, scrollY / distance)) : 0;
      /** @type {HTMLElement} */ (progress).style.transform = `scaleX(${position})`;
      document.querySelector('.site-header')?.classList.toggle('is-scrolled', scrollY > 24);
      scrollFrame = 0;
    });
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(updateProgress).observe(document.body);

  function sync() {
    enabled = !paused && !reducedMotion.matches;
    root.dataset.motion = reducedMotion.matches ? 'reduced' : paused ? 'paused' : 'active';
    root.classList.toggle('motion-enabled', enabled);
    root.classList.toggle('motion-page-hidden', document.hidden);
    button.hidden = false;
    button.disabled = reducedMotion.matches;
    button.setAttribute('aria-pressed', String(!enabled));
    button.textContent = reducedMotion.matches ? 'Reduced motion enabled' : paused ? 'Enable animations' : 'Pause animations';
    button.title = reducedMotion.matches ? 'Animations follow your device accessibility preference.' : 'Control animations across this website.';
    observer.disconnect();
    sceneObserver.disconnect();
    if (enabled && !document.hidden) {
      reveals.forEach((state, element) => { if (!state.seen) observer.observe(element); });
      scenes.forEach(scene => sceneObserver.observe(scene));
      updateProgress();
    } else {
      for (const element of running.keys()) finish(element);
      cancelAnimationFrame(scrollFrame);
      scrollFrame = 0;
    }
    document.dispatchEvent(new CustomEvent('portfolio:motionchange', { detail: { enabled } }));
  }
  button.addEventListener('click', () => {
    paused = !paused;
    try { localStorage.setItem('meet-motion', paused ? 'paused' : 'auto'); } catch { /* Works without storage. */ }
    sync();
  });
  reducedMotion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pageshow', sync);
  // A keyboard user should never wait for an entrance. Pointer focus must not
  // cancel a transform between pointerdown and click and move the click target.
  let keyboardFocus = true;
  document.addEventListener('pointerdown', () => { keyboardFocus = false; }, { capture: true, passive: true });
  document.addEventListener('keydown', () => { keyboardFocus = true; }, { capture: true });
  document.addEventListener('focusin', event => {
    if (!(event.target instanceof Element)) return;
    for (const [element, state] of reveals) {
      if (element.contains(event.target)) {
        if (keyboardFocus) finish(element);
        state.seen = true;
        element.dataset.motionSeen = 'true';
        observer.unobserve(element);
      }
    }
  });
  document.addEventListener('portfolio:contentchange', /** @param {CustomEvent} event */ event => {
    const container = event.detail?.container;
    if (!(container instanceof HTMLElement)) return;
    if (event.detail.kind === 'step') enter(container, 0, 'step');
    else {
      for (const node of container.children) {
        const element = /** @type {HTMLElement} */ (node);
        finish(element);
        const state = reveals.get(element);
        if (!state) continue;
        if (element.hidden) { observer.unobserve(element); continue; }
        state.seen = false;
        delete element.dataset.motionSeen;
        if (enabled && !document.hidden) observer.observe(element);
      }
      updateProgress();
    }
  });
  sync();
}
