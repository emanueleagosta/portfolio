(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const introduction = document.querySelector('.about-profile');
  if (introduction) {
    // Add a new aspect here: the bio, photo, and navigation stay in sync.
    const aspects = [
      {
        role: 'a product designer', theme: 'designer',
        description: 'I design and build apps for Apple platforms, from movie trackers to tools for presentations.',
        photo: 'assets/general-assets/emanuele-agosta-work-portrait.jpg',
        alt: 'Emanuele Agosta', position: '50% 18%'
      },
      {
        role: 'an Apple Certified Trainer', theme: 'trainer',
        description: 'I teach design through practical examples, workshops, and feedback people can use in their own work.',
        photo: 'assets/talks/designfao.webp',
        alt: 'Emanuele Agosta presenting a spatial design session at designFAO',
        position: '65% 45%'
      },
      {
        role: 'a speaker', theme: 'speaker',
        description: 'I share what I learn about design at conferences and workshops, with a focus on Apple platforms.',
        photo: 'assets/talks/letsvision.webp',
        alt: 'Emanuele Agosta speaking at Let’s Vision in China',
        position: '50% 35%'
      },
      {
        role: 'a gamer', theme: 'gamer',
        description: 'I’m playing GTA VI at the moment. I love Kingdom Hearts, One Piece, anime, and manga. I also play guitar, listen to metal, and read design books.',
        photo: 'assets/general-assets/emanuele-agosta-work-portrait.jpg',
        alt: 'Emanuele Agosta', position: '50% 18%'
      }
    ];
    const switcher = introduction.querySelector('.bio-switch');
    const roleStack = introduction.querySelector('.bio-role-stack');
    const switchIcon = switcher.querySelector('svg');
    const description = introduction.querySelector('.bio-description');
    const frame = introduction.querySelector('.bio-photo-frame');
    const nextPhoto = introduction.querySelector('.bio-photo-next');
    const playback = introduction.querySelector('.bio-playback');
    const playbackToggle = playback.querySelector('button');
    const progress = playback.querySelector('[role="progressbar"]');
    const progressFill = playback.querySelector('.bio-progress-fill');
    const firstPhoto = frame.querySelector('.bio-photo');
    let active = 0;
    const transitions = new Map();
    let iconRotation = 0;
    // Every layer keeps its own animation so rapid clicks continue from the
    // current presentation instead of resetting an unfinished transition.
    function blend(element, visible, { duration = 380, distance = 6, blur = 2, delay = 0, instant = false } = {}) {
      const previous = transitions.get(element);
      const presenting = previous?.playState === 'running';
      const style = getComputedStyle(element);
      const opacity = Number.parseFloat(style.opacity);
      let from = { opacity, transform: style.transform, filter: style.filter };
      previous?.cancel();
      element.dataset.active = String(visible);
      if (instant || typeof element.animate !== 'function' || (!visible && opacity < .001)) {
        transitions.delete(element);
        return;
      }
      if (visible && opacity < .001 && !presenting) {
        from = { opacity: 0, transform: `translateY(${distance}px)`, filter: `blur(${blur}px)` };
      }
      const to = visible
        ? { opacity: 1, transform: 'translateY(0)', filter: 'blur(0px)' }
        : { opacity: 0, transform: `translateY(${-distance * .65}px)`, filter: `blur(${blur}px)` };
      const animation = element.animate([from, to], {
        duration: visible ? duration : Math.round(duration * .75), delay,
        easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'both'
      });
      transitions.set(element, animation);
      animation.onfinish = () => {
        if (transitions.get(element) !== animation) return;
        transitions.delete(element);
        animation.cancel();
      };
    }
    let swipeStart;
    let suppressClickUntil = 0;
    let instantFrame;
    const labels = aspects.map((aspect, index) => {
      const label = index === 0 ? roleStack.querySelector('.bio-role') : document.createElement('span');
      label.className = 'bio-role';
      label.textContent = aspect.role;
      label.dataset.active = String(index === 0);
      if (index > 0) roleStack.append(label);
      return label;
    });
    const storyWords = [];
    const stories = aspects.map((aspect, index) => {
      const paragraph = index === 0 ? description.querySelector('p') : document.createElement('p');
      paragraph.textContent = '';
      // Assistive technology gets the complete sentence once; visual words
      // animate independently without changing line wrapping or paragraph size.
      const accessibleCopy = document.createElement('span');
      accessibleCopy.className = 'archive-visually-hidden';
      accessibleCopy.textContent = aspect.description;
      const visualCopy = document.createElement('span');
      visualCopy.setAttribute('aria-hidden', 'true');
      const words = [];
      aspect.description.split(/(\s+)/).forEach(part => {
        if (/^\s+$/.test(part)) { visualCopy.append(document.createTextNode(part)); return; }
        if (!part) return;
        const word = document.createElement('span');
        word.className = 'bio-word';
        word.textContent = part;
        word.dataset.active = String(index === 0);
        words.push(word);
        visualCopy.append(word);
      });
      storyWords.push(words);
      paragraph.append(accessibleCopy, visualCopy);
      paragraph.setAttribute('aria-hidden', String(index !== 0));
      paragraph.dataset.active = String(index === 0);
      if (index > 0) description.append(paragraph);
      return paragraph;
    });
    function revealStory(index, visible, instant) {
      const paragraph = stories[index];
      const words = storyWords[index];
      const wasActive = paragraph.dataset.active === 'true';
      paragraph.dataset.active = String(visible);
      paragraph.setAttribute('aria-hidden', String(!visible));
      if (!visible && !wasActive && !words.some(word => transitions.has(word))) return;
      const stagger = visible ? Math.min(20, 420 / Math.max(1, words.length - 1)) : 5;
      words.forEach((word, i) => blend(word, visible, {
        duration: visible ? 320 : 180, distance: visible ? 3 : 2, blur: visible ? 5 : 3,
        delay: instant ? 0 : (visible ? 150 : 0) + i * stagger, instant
      }));
    }
    const photos = aspects.map((aspect, index) => {
      const photo = index === 0 ? firstPhoto : document.createElement('img');
      photo.className = 'bio-photo';
      photo.src = aspect.photo;
      photo.alt = aspect.alt;
      photo.style.objectPosition = aspect.position;
      photo.draggable = false;
      photo.dataset.active = String(index === 0);
      photo.setAttribute('aria-hidden', String(index !== 0));
      if (index > 0) { photo.decoding = 'async'; frame.insertBefore(photo, nextPhoto); }
      return photo;
    });
    introduction.querySelector('.bio-role-fallback').hidden = true;
    [switcher, nextPhoto, playback, introduction.querySelector('.bio-photo-cue')].forEach(element => { element.hidden = false; });

    function showAspect(index, keyboard = false, automatic = false) {
      const next = (index + aspects.length) % aspects.length;
      if (next === active) return;
      const samePhoto = aspects[active].photo === aspects[next].photo;
      active = next;
      const aspect = aspects[active];
      description.setAttribute('aria-live', automatic ? 'off' : 'polite');
      introduction.dataset.bioTheme = aspect.theme;
      const instant = reduced.matches || keyboard;
      cancelAnimationFrame(instantFrame);
      frame.dataset.instant = String(instant || samePhoto);
      introduction.dataset.bioInstant = String(instant);
      iconRotation += 180;
      switchIcon.style.transform = `rotate(${iconRotation}deg)`;
      switcher.setAttribute('aria-label', `Show another side of Emanuele. Currently ${aspect.role}`);
      nextPhoto.setAttribute('aria-label', `Next photo and bio. Currently ${aspect.role}`);
      labels.forEach((label, i) => blend(label, i === active, { duration: 420, distance: 9, blur: 3, instant }));
      stories.forEach((story, i) => revealStory(i, i === active, instant));
      photos.forEach((photo, i) => { photo.dataset.active = String(i === active); photo.setAttribute('aria-hidden', String(i !== active)); });
      resetClock();
      if (instant || samePhoto) {
        frame.getBoundingClientRect();
        instantFrame = requestAnimationFrame(() => { delete frame.dataset.instant; delete introduction.dataset.bioInstant; });
      }
    }
    switcher.addEventListener('click', event => showAspect(active + 1, event.detail === 0));
    nextPhoto.addEventListener('click', event => {
      if (event.detail > 0 && performance.now() < suppressClickUntil) return;
      showAspect(active + 1, event.detail === 0);
    });
    frame.addEventListener('pointerdown', event => {
      if (event.pointerType === 'mouse' || !event.isPrimary) return;
      suppressClickUntil = 0;
      swipeStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
    });
    frame.addEventListener('pointerup', event => {
      if (!swipeStart || event.pointerId !== swipeStart.id) return;
      const dx = event.clientX - swipeStart.x;
      const dy = event.clientY - swipeStart.y;
      swipeStart = null;
      if (Math.abs(dx) < 35 || Math.abs(dx) < Math.abs(dy) * 1.25) return;
      suppressClickUntil = performance.now() + 400;
      showAspect(active + (dx < 0 ? 1 : -1));
    });
    frame.addEventListener('pointercancel', () => { swipeStart = null; suppressClickUntil = 0; });
    const holdDuration = 8000;
    let playbackEnabled = !reduced.matches;
    let inView = false;
    let keyboardFocus = false;
    const hoveredAreas = new Set();
    let elapsed = 0;
    let lastTick = 0;
    let clockFrame;
    let lastAnnouncedSecond = -1;
    const canPlay = () => playbackEnabled && inView && !document.hidden && !keyboardFocus && hoveredAreas.size === 0;
    function renderProgress() {
      const fraction = Math.min(elapsed / holdDuration, 1);
      progressFill.style.transform = `scaleX(${fraction})`;
      const second = Math.floor(elapsed / 1000);
      if (second === lastAnnouncedSecond) return;
      lastAnnouncedSecond = second;
      progress.setAttribute('aria-valuenow', String(Math.round(fraction * 100)));
      progress.setAttribute('aria-valuetext', `${aspects[active].role}, ${active + 1} of ${aspects.length}. ${second} of 8 seconds`);
    }
    function syncClock() {
      cancelAnimationFrame(clockFrame);
      const running = canPlay();
      playback.dataset.running = String(running);
      playbackToggle.setAttribute('aria-pressed', String(playbackEnabled));
      playbackToggle.setAttribute('aria-label', `${playbackEnabled ? 'Pause' : 'Play'} automatic bio changes`);
      if (running) { lastTick = performance.now(); clockFrame = requestAnimationFrame(tick); }
      else lastTick = 0;
      renderProgress();
    }
    function resetClock() {
      elapsed = 0;
      lastTick = 0;
      lastAnnouncedSecond = -1;
      syncClock();
    }
    function tick(now) {
      if (!canPlay()) { syncClock(); return; }
      elapsed += now - lastTick;
      lastTick = now;
      if (elapsed >= holdDuration) { showAspect(active + 1, false, true); return; }
      renderProgress();
      clockFrame = requestAnimationFrame(tick);
    }
    playbackToggle.addEventListener('click', () => {
      playbackEnabled = !playbackEnabled;
      // An explicit Play takes precedence over temporary reading/focus pauses.
      if (playbackEnabled) { keyboardFocus = false; hoveredAreas.clear(); }
      syncClock();
    });
    introduction.querySelectorAll('.profile-copy, .bio-photo-frame').forEach(area => {
      area.addEventListener('pointerenter', event => {
        if (event.pointerType !== 'mouse') return;
        hoveredAreas.add(area); syncClock();
      });
      area.addEventListener('pointerleave', event => {
        if (event.pointerType !== 'mouse') return;
        hoveredAreas.delete(area); syncClock();
      });
    });
    introduction.addEventListener('focusin', event => {
      if (event.target.matches(':focus-visible')) { keyboardFocus = true; syncClock(); }
    });
    introduction.addEventListener('focusout', event => {
      if (!introduction.contains(event.relatedTarget)) { keyboardFocus = false; syncClock(); }
    });
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        inView = entries[0].isIntersecting && entries[0].intersectionRatio >= .35;
        syncClock();
      }, { threshold: [0, .35] });
      observer.observe(introduction);
    } else { inView = true; }
    document.addEventListener('visibilitychange', syncClock);
    window.addEventListener('pagehide', () => { cancelAnimationFrame(clockFrame); lastTick = 0; });
    window.addEventListener('pageshow', syncClock);
    syncClock();
    reduced.addEventListener('change', () => {
      if (!reduced.matches) return;
      transitions.forEach(animation => animation.cancel());
      transitions.clear();
      playbackEnabled = false;
      syncClock();
    });
  }
  const explorer = document.querySelector('.skills-explorer');
  if (!explorer) return;
  const tabs = [...explorer.querySelectorAll('[role="tab"]')];
  const panels = [...explorer.querySelectorAll('.skills-panel')];
  let panelAnimation;
  const picker = explorer.querySelector('.skills-picker');
  const selectControl = explorer.querySelector('select');
  picker.hidden = false;
  explorer.dataset.enhanced = '';
  explorer.dataset.theme = 'product';
  explorer.querySelector('[role="tablist"]').hidden = false;
  panels.forEach((panel, index) => {
    panel.hidden = index !== 0;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tabs[index].id);
  });
  function select(index, focus = false) {
    const changed = tabs[index].getAttribute('aria-selected') !== 'true';
    explorer.dataset.theme = tabs[index].id.replace('skill-tab-', '');
    panelAnimation?.cancel();
    selectControl.value = tabs[index].id.replace('skill-tab-', '');
    tabs.forEach((tab, i) => { tab.setAttribute('aria-selected', String(i === index)); tab.tabIndex = i === index ? 0 : -1; panels[i].hidden = i !== index; });
    if (focus) tabs[index].focus();
    if (changed && !reduced.matches && typeof panels[index].animate === 'function') {
      panelAnimation = panels[index].animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.25,.46,.45,.94)' });
    }
  }
  selectControl.addEventListener('change', () => select(tabs.findIndex(tab => tab.id === 'skill-tab-' + selectControl.value)));
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next !== undefined) { event.preventDefault(); select(next, true); }
    });
  });
  reduced.addEventListener('change', () => { if (reduced.matches) { panelAnimation?.cancel(); } });
})();
