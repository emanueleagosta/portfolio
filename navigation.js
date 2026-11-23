const portfolioNav = document.querySelector('.portfolio-nav');
const portfolioSelection = portfolioNav.querySelector('.portfolio-nav-selection');
const portfolioLinks = [...portfolioNav.querySelectorAll('a')];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let selectionAnimation;
let selectionMotion;
const reveals = new Map();
const seen = new WeakSet();
let revealObserver;
const selectionStorageKey = 'portfolio-nav-departure';

const scrollReveals = [
  '.work-gallery > article',
  '.talk-grid > .talk-card',
  '.selected-writing .archive-section-title',
  '.selected-writing-grid > a',
  '#more-writing-title',
  '.article-grid > a',
  '.about-profile',
  '.profile-experience > h2',
  '.profile-role',
  '.profile-panel',
  '.case-hero-art',
  ':is(.case-body, .case-study) > :is(.case-section, .case-project-meta, .case-figure, .case-media-pair, .case-photo-grid, .case-devices, .case-closing)'
].join(', ');

function sectionLink(url) {
  if (!url || url.origin !== location.origin) return undefined;
  const root = new URL(portfolioLinks[0].href).pathname.replace(/index\.html$/, '');
  if (url.pathname.startsWith(`${root}projects/`)) return portfolioLinks[0];
  const path = url.pathname.replace(/\/index\.html$/, '/');
  return portfolioLinks.find(link => new URL(link.href).pathname.replace(/\/index\.html$/, '/') === path);
}

function slideSelection(previousURL, departure) {
  selectionAnimation?.cancel();
  if (!previousURL || reduceMotion.matches || !portfolioSelection.animate) return;

  const previous = sectionLink(new URL(previousURL));
  const current = portfolioNav.querySelector('[aria-current]');
  if (!previous || !current || previous === current) return;

  const from = previous.getBoundingClientRect();
  const to = current.getBoundingClientRect();
  const nav = portfolioNav.getBoundingClientRect();
  const continuing = departure && Math.abs(departure.navWidth - nav.width) < 1;
  const motion = departure?.motion;
  if (continuing && motion?.destination === current.href) {
    const elapsed = Date.now() - motion.started;
    if (elapsed >= motion.duration) return;
    selectionMotion = motion;
    playSelection(motion.left + nav.left - to.left, motion.width / to.width, motion.duration, elapsed);
    return;
  }
  const widthRatio = (continuing ? departure.width : from.width) / to.width;
  const distance = continuing ? departure.left + nav.left - to.left : from.left - to.left;
  playSelection(distance, widthRatio);
}

function playSelection(distance, widthRatio, duration, elapsed = 0) {
  selectionAnimation?.cancel();
  const motion = getComputedStyle(portfolioNav);
  selectionAnimation = portfolioSelection.animate([
    { transform: `translateX(${distance}px) scaleX(${widthRatio})` },
    { transform: 'none' }
  ], {
    duration: duration ?? Number.parseFloat(motion.getPropertyValue('--portfolio-slide')),
    easing: motion.getPropertyValue('--portfolio-glide').trim()
  });
  selectionAnimation.currentTime = elapsed;
}

portfolioNav.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link || event.defaultPrevented || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
      link.target === '_blank' || link.href === location.href ||
      reduceMotion.matches || !portfolioSelection.animate) return;

  const from = portfolioSelection.getBoundingClientRect();
  const nav = portfolioNav.getBoundingClientRect();
  const to = link.getBoundingClientRect();
  selectionMotion = {
    destination: link.href,
    left: from.left - nav.left,
    width: from.width,
    started: Date.now(),
    duration: Number.parseFloat(getComputedStyle(portfolioNav).getPropertyValue('--portfolio-slide'))
  };
  portfolioSelection.style.gridColumn = getComputedStyle(link).gridColumn;
  playSelection(from.left - to.left, from.width / to.width, selectionMotion.duration);
});

function animateArrival(restored = false) {
  selectionAnimation?.cancel();
  selectionMotion = undefined;
  portfolioSelection.style.removeProperty('grid-column');
  const reloaded = performance.getEntriesByType('navigation')[0]?.type === 'reload';
  if (!restored && reloaded) return;

  let departure;
  try {
    departure = JSON.parse(sessionStorage.getItem(selectionStorageKey));
    sessionStorage.removeItem(selectionStorageKey);
  } catch {
    // Native links and the referrer fallback also work when storage is unavailable.
  }
  const recent = departure && Date.now() - departure.time < 30000;
  const previousURL = recent ? departure.url :
    window.navigation?.activation?.from?.url ?? document.referrer;
  slideSelection(previousURL, recent ? departure : undefined);
}

// Capture the visible pill so a quick second navigation continues from its current position.
window.addEventListener('pagehide', () => {
  const pill = portfolioSelection.getBoundingClientRect();
  const nav = portfolioNav.getBoundingClientRect();
  try {
    sessionStorage.setItem(selectionStorageKey, JSON.stringify({
      url: location.href,
      left: pill.left - nav.left,
      width: pill.width,
      navWidth: nav.width,
      motion: selectionMotion,
      time: Date.now()
    }));
  } catch {
    // Storage is optional for navigation.
  }
  selectionAnimation?.cancel();
  portfolioSelection.style.removeProperty('grid-column');
});
animateArrival();
window.addEventListener('pageshow', event => {
  if (event.persisted) animateArrival(true);
});
window.addEventListener('resize', () => selectionAnimation?.cancel());

function reveal(element, kind, delay = 0) {
  if (seen.has(element)) return;
  seen.add(element);
  revealObserver?.unobserve(element);

  if (element.matches(':focus-within') || element.contains(currentAnchor())) return;

  const motion = getComputedStyle(document.documentElement);
  const easing = motion.getPropertyValue('--portfolio-entrance-ease').trim();
  const duration = Number.parseFloat(motion.getPropertyValue(`--portfolio-${kind}`));
  const frames = {
    lead: [
      { opacity: .35, translate: '0 24px', scale: .98, easing },
      { opacity: 1, translate: 'none', scale: 1 }
    ],
    artwork: [
      { opacity: .4, translate: '0 24px', scale: .90, easing },
      { opacity: 1, translate: 'none', scale: 1.012, offset: .77, easing },
      { opacity: 1, translate: 'none', scale: 1 }
    ],
    reveal: [
      { opacity: .45, translate: '0 28px', easing },
      { opacity: 1, translate: 'none' }
    ]
  };

  const animation = element.animate(frames[kind], { duration, delay, fill: 'backwards' });
  reveals.set(element, animation);
  const cleanup = () => reveals.delete(element);
  animation.onfinish = cleanup;
  animation.oncancel = cleanup;
}

function currentAnchor() {
  if (!location.hash) return null;
  try {
    return document.getElementById(decodeURIComponent(location.hash.slice(1)));
  } catch {
    return null;
  }
}

function cancelReveals() {
  for (const animation of reveals.values()) animation.cancel();
  reveals.clear();
}

function observeReveals(container = document) {
  if (!revealObserver) return;
  for (const element of container.querySelectorAll(scrollReveals)) {
    if (!seen.has(element)) revealObserver.observe(element);
  }
}

function startReveals() {
  if (reduceMotion.matches || typeof Element.prototype.animate !== 'function') return;
  const restored = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
  const firstView = !location.hash && scrollY === 0 && !restored;
  const topLimit = innerHeight * .88;
  const lead = document.querySelector('.work-intro > div, .archive-heading, .case-intro');
  const portrait = document.querySelector('.work-intro > img');

  if (firstView && portrait) reveal(portrait, 'artwork');
  if (firstView && lead) reveal(lead, 'lead', portrait ? 55 : 0);

  const initial = [...document.querySelectorAll(scrollReveals)]
    .filter(element => element.getBoundingClientRect().top < topLimit);

  if (firstView) {
    initial.forEach((element, index) => {
      const kind = element.matches('.case-hero-art, .about-profile') ? 'artwork' : 'reveal';
      reveal(element, kind, 95 + Math.min(index, 2) * 45);
    });
  } else {
    initial.forEach(element => seen.add(element));
  }

  if (!('IntersectionObserver' in window)) return;
  revealObserver = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top ||
        a.boundingClientRect.left - b.boundingClientRect.left);
    visible.forEach((entry, index) => {
      const kind = entry.target.matches('.case-hero-art, .case-figure, .case-media-pair, .case-photo-grid') ? 'artwork' : 'reveal';
      reveal(entry.target, kind, Math.min(index, 2) * 45);
    });
  }, { rootMargin: '0px 0px -24px 0px' });
  observeReveals();
}

const chapterContents = document.querySelector('.case-contents');
if (chapterContents) {
  const chapters = [...chapterContents.querySelectorAll('.case-chapters a')].map(link => ({
    link,
    heading: document.getElementById(link.hash.slice(1))
  })).filter(chapter => chapter.heading);
  let frame = 0;

  function updateChapter() {
    frame = 0;
    const readingLine = document.querySelector('.portfolio-header').getBoundingClientRect().bottom + 48;
    const current = chapters.findLast(({ heading }) => heading.getBoundingClientRect().top <= readingLine);
    for (const chapter of chapters) {
      if (chapter === current) chapter.link.setAttribute('aria-current', 'location');
      else chapter.link.removeAttribute('aria-current');
    }
  }

  function scheduleChapterUpdate() {
    if (!frame) frame = requestAnimationFrame(updateChapter);
  }

  window.addEventListener('scroll', scheduleChapterUpdate, { passive: true });
  window.addEventListener('resize', scheduleChapterUpdate);
  window.addEventListener('pageshow', scheduleChapterUpdate);
  window.addEventListener('hashchange', scheduleChapterUpdate);
  for (const { link, heading } of chapters) {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      heading.focus({ preventScroll: true });
    });
  }
  scheduleChapterUpdate();
}

document.getElementById('articles-container')?.addEventListener('articlesrendered', event => {
  observeReveals(event.currentTarget);
});

document.addEventListener('focusin', event => {
  for (const [element, animation] of reveals) {
    if (element.contains(event.target)) animation.cancel();
  }
});

window.addEventListener('hashchange', () => {
  const target = currentAnchor();
  if (!target) return;
  for (const [element, animation] of reveals) {
    if (element.contains(target)) animation.cancel();
  }
});

requestAnimationFrame(startReveals);
window.addEventListener('pagehide', cancelReveals);
reduceMotion.addEventListener('change', event => {
  if (event.matches) {
    selectionAnimation?.cancel();
    revealObserver?.disconnect();
    revealObserver = undefined;
    cancelReveals();
  }
});
