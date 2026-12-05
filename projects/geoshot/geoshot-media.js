(() => {
  const previews = [...document.querySelectorAll('[data-video-preview]')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  let active;
  const states = previews.map(figure => {
    const video = figure.querySelector('video');
    const button = figure.querySelector('button');
    const progress = figure.querySelector('[role="progressbar"]');
    let generation = 0;
    let frame;
    let lastSpokenTime;
    const timeLabel = seconds => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
    function updateProgress() {
      const duration = Number.isFinite(video.duration) ? video.duration : 0;
      const fraction = duration ? Math.min(video.currentTime / duration, 1) : 0;
      progress.style.setProperty('--video-progress', fraction);
      // Keep screen-reader values useful without rewriting them every frame.
      const spokenTime = `${Math.floor(video.currentTime)}/${Math.floor(duration)}`;
      if (spokenTime !== lastSpokenTime) {
        lastSpokenTime = spokenTime;
        progress.setAttribute('aria-valuenow', String(Math.round(fraction * 100)));
        const label = duration ? `${timeLabel(video.currentTime)} of ${timeLabel(duration)}` : 'Not started';
        progress.setAttribute('aria-valuetext', label);
        progress.title = label;
      }
    }
    function tick() {
      updateProgress();
      if (!video.paused) frame = requestAnimationFrame(tick);
    }
    function update(playing) {
      button.setAttribute('aria-pressed', String(playing));
      button.setAttribute('aria-label', `${playing ? 'Pause' : 'Play'} ${button.dataset.title} preview`);
    }
    function stop(reset = true) {
      generation++;
      cancelAnimationFrame(frame);
      video.pause();
      if (reset && video.readyState) video.currentTime = 0;
      updateProgress();
      update(false);
      if (active === state) active = undefined;
    }
    async function play() {
      if (active && active !== state) active.stop();
      active = state;
      const attempt = ++generation;
      video.muted = true;
      update(true);
      try {
        await video.play();
        if (attempt !== generation) {
          if (active !== state) video.pause();
          return;
        }
        cancelAnimationFrame(frame);
        tick();
      } catch {
        if (attempt === generation) stop();
      }
    }
    const state = { figure, video, play, stop };
    button.addEventListener('click', () => active === state ? stop(false) : play());
    figure.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' && hover.matches && !reducedMotion.matches) play();
    });
    figure.addEventListener('pointerleave', event => {
      if (event.pointerType === 'mouse' && hover.matches) stop();
    });
    figure.addEventListener('focusout', event => {
      if (!figure.contains(event.relatedTarget)) stop();
    });
    video.addEventListener('error', () => stop());
    video.addEventListener('loadedmetadata', updateProgress);
    video.addEventListener('timeupdate', updateProgress);
    video.addEventListener('seeked', updateProgress);
    return state;
  });
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (!entry.isIntersecting) {
      states.find(state => state.figure === entry.target)?.stop();
    }
  });
  states.forEach(state => observer.observe(state.figure));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) active?.stop();
  });
  window.addEventListener('pagehide', () => active?.stop());
  reducedMotion.addEventListener('change', () => active?.stop());
})();
