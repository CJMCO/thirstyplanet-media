/* What every page needs: the menu on a phone, the header that turns solid
   once the page scrolls, the copy link buttons, the reading progress line on
   a story, and background videos that load only when they come into view. */
(() => {
  const top = document.getElementById('siteTop');
  const btn = document.getElementById('menuBtn');
  const nav = document.getElementById('siteNav');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = !!(navigator.connection && navigator.connection.saveData);

  // Menu (phones and narrow windows).
  if (btn && nav) {
    const set = open => {
      document.body.classList.toggle('menu-open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.querySelector('.menu-label').textContent = open ? 'Close' : 'Menu';
    };
    btn.addEventListener('click', () => set(!document.body.classList.contains('menu-open')));
    nav.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { set(false); btn.focus(); } });
    matchMedia('(min-width: 861px)').addEventListener('change', e => { if (e.matches) set(false); });
  }

  // Header over a full bleed opening: clear at the top, solid after a scroll.
  if (top && top.classList.contains('top--over')) {
    const onScroll = () => top.classList.toggle('is-solid', window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // Copy link.
  document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(b.dataset.copy).then(() => {
      b.classList.add('done'); b.title = 'Copied'; b.setAttribute('aria-label', 'Link copied');
      setTimeout(() => { b.classList.remove('done'); b.title = 'Copy link'; b.setAttribute('aria-label', 'Copy link'); }, 1600);
    });
  }));

  // Reading progress on a story.
  const bar = document.getElementById('progress');
  const body = document.querySelector('.art-body');
  if (bar && body) {
    let ticking = false;
    const draw = () => {
      ticking = false;
      const r = body.getBoundingClientRect();
      const total = r.height - window.innerHeight * 0.6;
      const done = Math.min(1, Math.max(0, (-r.top + window.innerHeight * 0.4) / (total || 1)));
      bar.style.transform = `scaleX(${done})`;
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(draw); } }, { passive: true });
    draw();
  }

  // Background videos: the poster shows until the video is near the screen,
  // and stays if the reader asked for less motion or less data.
  const lazy = [...document.querySelectorAll('video.lazy-video[data-src]')];
  if (lazy.length && !reduce && !saveData && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      const v = en.target;
      if (en.isIntersecting) {
        if (!v.src) v.src = v.dataset.src;
        v.play().catch(() => {});
      } else if (v.src) v.pause();
    }), { rootMargin: '200px' });
    lazy.forEach(v => io.observe(v));
  }
  window.TP = { reduce, saveData };
})();
