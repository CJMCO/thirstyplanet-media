/* The podcast page. podcasts.json is a list of episodes, newest first:
   { title, url, thumb, summary, date, audio }. Only title and url are needed;
   with `audio` (an mp3 address) the episode plays on the page. */
(async () => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let pods = [];
  try { pods = await (await fetch('podcasts.json', { cache: 'no-cache' })).json(); } catch (e) { return; }
  if (!Array.isArray(pods) || !pods.length) return;
  document.getElementById('pods').innerHTML = pods.map(e => `
    <article class="pod">
      ${e.thumb ? `<img src="${esc(e.thumb)}" alt="" loading="lazy">` : '<span></span>'}
      <div>
        <h3><a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(e.title)}</a></h3>
        ${e.date ? `<p class="st-meta">${new Date(e.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>` : ''}
        ${e.summary ? `<p>${esc(e.summary)}</p>` : ''}
        ${e.audio ? `<audio controls preload="none" src="${esc(e.audio)}"></audio>` : ''}
      </div>
    </article>`).join('');
})();
