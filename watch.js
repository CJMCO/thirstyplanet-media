/* The watch page. videos.json (written by build/fetch-youtube.mjs) lists the
   channel's uploads as { id, title, published, url, thumb }. With no ?v= the
   newest plays; while the list is empty the page keeps its season preview. */
(async () => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const toggle = $('epsToggle');
  if (toggle) toggle.addEventListener('click', () => $('eps').classList.add('open'));

  let videos = [];
  try { videos = await (await fetch('videos.json', { cache: 'no-cache' })).json(); } catch (e) { return; }
  if (!Array.isArray(videos) || !videos.length) return;

  const want = new URLSearchParams(location.search).get('v');
  const v = videos.find(x => x.id === want) || videos[0];
  const date = v.published ? new Date(v.published).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  document.title = `${v.title} · Thirsty Planet`;

  $('player').innerHTML = `
    <div class="player">
      <iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.id)}?rel=0" title="${esc(v.title)}" loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
    </div>`;
  $('playerSide').innerHTML = `
    <div class="eps open">
      <h3>${esc(date)}</h3>
      <p class="screen-title" style="margin:1rem 0 1.2rem">${esc(v.title)}</p>
      <p><a class="more" href="${esc(v.url)}" target="_blank" rel="noopener">Watch on YouTube</a></p>
      <p><a class="more" href="https://www.youtube.com/@thirsty.planet" target="_blank" rel="noopener">Subscribe</a></p>
    </div>`;

  const rest = videos.filter(x => x.id !== v.id);
  if (rest.length) {
    const grid = $('vidGrid');
    grid.hidden = false;
    grid.innerHTML = rest.map(x => `
      <a class="vid" href="/watch.html?v=${encodeURIComponent(x.id)}">
        <img src="${esc(x.thumb)}" alt="" loading="lazy">
        <span>${esc(x.title)}</span>
      </a>`).join('');
  }
})();
