(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const gallery = document.querySelector('.about-gallery');
  if (gallery) {
    const photoData = [
      { src: 'assets/about/emanuele-coastal-portrait.webp', alt: 'Emanuele Agosta in a coastal town', title: 'Coastal portrait' },
      { src: 'assets/about/emanuele-speaking-on-stage.webp', alt: 'Emanuele speaking beside a slide showing an early iPhone', title: 'Speaking on stage' },
      { src: 'assets/about/emanuele-vision-pro-demo.webp', alt: 'Emanuele wearing an Apple Vision Pro and making a pinch gesture', title: 'Trying Vision Pro' },
      { src: 'assets/about/emanuele-tesla-cabin.webp', alt: 'Emanuele in the driver’s seat of a Tesla', title: 'Inside a Tesla' }
    ];
    const frame = gallery.querySelector('.about-photo-frame');
    const nextButton = gallery.querySelector('.about-photo-next');
    const status = gallery.querySelector('.about-photo-status');
    const playback = gallery.querySelector('.about-photo-playback');
    const playButton = playback.querySelector('.geoshot-video-toggle');
    const indicatorGroup = playback.querySelector('.about-photo-indicators');
    const slideDuration = 6500;
    let playing = !reduced.matches;
    let inView = !('IntersectionObserver' in window);
    let elapsed = 0;
    let previousTick;
    let playbackFrame;
    let activePhoto = 0;
    let swipeStart;
    let suppressClickUntil = 0;
    let instantFrame;
    const photos = photoData.map((data, i) => {
      const image = i === 0 ? frame.querySelector('img') : document.createElement('img');
      image.className = 'about-photo';
      image.src = data.src;
      image.alt = data.alt;
      image.draggable = false;
      image.dataset.active = String(i === 0);
      image.setAttribute('aria-hidden', String(i !== 0));
      if (i > 0) {
        image.width = 1280;
        image.height = 720;
        image.decoding = 'async';
        frame.insertBefore(image, nextButton);
      }
      return image;
    });
    const indicators = photoData.map((photo, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'about-photo-indicator';
      button.setAttribute('aria-label', `Photo ${index + 1} of ${photos.length}: ${photo.title}`);
      button.setAttribute('aria-controls', frame.id);
      if (index === activePhoto) button.setAttribute('aria-current', 'true');
      const mark = document.createElement('span');
      mark.className = 'about-photo-indicator-mark';
      mark.setAttribute('aria-hidden', 'true');
      const fill = document.createElement('span');
      fill.className = 'about-photo-indicator-fill';
      mark.append(fill);
      button.append(mark);
      button.addEventListener('click', event => showPhoto(index, event.detail === 0));
      indicatorGroup.append(button);
      return button;
    });
    [nextButton, playback, gallery.querySelector('.about-photo-cue')].forEach(element => { element.hidden = false; });
    gallery.setAttribute('aria-roledescription', 'carousel');
    function showPhoto(index, keyboard = false, automatic = false) {
      const next = (index + photos.length) % photos.length;
      if (next === activePhoto) return;
      indicators[activePhoto].removeAttribute('aria-current');
      activePhoto = next;
      elapsed = 0;
      previousTick = undefined;
      updateProgress();
      indicators[next].setAttribute('aria-current', 'true');
      cancelAnimationFrame(instantFrame);
      frame.dataset.instant = String(keyboard || reduced.matches);
      photos.forEach((photo, i) => {
        photo.dataset.active = String(i === next);
        photo.setAttribute('aria-hidden', String(i !== next));
      });
      nextButton.setAttribute('aria-label', `Next photo. Currently ${photoData[next].title}, ${next + 1} of ${photos.length}`);
      status.textContent = automatic ? '' : `${photoData[next].title}, ${next + 1} of ${photos.length}`;
      if (keyboard || reduced.matches) {
        frame.getBoundingClientRect();
        instantFrame = requestAnimationFrame(() => { delete frame.dataset.instant; });
      }
    }
    function updateProgress() {
      indicators[activePhoto].style.setProperty('--photo-progress', Math.min(elapsed / slideDuration, 1));
    }
    function tick(now) {
      elapsed += previousTick === undefined ? 0 : now - previousTick;
      previousTick = now;
      if (elapsed >= slideDuration) showPhoto(activePhoto + 1, false, true);
      else updateProgress();
      playbackFrame = requestAnimationFrame(tick);
    }
    function syncPlayback() {
      cancelAnimationFrame(playbackFrame);
      previousTick = undefined;
      playButton.dataset.playing = String(playing);
      playButton.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow');
      if (playing && inView && !document.hidden) playbackFrame = requestAnimationFrame(tick);
    }
    playButton.addEventListener('click', () => {
      playing = !playing;
      syncPlayback();
    });
    gallery.addEventListener('focusin', event => {
      if (event.target === playButton || !event.target.matches(':focus-visible') || !playing) return;
      playing = false;
      syncPlayback();
    });
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        syncPlayback();
      });
      observer.observe(frame);
    }
    document.addEventListener('visibilitychange', syncPlayback);
    reduced.addEventListener('change', () => {
      if (!reduced.matches) return;
      playing = false;
      syncPlayback();
    });
    syncPlayback();
    nextButton.addEventListener('click', event => {
      if (event.detail > 0 && performance.now() < suppressClickUntil) return;
      showPhoto(activePhoto + 1, event.detail === 0);
    });
    gallery.addEventListener('keydown', event => {
      if (!event.target.closest('button')) return;
      let next;
      if (event.key === 'ArrowRight') next = activePhoto + 1;
      if (event.key === 'ArrowLeft') next = activePhoto - 1;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = photos.length - 1;
      if (next !== undefined) {
        event.preventDefault();
        showPhoto(next, true);
        if (indicatorGroup.contains(event.target)) indicators[activePhoto].focus();
      }
    });
    frame.addEventListener('pointerdown', event => {
      if (event.pointerType === 'mouse' || !event.isPrimary) return;
      suppressClickUntil = 0;
      swipeStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
      nextButton.setPointerCapture(event.pointerId);
    });
    frame.addEventListener('pointerup', event => {
      if (!swipeStart || event.pointerId !== swipeStart.id) return;
      const dx = event.clientX - swipeStart.x;
      const dy = event.clientY - swipeStart.y;
      swipeStart = undefined;
      if (Math.abs(dx) < 35 || Math.abs(dx) < Math.abs(dy) * 1.25) return;
      suppressClickUntil = performance.now() + 400;
      showPhoto(activePhoto + (dx < 0 ? 1 : -1));
    });
    frame.addEventListener('pointercancel', () => { swipeStart = undefined; suppressClickUntil = 0; });
  }
})();
