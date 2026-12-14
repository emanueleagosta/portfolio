(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const introduction = document.querySelector('.interactive-bio');
  if (introduction) {
    // Role labels and their copy change together, only when requested.
    const aspects = [
      {
        role: 'product designer', article: 'a', theme: 'designer',
      },
      {
        role: 'Apple Certified Trainer', article: 'an', theme: 'trainer',
      },
      {
        role: 'speaker', article: 'a', theme: 'speaker',
      },
      {
        role: 'nerd', article: 'a', theme: 'gamer',
      }
    ];
    const switcher = introduction.querySelector('.bio-switch');
    const roleStack = introduction.querySelector('.bio-role-stack');
    const switchIcon = switcher.querySelector('svg');
    const roleLine = introduction.querySelector('.bio-role-line');
    const prefix = introduction.querySelector('.bio-role-prefix');
    const prefixText = prefix.querySelector('.bio-prefix-text');
    const description = introduction.querySelector('.bio-description');
    const article = introduction.querySelector('.bio-article');
    let active = 0;
    const transitions = new Map();
    let iconRotation = 0;
    const phone = introduction.querySelector('.bio-phone-device');
    const phoneCards = [...introduction.querySelectorAll('.bio-phone-card')];
    const appWindow = introduction.querySelector('.bio-app-window');
    const appPanels = [...introduction.querySelectorAll('.bio-app-panel')];
    const appCursor = introduction.querySelector('.bio-app-cursor');
    const appToggle = introduction.querySelector('.bio-app-toggle');
    const appFocus = introduction.querySelector('.bio-app-focus');
    const microphone = introduction.querySelector('.bio-mic-device');
    const microphoneWaves = [...introduction.querySelectorAll('.bio-mic-wave')];
    const microphoneLight = introduction.querySelector('.bio-mic-light');
    const gamepad = introduction.querySelector('.bio-gamepad-device');
    const gamepadButtons = [...introduction.querySelectorAll('.bio-gamepad-button')];
    const gamepadSticks = [...introduction.querySelectorAll('.bio-gamepad-stick')];
    const illustrations = [...introduction.querySelectorAll('[data-bio-illustration]')];
    const illustrationAnimations = new Set();
    function stopIllustration() {
      illustrationAnimations.forEach(animation => animation.cancel());
      illustrationAnimations.clear();
    }
    function animatePart(element, frames, options) {
      if (!element || typeof element.animate !== 'function') return;
      const animation = element.animate(frames, options);
      illustrationAnimations.add(animation);
      animation.onfinish = () => {
        illustrationAnimations.delete(animation);
        animation.cancel();
      };
    }
    function animatePhone() {
      // One quiet demonstration, rather than a permanently moving ornament.
      animatePart(phone, [
        { transform: 'translateY(0) rotate(0deg)' },
        { transform: 'translateY(-2px) rotate(-3deg)', offset: .35 },
        { transform: 'translateY(0) rotate(0deg)' }
      ], { duration: 1800, easing: 'cubic-bezier(.45, 0, .25, 1)' });
      phoneCards.forEach((card, index) => animatePart(card, [
        { opacity: 1, transform: 'translateY(0)' },
        { opacity: .25, transform: 'translateY(5px)', offset: .2 },
        { opacity: 1, transform: 'translateY(0)', offset: .7 },
        { opacity: 1, transform: 'translateY(0)' }
      ], { duration: 1200, delay: 160 + index * 140, easing: 'cubic-bezier(.22, 1, .36, 1)' }));
    }
    function animateTrainer() {
      animatePart(appWindow, [
        { transform: 'translateY(0) rotate(0deg)' },
        { transform: 'translateY(-2px) rotate(-1.5deg)', offset: .4 },
        { transform: 'translateY(0) rotate(0deg)' }
      ], { duration: 2100, easing: 'cubic-bezier(.45, 0, .25, 1)' });
      appPanels.forEach((panel, index) => animatePart(panel, [
        { opacity: .2, transform: 'translateY(4px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], { duration: 650, delay: 120 + index * 130, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards' }));
      animatePart(appCursor, [
        { transform: 'translate(6px, 9px)' },
        { transform: 'translate(-1px, -5px)', offset: .4 },
        { transform: 'translate(-1px, -5px)', offset: .6 },
        { transform: 'translate(0, 0)' }
      ], { duration: 1500, delay: 350, easing: 'cubic-bezier(.45, 0, .25, 1)', fill: 'backwards' });
      animatePart(appToggle, [
        { transform: 'translateX(-5px)' },
        { transform: 'translateX(0)' }
      ], { duration: 280, delay: 1000, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards' });
      animatePart(appFocus, [
        { opacity: 0, transform: 'scale(.65)' },
        { opacity: .6, transform: 'scale(.8)', offset: .2 },
        { opacity: 0, transform: 'scale(1.15)' }
      ], { duration: 650, delay: 950, easing: 'cubic-bezier(.22, 1, .36, 1)' });
    }
    function animateSpeaker() {
      animatePart(microphone, [
        { transform: 'translateY(0) rotate(0deg)' },
        { transform: 'translateY(-1px) rotate(-1.5deg)', offset: .4 },
        { transform: 'translateY(0) rotate(0deg)' }
      ], { duration: 2000, easing: 'cubic-bezier(.45, 0, .25, 1)' });
      microphoneWaves.forEach((wave, index) => animatePart(wave, [
        { opacity: .16, transform: 'scale(1)' },
        { opacity: .6, transform: 'scale(1.025)', offset: .2 },
        { opacity: .16, transform: 'scale(1.05)', offset: .45 },
        { opacity: .5, transform: 'scale(1.025)', offset: .7 },
        { opacity: .16, transform: 'scale(1)' }
      ], { duration: 1650, delay: 120 + index * 160, easing: 'ease-in-out' }));
      animatePart(microphoneLight, [
        { opacity: .7 }, { opacity: 1 }, { opacity: .45 },
        { opacity: 1 }, { opacity: .7 }
      ], { duration: 1800, delay: 120, easing: 'ease-in-out' });
    }
    function animateGamer() {
      animatePart(gamepad, [
        { transform: 'translateY(0) rotate(0deg)' },
        { transform: 'translateY(-1.5px) rotate(-2deg)', offset: .35 },
        { transform: 'translateY(0) rotate(0deg)' }
      ], { duration: 2100, easing: 'cubic-bezier(.45, 0, .25, 1)' });
      gamepadButtons.forEach((button, index) => animatePart(button, [
        { transform: 'translateY(0) scale(1)' },
        { transform: 'translateY(1.6px) scale(.94)', offset: .3 },
        { transform: 'translateY(1.6px) scale(.94)', offset: .55 },
        { transform: 'translateY(0) scale(1)' }
      ], { duration: 520, delay: 400 + index * 480, easing: 'cubic-bezier(.45, 0, .25, 1)' }));
      gamepadSticks.forEach((stick, index) => animatePart(stick, [
        { transform: 'translate(0, 0)' },
        { transform: `translate(${index ? -1.5 : 2}px, -1.5px)`, offset: .3 },
        { transform: `translate(${index ? 1 : -1}px, .5px)`, offset: .65 },
        { transform: 'translate(0, 0)' }
      ], { duration: 1350, delay: 180 + index * 220, easing: 'cubic-bezier(.45, 0, .25, 1)' }));
    }
    function animateIllustration() {
      stopIllustration();
      if (reduced.matches || document.hidden) return;
      if (aspects[active].theme === 'designer') animatePhone();
      if (aspects[active].theme === 'trainer') animateTrainer();
      if (aspects[active].theme === 'speaker') animateSpeaker();
      if (aspects[active].theme === 'gamer') animateGamer();
    }
    function showIllustration(instant) {
      const theme = aspects[active].theme;
      illustrations.forEach(illustration => blend(illustration,
        illustration.dataset.bioIllustration === theme,
        { duration: 380, distance: 4, blur: 1.5, instant }
      ));
    }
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
    let instantFrame;
    const labels = aspects.map((aspect, index) => {
      const label = index === 0 ? roleStack.querySelector('.bio-role') : document.createElement('span');
      label.className = 'bio-role';
      label.textContent = aspect.role;
      label.dataset.active = String(index === 0);
      if (index > 0) roleStack.append(label);
      return label;
    });
    // Measure one unwrapped label outside the layout. Hidden roles must never
    // determine the control's width or add another line to its height.
    const ruler = document.createElement('span');
    ruler.className = 'bio-role-measure';
    ruler.setAttribute('aria-hidden', 'true');
    switcher.append(ruler);
    let sizeFrame;
    function fitRole(instant = false) {
      ruler.textContent = aspects[active].role;
      const style = getComputedStyle(switcher);
      const number = value => Number.parseFloat(value) || 0;
      const chrome = number(style.paddingLeft) + number(style.paddingRight)
        + number(style.borderLeftWidth) + number(style.borderRightWidth)
        + number(style.columnGap) + number(getComputedStyle(switchIcon).width);
      const prefixWidth = Math.ceil(prefixText.getBoundingClientRect().width);
      const available = Math.max(0, roleLine.clientWidth - prefixWidth
        - number(getComputedStyle(roleLine).columnGap));
      const desired = Math.ceil(number(getComputedStyle(ruler).width)) + chrome + 1;
      const width = Math.min(desired, available);
      switcher.dataset.constrained = String(desired > available);
      cancelAnimationFrame(sizeFrame);
      if (instant) roleLine.dataset.sizeInstant = 'true';
      else delete roleLine.dataset.sizeInstant;
      // Both widths retarget together, keeping the pill beside the prefix.
      prefix.style.width = `${prefixWidth}px`;
      switcher.style.width = `${width}px`;
      if (instant) {
        roleLine.getBoundingClientRect();
        sizeFrame = requestAnimationFrame(() => { delete roleLine.dataset.sizeInstant; });
      }
    }
    function appendStoryText(paragraph, text, animateWord) {
      // Expose each text run once while its visual words animate independently.
      const accessibleCopy = document.createElement('span');
      accessibleCopy.className = 'bio-accessible-copy';
      accessibleCopy.textContent = text;
      const visualCopy = document.createElement('span');
      visualCopy.setAttribute('aria-hidden', 'true');
      text.split(/(\s+)/).forEach(part => {
        if (/^\s+$/.test(part)) { visualCopy.append(document.createTextNode(part)); return; }
        if (!part) return;
        const word = document.createElement('span');
        word.textContent = part;
        visualCopy.append(animateWord(word));
      });
      paragraph.append(accessibleCopy, visualCopy);
    }

    const storyWords = [];
    const stories = aspects.map((aspect, index) => {
      const story = description.querySelector(`[data-bio-story="${aspect.theme}"]`);
      const words = [];
      const animateWord = word => {
        word.classList.add('bio-word');
        word.dataset.active = String(index === 0);
        words.push(word);
        return word;
      };
      for (const paragraph of story.children) {
        const source = [...paragraph.childNodes];
        paragraph.replaceChildren();
        for (const part of source) {
          // Keep real links in the reading and tab order of the active story.
          if (part.nodeType === Node.ELEMENT_NODE) paragraph.append(animateWord(part));
          else appendStoryText(paragraph, part.textContent, animateWord);
        }
      }
      storyWords.push(words);
      story.inert = index !== 0;
      story.setAttribute('aria-hidden', String(index !== 0));
      story.dataset.active = String(index === 0);
      story.hidden = false;
      return story;
    });
    function revealStory(index, visible, instant) {
      const story = stories[index];
      const words = storyWords[index];
      const wasActive = story.dataset.active === 'true';
      story.dataset.active = String(visible);
      story.inert = !visible;
      story.setAttribute('aria-hidden', String(!visible));
      if (!visible && !wasActive && !words.some(word => transitions.has(word))) return;
      const stagger = visible ? Math.min(20, 420 / Math.max(1, words.length - 1)) : 5;
      words.forEach((word, i) => blend(word, visible, {
        duration: visible ? 320 : 180, distance: visible ? 3 : 2, blur: visible ? 5 : 3,
        delay: instant ? 0 : (visible ? 150 : 0) + i * stagger, instant
      }));
    }
    introduction.querySelector('.bio-role-fallback').hidden = true;
    switcher.hidden = false;
    fitRole(true);
    if ('ResizeObserver' in window) new ResizeObserver(() => fitRole(true)).observe(roleLine);
    else window.addEventListener('resize', () => fitRole(true));
    document.fonts?.ready.then(() => fitRole(true));
    animateIllustration();
    // Hover repeats the demonstration; touch gets it on selecting the role.
    introduction.querySelector('.bio-heading').addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' && illustrationAnimations.size === 0) animateIllustration();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopIllustration();
    });

    function showAspect(index, { keyboard = false, automatic = false } = {}) {
      const next = (index + aspects.length) % aspects.length;
      if (next === active) return;
      if (stories[active].contains(document.activeElement)) switcher.focus({ preventScroll: true });
      active = next;
      const aspect = aspects[active];
      article.textContent = aspect.article;
      introduction.dataset.bioTheme = aspect.theme;
      description.setAttribute('aria-live', automatic ? 'off' : 'polite');
      const instant = reduced.matches || keyboard;
      cancelAnimationFrame(instantFrame);
      introduction.dataset.bioInstant = String(instant);
      fitRole(instant);
      iconRotation += 180;
      switchIcon.style.transform = `rotate(${iconRotation}deg)`;
      switcher.setAttribute('aria-label', `Show another side of Emanuele. Currently ${aspect.article} ${aspect.role}`);
      labels.forEach((label, i) => blend(label, i === active, { duration: 420, distance: 9, blur: 3, instant }));
      stories.forEach((story, i) => revealStory(i, i === active, instant));
      stopIllustration();
      showIllustration(instant);
      if (!instant) animateIllustration();
      if (instant) {
        switcher.getBoundingClientRect();
        instantFrame = requestAnimationFrame(() => { delete introduction.dataset.bioInstant; });
      }
    }
    switcher.addEventListener('click', event => showAspect(active + 1, { keyboard: event.detail === 0 }));

    function previewNextRole() {
      if (reduced.matches || !('IntersectionObserver' in window) || introduction.matches(':focus-within')) return;

      const listeners = new AbortController();
      const options = { signal: listeners.signal };
      const headerHeight = document.querySelector('.portfolio-header').getBoundingClientRect().height;
      const interval = 8000;
      let remaining = interval;
      let startedAt;
      let timer;
      let inView = false;

      function pause() {
        if (timer === undefined) return;
        clearTimeout(timer);
        timer = undefined;
        remaining = Math.max(0, remaining - (performance.now() - startedAt));
      }

      function stop() {
        pause();
        observer.disconnect();
        listeners.abort();
      }

      function updateTimer() {
        if (listeners.signal.aborted) return;
        if (!inView || document.hidden) {
          pause();
          return;
        }
        if (timer !== undefined) return;
        startedAt = performance.now();
        timer = setTimeout(() => {
          if (document.hidden) {
            pause();
            return;
          }
          if (reduced.matches) {
            stop();
            return;
          }
          timer = undefined;
          remaining = interval;
          showAspect(active + 1, { automatic: true });
          updateTimer();
        }, remaining);
      }

      const observer = new IntersectionObserver(([entry]) => {
        inView = entry.intersectionRatio === 1;
        updateTimer();
      }, { threshold: 1, rootMargin: `-${headerHeight}px 0px 0px` });
      observer.observe(switcher);
      document.addEventListener('visibilitychange', updateTimer, options);
      reduced.addEventListener('change', event => {
        if (event.matches) stop();
      }, options);
      for (const event of ['pointerenter', 'pointerdown', 'focusin', 'click']) {
        introduction.addEventListener(event, stop, options);
      }
    }

    previewNextRole();
    description.addEventListener('focusin', event => {
      const word = event.target.closest('.bio-word');
      transitions.get(word)?.cancel();
      transitions.delete(word);
    });
    reduced.addEventListener('change', () => {
      if (!reduced.matches) return;
      transitions.forEach(animation => animation.cancel());
      transitions.clear();
      stopIllustration();
    });
  }
})();
