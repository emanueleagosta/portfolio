const portfolioNav = document.querySelector('.portfolio-nav');
const portfolioSelection = portfolioNav.querySelector('.portfolio-nav-selection');
const portfolioLinks = [...portfolioNav.querySelectorAll('a')];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const mobileLayout = matchMedia('screen and (max-width: 46rem), screen and (max-width: 62rem) and (max-height: 34rem) and (hover: none) and (pointer: coarse)');
const socialMenu = document.querySelector('.portfolio-social');
const socialTrigger = socialMenu.querySelector('summary');
const socialLinks = socialMenu.querySelector('.portfolio-social-links');
let openedByHover = false;

function closeSocialMenu() {
  openedByHover = false;
  socialMenu.open = false;
}

socialMenu.addEventListener('pointerenter', event => {
  if (mobileLayout.matches || event.pointerType !== 'mouse' || socialMenu.open) return;
  openedByHover = true;
  socialMenu.open = true;
});

socialMenu.addEventListener('pointerleave', event => {
  if (event.pointerType === 'mouse' && openedByHover &&
      !socialLinks.contains(document.activeElement)) closeSocialMenu();
});

socialTrigger.addEventListener('click', event => {
  // A mouse click on the hovered disclosure keeps it open when the pointer leaves.
  if (openedByHover && event.detail > 0) event.preventDefault();
  openedByHover = false;
});

socialMenu.addEventListener('toggle', () => {
  socialLinks.inert = !socialMenu.open;
});

socialMenu.addEventListener('focusout', event => {
  // Safari can leave relatedTarget empty while a touch is activating a link.
  if (mobileLayout.matches && !event.relatedTarget) return;
  if (!socialMenu.contains(event.relatedTarget)) closeSocialMenu();
});

mobileLayout.addEventListener('change', closeSocialMenu);

document.addEventListener('pointerdown', event => {
  if (socialMenu.open && !socialMenu.contains(event.target)) closeSocialMenu();
});

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || event.defaultPrevented || !socialMenu.open) return;
  event.preventDefault();
  if (socialMenu.contains(document.activeElement)) socialTrigger.focus();
  closeSocialMenu();
});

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
  '.about-story',
  '.profile-experience > h2',
  '.profile-role',
  '.profile-contact-section',
  '.profile-capability',
  '.about-expertise',
  '.case-hero-art:not(.case-devices)',
  '.case-device',
  '.case-visual',
  '.case-mockups > .case-mockup',
  '.case-media-pair > .case-figure',
  '.case-section > :is(.case-section-title, .case-reading)',
  ':is(.case-body, .case-study) > :is(.case-project-meta, .case-figure, .case-closing, .case-concept-note)'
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
  if (!from.width || !to.width || !nav.width) return;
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

function caseRevealKind(element) {
  if (element.matches('.case-device, .case-mockup, .case-visual, .case-figure, .case-hero-art, .case-closing')) return 'case-media';
  if (element.closest('.case-body')) return 'case-text';
  return undefined;
}

function caseRevealSlot(element) {
  const group = element.parentElement;
  if (!group?.matches('.case-devices, .case-mockups, .case-media-pair, .case-photo-grid')) return 0;
  return [...group.children].indexOf(element);
}

function listingRevealKind(element) {
  if (element.matches('.work-gallery > article')) return 'work-card';
  if (!element.closest('.archive-main')) return undefined;
  if (element.matches('.archive-section-title, .profile-experience > h2')) return 'work-copy';
  if (element.matches('.talk-card, .selected-writing-card, .article-card, .about-story, .profile-role, .profile-contact-section, .profile-capability, .about-expertise')) return 'work-card';
  return undefined;
}

function releaseReveal(element) {
  element.removeAttribute('data-case-reveal');
  element.removeAttribute('data-work-reveal');
}

function isMobileGalleryItem(element) {
  return mobileLayout.matches && element.closest('[data-mobile-gallery]');
}

async function reveal(element, kind, delay = 0) {
  if (seen.has(element)) return;
  seen.add(element);
  revealObserver?.unobserve(element);

  if (isMobileGalleryItem(element) || element.matches(':focus-within') || element.contains(currentAnchor())) {
    releaseReveal(element);
    return;
  }

  const homeCard = kind === 'work-card' && element.matches('.work-gallery > article');
  if ((kind === 'case-media' || kind === 'work-card') && !homeCard) {
    // Start the reveal when the image can actually be seen, rather than while it loads.
    const images = [...element.querySelectorAll('img')];
    const decoded = Promise.allSettled(images.filter(img => !img.complete).map(img => img.decode()));
    if (kind === 'work-card') {
      // Remote article thumbnails must not hold back the card's text indefinitely.
      let timer;
      await Promise.race([decoded, new Promise(resolve => { timer = setTimeout(resolve, 1200); })]);
      clearTimeout(timer);
    } else {
      await decoded;
    }
    const bounds = element.getBoundingClientRect();
    if (!element.isConnected || reduceMotion.matches || isMobileGalleryItem(element) || element.matches(':focus-within') ||
        element.contains(currentAnchor()) || bounds.bottom < 0 || bounds.top > innerHeight) {
      releaseReveal(element);
      return;
    }
  }

  const motion = getComputedStyle(document.documentElement);
  const easing = motion.getPropertyValue('--portfolio-entrance-ease').trim();
  const caseMedia = kind === 'case-media';
  const caseText = kind === 'case-text';
  const workCard = kind === 'work-card';
  const workIntro = kind === 'work-copy' || kind === 'work-portrait';
  const slot = caseRevealSlot(element);
  const duration = caseMedia ? 1500 + Math.min(slot, 3) * 100
    : caseText ? 650 : workCard ? 900 : workIntro ? 450 : Number.parseFloat(motion.getPropertyValue(`--portfolio-${kind}`));
  if (caseMedia) delay += Math.min(slot, 3) * 140;
  if (workCard && !homeCard) {
    const gallery = element.parentElement;
    const earlierInRow = [...gallery.children].filter(sibling =>
      sibling !== element && Math.abs(sibling.offsetTop - element.offsetTop) < 2 && sibling.offsetLeft < element.offsetLeft
    ).length;
    delay += Math.min(earlierInRow, 2) * 100;
  }
  const frames = {
    'work-card': [
      { opacity: 0, translate: '0 24px' },
      { opacity: 1, translate: 'none' }
    ],
    'work-copy': [
      { opacity: .2, translate: '0 8px' },
      { opacity: 1, translate: 'none' }
    ],
    'work-portrait': [
      { opacity: .3, translate: '0 8px' },
      { opacity: 1, translate: 'none' }
    ],
    'case-media': [
      { opacity: 0, translate: '0 32px' },
      { opacity: 1, offset: .78 },
      { opacity: 1, translate: 'none' }
    ],
    'case-text': [
      { opacity: 0, translate: '0 12px' },
      { opacity: 1, translate: 'none' }
    ],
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

  const animation = element.animate(frames[kind], { duration, delay, easing: caseMedia || caseText || workCard || workIntro ? 'cubic-bezier(.25, .46, .45, .94)' : 'linear', fill: 'backwards' });
  // The animation owns the first frame before the pending style is released.
  releaseReveal(element);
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
  document.querySelectorAll('[data-case-reveal], [data-work-reveal]').forEach(releaseReveal);
  for (const animation of reveals.values()) animation.cancel();
  reveals.clear();
}

function observeReveals(container = document) {
  if (!revealObserver) return;
  for (const element of container.querySelectorAll(scrollReveals)) {
    if (seen.has(element) || isMobileGalleryItem(element)) continue;
    if (caseRevealKind(element)) element.setAttribute('data-case-reveal', 'pending');
    if (listingRevealKind(element)) element.setAttribute('data-work-reveal', 'pending');
    revealObserver.observe(element);
  }
}

function startReveals() {
  if (reduceMotion.matches || typeof Element.prototype.animate !== 'function') return;
  const restored = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
  const firstView = !location.hash && scrollY === 0 && !restored;
  const topLimit = document.body.classList.contains('archive-page') ? innerHeight : innerHeight * .88;
  const lead = document.querySelector('.work-intro > div, .archive-heading, .case-intro');
  const portrait = document.querySelector('.work-intro > img');
  const workPage = document.body.classList.contains('work-page');
  const archivePage = document.body.classList.contains('archive-page');

  if (firstView && portrait) reveal(portrait, 'work-portrait');
  if (firstView && workPage) {
    document.querySelectorAll('.work-intro-role, .work-intro-history, .home-bio .bio-heading, .home-bio .bio-description, .home-bio .bio-current, .home-bio .bio-footer').forEach((element, index) => {
      reveal(element, 'work-copy', 60 + index * 55);
    });
  }
  if (firstView && archivePage) {
    document.querySelectorAll('.archive-heading p').forEach((element, index) => {
      reveal(element, 'work-copy', 60 + index * 55);
    });
  }
  if (firstView && lead && !workPage && !archivePage) reveal(lead, document.body.classList.contains('case-page') ? 'case-text' : 'lead', portrait ? 55 : 0);

  // Every project arrives on page load, even when only a sliver is above the fold.
  // Native lazy loading still defers offscreen images, without hiding the cards.
  if (workPage) {
    document.querySelectorAll('.work-gallery > article').forEach((element, index) => {
      if (firstView) reveal(element, 'work-card', index * 90);
      else seen.add(element);
    });
  }

  const initial = [...document.querySelectorAll(scrollReveals)]
    .filter(element => element.getBoundingClientRect().top < topLimit);

  if (firstView) {
    initial.forEach((element, index) => {
      // Case studies use the same visibility gate on arrival and on scroll.
      if (caseRevealKind(element)) return;
      const listingKind = listingRevealKind(element);
      if (listingKind) {
        reveal(element, listingKind, Math.min(index, 3) * 70);
        return;
      }
      const kind = element.matches('.about-story') ? 'artwork' : 'reveal';
      reveal(element, kind, 95 + Math.min(index, 2) * 45);
    });
  } else {
    initial.forEach(element => seen.add(element));
  }

  if (!('IntersectionObserver' in window)) return;
  revealObserver = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting && (!(caseRevealKind(entry.target) || listingRevealKind(entry.target)) || entry.intersectionRatio >= .18))
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top ||
        a.boundingClientRect.left - b.boundingClientRect.left);
    visible.forEach((entry, index) => {
      const kind = caseRevealKind(entry.target) || listingRevealKind(entry.target) || 'reveal';
      reveal(entry.target, kind, (kind.startsWith('case-') || kind.startsWith('work-')) ? 0 : Math.min(index, 2) * 45);
    });
  }, {
    rootMargin: (document.body.classList.contains('case-page') || workPage || archivePage) ? `0px 0px -${Math.round(innerHeight * .18)}px 0px` : '0px 0px -24px 0px',
    threshold: (document.body.classList.contains('case-page') || workPage || archivePage) ? .18 : 0
  });
  observeReveals();
}

const mobileGalleries = document.querySelectorAll('[data-mobile-gallery]');

function updateMobileGalleries() {
  for (const gallery of mobileGalleries) {
    if (mobileLayout.matches) {
      gallery.tabIndex = 0;
      gallery.setAttribute('role', 'region');
      gallery.setAttribute('aria-label', gallery.dataset.mobileGallery);
      for (const item of gallery.querySelectorAll(scrollReveals)) {
        releaseReveal(item);
        revealObserver?.unobserve(item);
        reveals.get(item)?.cancel();
      }
    } else {
      gallery.removeAttribute('tabindex');
      gallery.removeAttribute('role');
      gallery.removeAttribute('aria-label');
      observeReveals(gallery);
    }
  }
}

if (mobileGalleries.length) {
  updateMobileGalleries();
  mobileLayout.addEventListener('change', updateMobileGalleries);
}

const chapterContents = document.querySelector('.case-contents');
if (chapterContents) {
  const nav = chapterContents.querySelector('.case-chapters');
  const caseMenu = document.querySelector('.case-mobile-menu');
  const caseMenuTrigger = caseMenu?.querySelector('summary');
  const mobileChapters = new Map([...caseMenu?.querySelectorAll('a[href^="#"]') ?? []].map(link => [link.hash, link]));
  const chapters = [...nav.querySelectorAll('a')].map(link => ({
    link,
    mobileLink: mobileChapters.get(link.hash),
    heading: document.getElementById(link.hash.slice(1))
  })).filter(chapter => chapter.heading);
  const marker = document.createElement('span');
  marker.className = 'case-chapter-selection';
  marker.setAttribute('aria-hidden', 'true');
  nav.prepend(marker);
  nav.dataset.animated = '';
  let frame = 0;
  let selected;
  let pending;
  let scrollTimer;

  function selectChapter(chapter) {
    if (!chapter) return;
    for (const { link, mobileLink } of chapters) {
      if (link === chapter.link) {
        link.setAttribute('aria-current', 'location');
        mobileLink?.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
        mobileLink?.removeAttribute('aria-current');
      }
    }
    marker.style.height = `${chapter.link.offsetHeight}px`;
    marker.style.transform = `translateY(${chapter.link.offsetTop}px)`;
    selected = chapter;
    requestAnimationFrame(() => { nav.dataset.markerReady = ''; });
  }

  function updateChapter() {
    frame = 0;
    const readingLine = document.querySelector('.portfolio-header').getBoundingClientRect().bottom + 48;
    const current = pending || chapters.findLast(({ heading }) => heading.getBoundingClientRect().top <= readingLine) || chapters[0];
    selectChapter(current);
  }

  function scheduleChapterUpdate() {
    if (!frame) frame = requestAnimationFrame(updateChapter);
  }

  function finishScroll() {
    clearTimeout(scrollTimer);
    pending = undefined;
    scheduleChapterUpdate();
  }

  window.addEventListener('scroll', () => {
    scheduleChapterUpdate();
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(finishScroll, 160);
  }, { passive: true });
  window.addEventListener('scrollend', finishScroll);
  for (const event of ['wheel', 'touchstart']) {
    window.addEventListener(event, () => { pending = undefined; }, { passive: true });
  }
  window.addEventListener('resize', scheduleChapterUpdate);
  window.addEventListener('pageshow', scheduleChapterUpdate);
  window.addEventListener('hashchange', scheduleChapterUpdate);
  if ('ResizeObserver' in window) new ResizeObserver(scheduleChapterUpdate).observe(nav);
  document.fonts?.ready.then(scheduleChapterUpdate);
  if (caseMenu) {
    document.addEventListener('pointerdown', event => {
      if (caseMenu.open && !caseMenu.contains(event.target)) caseMenu.open = false;
    });
    document.addEventListener('keydown', event => {
      if (!caseMenu.open || event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      caseMenu.open = false;
      caseMenuTrigger.focus();
    });
    caseMenu.addEventListener('focusout', event => {
      if (event.relatedTarget && !caseMenu.contains(event.relatedTarget)) caseMenu.open = false;
    });
    const closeCaseMenu = () => { caseMenu.open = false; };
    mobileLayout.addEventListener('change', closeCaseMenu);
    matchMedia('screen and (width < 55rem)').addEventListener('change', closeCaseMenu);
  }

  function followChapter(event, chapter) {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    const fromMobileMenu = event.currentTarget === chapter.mobileLink;
    if (fromMobileMenu) {
      event.preventDefault();
      caseMenu.open = false;
    }
    pending = chapter;
    // Keyboard navigation updates immediately; pointer navigation glides.
    const instant = event.detail === 0 || reduceMotion.matches;
    if (instant) {
      nav.removeAttribute('data-marker-ready');
      marker.getBoundingClientRect();
    }
    selectChapter(chapter);
    if (instant) marker.getBoundingClientRect();
    chapter.heading.focus({ preventScroll: true });
    if (fromMobileMenu) {
      if (location.hash === chapter.link.hash) chapter.heading.scrollIntoView();
      else location.hash = chapter.link.hash;
    }
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(finishScroll, 1200);
  }

  for (const chapter of chapters) {
    chapter.link.addEventListener('click', event => followChapter(event, chapter));
    chapter.mobileLink?.addEventListener('click', event => followChapter(event, chapter));
  }
  reduceMotion.addEventListener('change', () => {
    if (selected) selectChapter(selected);
  });
  scheduleChapterUpdate();
}

document.getElementById('articles-container')?.addEventListener('articlesrendered', event => {
  // A feed refresh should not hide cards the reader can already see.
  if (revealObserver) {
    for (const card of event.currentTarget.children) {
      const bounds = card.getBoundingClientRect();
      if (bounds.top < innerHeight && bounds.bottom > 0) seen.add(card);
    }
  }
  observeReveals(event.currentTarget);
});

document.addEventListener('focusin', event => {
  const pending = event.target.closest('[data-case-reveal], [data-work-reveal]');
  if (pending) {
    releaseReveal(pending);
    seen.add(pending);
    revealObserver?.unobserve(pending);
  }
  for (const [element, animation] of reveals) {
    if (element.contains(event.target)) animation.cancel();
  }
});

window.addEventListener('hashchange', () => {
  const target = currentAnchor();
  if (!target) return;
  for (const element of document.querySelectorAll('[data-case-reveal], [data-work-reveal]')) {
    if (element.contains(target)) {
      releaseReveal(element);
      seen.add(element);
      revealObserver?.unobserve(element);
    }
  }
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
