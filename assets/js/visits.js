(() => {
  const { hostname } = location;
  const code = window.portfolio.goatCounter;
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(hostname);
  const stamp = document.querySelector('footer .stamp');
  if (!stamp) return;

  function display(count, preview) {
    const info = document.createElement('div');
    info.className = 'site-info';
    const badge = document.createElement('span');
    badge.className = 'visits';
    badge.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3.2"/></svg>';
    const unit = String(count) === '1' ? 'visit' : 'visits';
    badge.append(count + (preview ? ' local ' : ' ') + unit);
    badge.title = preview
      ? 'This browser only. A new visit starts after 30 minutes between page loads.'
      : 'Site visits recorded by GoatCounter since activation';
    stamp.before(info);
    info.append(stamp, badge);
  }

  // Preview locally without sending page views to the public analytics account.
  if (local) {
    const key = 'portfolio:preview-visits';
    const now = Date.now();
    let count = 1;
    try {
      const previous = JSON.parse(localStorage.getItem(key) || 'null');
      if (Number.isSafeInteger(previous?.count) && previous.count > 0) {
        count = previous.count + Number(now - previous.last >= 30 * 60 * 1000);
      }
      localStorage.setItem(key, JSON.stringify({ count, last: now }));
    } catch { /* In restricted browsers, show the current visit only. */ }
    display(count.toLocaleString('en-CA'), true);
    return;
  }

  if (hostname !== 'anzumbivor.github.io' || !/^[a-z0-9-]+$/.test(code)) return;
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  const host = 'https://' + code + '.goatcounter.com';
  const script = document.createElement('script');
  script.dataset.goatcounter = host + '/count';
  script.src = 'https://gc.zgo.at/count.js';
  script.async = true;
  document.head.append(script);
  fetch(host + '/counter/TOTAL.json').then(response => {
    if (response.ok) return response.json();
  }).then(data => {
    if (data?.count != null) display(data.count, false);
  }).catch(() => {});
  document.addEventListener('click', event => {
    const paper = event.target.closest('.publication a')?.closest('.publication');
    if (!paper || typeof window.goatcounter?.count !== 'function') return;
    const path = 'paper-' + paper.id;
    window.goatcounter.count({ path, title: path, event: true });
  });
})();
