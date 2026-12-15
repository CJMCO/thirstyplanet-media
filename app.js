/* The home page.
   The film in the opening, the water cube, and the parts that stay fresh
   without a rebuild: latest stories and counts (articles.json), the news
   briefing (news-latest.json) and the videos (videos.json). */
(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const load = url => fetch(url, { cache: 'no-cache' }).then(r => (r.ok ? r.json() : null)).catch(() => null);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = !!(navigator.connection && navigator.connection.saveData);
  const ARROW = '<svg class="arr" viewBox="0 0 24 12" aria-hidden="true"><path d="M0 6h22M17 1l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';

  /* ---------- 01 the film ---------- */
  // Two stacked videos. The next scene loads into the hidden one, fades in on
  // top, and the old one is cleared, so only one clip downloads at a time.
  (function film() {
    const hero = $('film'), ctrl = $('heroCtrl'), line = $('heroLine');
    if (!hero || reduce || saveData) return;
    const scenes = JSON.parse($('filmData').textContent);
    const ticks = [...$('heroTicks').querySelectorAll('button')];
    const pauseBtn = $('heroPause');
    const SCENE = 3800, FADE = 1400;
    hero.style.setProperty('--scene-ms', `${SCENE}ms`);
    let cur = null, spare = [$('filmA'), $('filmB')];
    let i = -1, token = 0, timer = null, startedAt = 0, left = SCENE;
    let userPaused = false, offscreen = false, started = false;

    const setTicks = () => ticks.forEach((t, n) => {
      t.classList.remove('on', 'done');
      void t.offsetWidth;                       // restart the tick animation
      if (n < i) t.classList.add('done');
      if (n === i) t.classList.add('on');
      t.setAttribute('aria-current', n === i ? 'true' : 'false');
    });
    const setLine = () => {
      line.classList.add('out');
      setTimeout(() => { line.textContent = scenes[i].line; if (scenes[i].line) line.classList.remove('out'); }, 450);
    };
    let running = false;
    const schedule = ms => { clearTimeout(timer); running = true; left = ms; startedAt = performance.now(); timer = setTimeout(() => show(i + 1), ms); };
    const halted = () => userPaused || offscreen || document.hidden;

    function show(n) {
      const t = ++token;
      const next = (n + scenes.length) % scenes.length;
      const v = spare[0];
      clearTimeout(timer);
      v.src = `/assets/film/${scenes[next].id}.mp4`;
      v.load();
      const go = () => {
        if (t !== token) return;
        i = next;
        const old = cur;
        v.style.zIndex = 2; if (old) old.style.zIndex = 1;
        v.currentTime = 0;
        v.play().catch(() => {});
        v.classList.add('on');
        cur = v; spare = [old || spare[1]];
        if (old) setTimeout(() => {
          if (t !== token) return;              // a newer scene owns this element now
          old.style.transition = 'none'; old.classList.remove('on'); old.pause();
          old.removeAttribute('src'); old.load();
          requestAnimationFrame(() => { old.style.transition = ''; });
        }, FADE + 80);
        setTicks(); setLine();
        if (halted()) { v.pause(); left = SCENE; running = false; } else schedule(SCENE);
      };
      v.onerror = () => { if (t === token) schedule(1200); };
      v.oncanplay = () => { v.oncanplay = null; go(); };
    }

    function sync() {
      hero.classList.toggle('is-paused', halted());
      if (!started) return;
      if (halted()) {
        if (!running) return;
        running = false;
        clearTimeout(timer);
        left = Math.max(400, left - (performance.now() - startedAt));
        if (cur) cur.pause();
      } else if (!running) {
        if (cur) cur.play().catch(() => {});
        schedule(left);
      }
    }

    pauseBtn.addEventListener('click', () => {
      userPaused = !userPaused;
      pauseBtn.setAttribute('aria-pressed', String(userPaused));
      pauseBtn.setAttribute('aria-label', userPaused ? 'Play the film' : 'Pause the film');
      sync();
    });
    ticks.forEach(t => t.addEventListener('click', () => show(+t.dataset.i)));
    document.addEventListener('visibilitychange', sync);
    new IntersectionObserver(([en]) => { offscreen = !en.isIntersecting; sync(); }, { threshold: 0.15 }).observe(hero);

    const begin = () => { ctrl.hidden = false; started = true; show(0); };
    if (document.readyState === 'complete') begin(); else window.addEventListener('load', begin, { once: true });
  })();

  /* ---------- 02 the hidden water ---------- */
  // The water behind each product, drawn as a cube at true scale beside a
  // person 1.75 m tall: a cube of V litres has a side of cbrt(V / 1000) metres.
  (function hiddenWater() {
    const tabs = [...document.querySelectorAll('#hwTabs [role="tab"]')];
    if (!tabs.length) return;
    const items = JSON.parse($('hwData').textContent);
    const imgs = [...$('hwObject').querySelectorAll('img')];
    const cube = $('hwCube'), dim = $('hwDim'), svg = $('hwSvg');
    const M = 52, CX = 170, G = 300, COS = Math.cos(Math.PI / 6);
    const side = litres => Math.cbrt(litres / 1000);
    const fmt = n => Math.round(n).toLocaleString('en-GB');

    function draw(s) {
      const a = s * M, dx = a * COS, dy = a / 2;
      const F = [CX, G], L = [CX - dx, G - dy], R = [CX + dx, G - dy];
      const up = p => [p[0], p[1] - a];
      const FT = up(F), LT = up(L), RT = up(R), BT = [CX, G - 2 * dy - a];
      const pts = (...p) => p.map(q => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ');
      // Crop the drawing to what is in it, so a small cube leaves no empty band above.
      const top = Math.min(G - 2 * a, G - 98) - 14;
      svg.setAttribute('viewBox', `0 ${top.toFixed(1)} 520 ${(322 - top).toFixed(1)}`);
      cube.innerHTML =
        `<polygon class="cube-left" points="${pts(L, F, FT, LT)}"/>` +
        `<polygon class="cube-right" points="${pts(F, R, RT, FT)}"/>` +
        `<polygon class="cube-top" points="${pts(LT, FT, RT, BT)}"/>` +
        `<polygon class="cube-edge" points="${pts(L, F, R, RT, BT, LT)}"/>` +
        `<polyline class="cube-edge" points="${pts(LT, FT, RT)}"/><polyline class="cube-edge" points="${pts(F, FT)}"/>`;
    }

    let current = 0, raf = 0, shown = items[0].litres;
    function select(n, focus) {
      const from = shown, to = items[n].litres, it = items[n];
      current = n;
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === n)); t.tabIndex = k === n ? 0 : -1; });
      if (focus) tabs[n].focus();
      $('hwPanel').setAttribute('aria-labelledby', tabs[n].id);
      imgs.forEach((im, k) => im.classList.toggle('on', k === n));
      $('hwOf').textContent = it.subject;
      $('hwLine').textContent = it.line;
      $('hwSrc').textContent = it.source;
      $('hwLink').href = it.url;
      $('hwCapT').textContent = `A cube ${side(to).toFixed(2)} metres on each side`;
      dim.textContent = `${side(to).toFixed(2)} m`;
      cancelAnimationFrame(raf);
      if (reduce || from === to) { shown = to; $('hwNum').textContent = fmt(to); draw(side(to)); return; }
      const t0 = performance.now(), D = 900;
      const step = now => {
        const p = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - p, 4);
        shown = from + (to - from) * e;
        $('hwNum').textContent = fmt(shown);
        draw(side(from) + (side(to) - side(from)) * e);
        if (p < 1) raf = requestAnimationFrame(step); else shown = to;
      };
      raf = requestAnimationFrame(step);
    }
    tabs.forEach((t, n) => {
      t.addEventListener('click', () => select(n));
      t.addEventListener('keydown', e => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { e.preventDefault(); select((current + d + tabs.length) % tabs.length, true); }
      });
    });
    draw(side(items[0].litres));
    dim.textContent = `${side(items[0].litres).toFixed(2)} m`;
  })();

  /* ---------- 04 watch: the season list, and real videos once there are any ---------- */
  const toggle = $('epsToggle');
  if (toggle) toggle.addEventListener('click', () => { $('eps').classList.add('open'); toggle.hidden = true; });
  load('videos.json').then(videos => {
    if (!Array.isArray(videos) || !videos.length) return;
    const [first, ...rest] = videos;
    const big = v => `https://i.ytimg.com/vi/${encodeURIComponent(v.id)}/maxresdefault.jpg`;
    $('watchScreen').innerHTML = `
      <a class="screen" href="/watch.html?v=${encodeURIComponent(first.id)}">
        <img src="${big(first)}" alt="" loading="lazy" onerror="this.onerror=null;this.src='${esc(first.thumb)}'">
        <div class="screen-body">
          <div><p class="screen-title">${esc(first.title)}</p><p class="screen-sub">Newest film</p></div>
          <span class="play"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 1l9 5-9 5z" fill="currentColor"/></svg></span>
        </div>
      </a>`;
    const eps = $('eps');
    eps.classList.add('open');
    eps.innerHTML = `<h3>More films</h3><ol>${rest.slice(0, 6).map(v =>
      `<li><a href="/watch.html?v=${encodeURIComponent(v.id)}">${esc(v.title)}</a></li>`).join('')}</ol>
      <p><a class="more" href="/watch.html">All films ${ARROW}</a></p>`;
    if (!rest.length) eps.innerHTML = `<h3>Thirsty Planet on YouTube</h3><p><a class="more" href="https://www.youtube.com/@thirsty.planet" target="_blank" rel="noopener">Subscribe on YouTube ${ARROW}</a></p>`;
  });

  /* ---------- 05 latest stories and the counts ---------- */
  const ACCENT = { 'THIRSTY': ['Thirsty', '#8FC3EC'], 'THIRSTY INDUSTRIES': ['Thirsty Industries', '#8FC3EC'], 'PLAIN WATER': ['Plain Water', '#7FD9C8'], 'THIRSTY PLACES': ['Thirsty Places', '#5DAEFF'], 'MYTH': ['Myth', '#E8C98A'], 'FOUNDATIONS': ['Foundations', '#A8D4F0'] };
  const fmtDate = d => new Date(d + 'T08:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const storyImg = (a, sizes) => a.hero
    ? `<picture><source type="image/webp" srcset="${a.hero.webp.map(v => `/${v.src} ${v.w}w`).join(', ')}" sizes="${sizes}"><img src="/${a.hero.src}" alt="" width="${a.hero.w}" height="${a.hero.h}" loading="lazy" decoding="async"></picture>`
    : `<img src="/${a.cover}" alt="" loading="lazy" decoding="async">`;
  const storyMeta = a => { const [label, accent] = ACCENT[a.series] || [a.series, a.accent || '#8FC3EC']; return `<span class="st-meta"><span class="cat"><span class="dot" style="background:${accent}"></span>${esc(label)}</span><span>${fmtDate(a.date)}</span><span>${a.minutes} min read</span></span>`; };
  load('articles.json').then(list => {
    if (!Array.isArray(list) || !list.length) return;
    document.querySelectorAll('[data-count]').forEach(el => {
      const k = el.dataset.count;
      el.textContent = k === '*' ? list.length : list.filter(a => a.series === k).length;
    });
    const box = $('latest');
    if (!box || box.dataset.first === list[0].slug) return;
    const [lead, ...rest] = list.slice(0, 5);
    box.innerHTML = `
      <a class="st-lead" href="/articles/${lead.slug}/">
        <span class="st-img">${storyImg(lead, '(min-width: 860px) 58vw, 100vw')}</span>
        <span class="st-text">${storyMeta(lead)}<span class="st-title">${esc(lead.title)}</span><span class="st-sum">${esc(lead.summary)}</span></span>
      </a>
      <div class="st-row">${rest.map(a => `
        <a class="st-card" href="/articles/${a.slug}/">
          <span class="st-img">${storyImg(a, '(min-width: 860px) 24vw, (min-width: 520px) 48vw, 38vw')}</span>
          ${storyMeta(a)}<span class="st-title">${esc(a.title)}</span>
        </a>`).join('')}
      </div>`;
  });

  /* ---------- 06 the news briefing ---------- */
  load('news-latest.json').then(data => {
    const box = $('newsList');
    const items = (data && data.items) || [];
    if (!box) return;
    if (!items.length) { box.innerHTML = '<p class="deck">The wire is quiet right now. <a href="/news.html">Open the news page</a> for the last two weeks.</p>'; return; }
    if (data.updated) $('briefDate').textContent = new Date(data.updated).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const hhmm = d => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    box.innerHTML = items.slice(0, 6).map(it => {
      const d = new Date(it.published || it.firstSeen);
      return `<a class="news-item" href="${esc(it.url)}" target="_blank" rel="noopener">
        <span class="ni-meta">${it.place ? `<span class="ni-place">${esc(it.place)}</span> · ` : ''}${esc(it.source || '')}${isNaN(d) ? '' : ` · ${hhmm(d)}`}</span>
        <span class="ni-title">${esc(it.title)}</span>
      </a>`;
    }).join('');
  });
})();
