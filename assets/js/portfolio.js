(() => {
  const pages = [
    ["digital-trust.html","Detecting Human and LLM-Generated Text"],
    ["emoblend.html","EmoBlend Fusion and the role of context"],
    ["experience.html","Experience"],
    ["geoscience.html","Computer vision for oil sands drill cores"],
    ["healthcare.html","Trust in Canadian healthcare"],
    ["index.html","Fahim Anzum"],
    ["municipal.html","Calgary traffic incidents"],
    ["projects.html","Applied Projects"],
    ["publications.html","Publications"],
    ["research.html","Trustworthy AI and Computational Social Science"],
    ["responsible.html","Bias, Fairness and Responsible AI"],
    ["ssel.html","SSEL: Interpretable Emotion Recognition"],
    ["xemorec.html","xEmoRec and the Faithfulness of Explanations"]
  ];

  const bar = document.querySelector('.bar');
  const tools = document.createElement('div');
  tools.className = 'utilities';
  tools.innerHTML = '<button title="Search (⌘/Ctrl K)" aria-label="Search site"><svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg></button>' +
    '<button aria-label="Dark mode" title="Toggle light or dark theme"><svg viewBox="0 0 24 24"><path class="moon" d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z"/><g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></g></svg></button>';
  bar.append(tools);
  const [open, theme] = tools.children;
  const reflect = () => theme.setAttribute('aria-pressed', document.documentElement.dataset.theme === 'dark');
  new MutationObserver(reflect).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  reflect();
  theme.onclick = window.toggleTheme;

  // Only read the local HTML when someone opens search. No external search provider.
  const dialog = document.createElement('dialog');
  dialog.className = 'viewer';
  dialog.setAttribute('aria-label', 'Search this site');
  dialog.innerHTML = '<div class="tools"><input type="search" autofocus placeholder="Search research, projects, publications…" aria-label="Search all pages"><button>Close</button></div><p role="status"></p><div class="results"></div>';
  document.body.append(dialog);
  const input = dialog.querySelector('input');
  const results = dialog.querySelector('.results');
  const status = dialog.querySelector('p');
  const records = pages.map(([url, title]) => ({ url, title, body: '' }));
  let indexing;
  async function indexPage(record) {
    const response = await fetch(record.url);
    if (!response.ok) throw Error(record.url);
    // Templates are inert.
    const template = document.createElement('template');
    template.innerHTML = await response.text();
    const main = template.content.querySelector('main');
    record.body = main.textContent.replace(/\s+/g, ' ');
    main.querySelectorAll('article.publication[id]').forEach(article => {
      if (record.url === 'publications.html') {
        records.push({ url: record.url + '#' + article.id,
          title: article.querySelector('h3').textContent.trim(),
          body: article.textContent.replace(/\s+/g, ' '), paper: true });
      }
    });
  }
  function render() {
    const terms = input.value.trim().toLowerCase().split(/\s+/);
    const matches = records.filter(r => (!r.paper || terms[0]) &&
      terms.every(term => (r.title + ' ' + r.body).toLowerCase().includes(term)));
    const rank = r => terms.reduce((sum, term) => sum + Number(r.title.toLowerCase().includes(term)), 0);
    matches.sort((a,b) => rank(b) - rank(a));
    results.replaceChildren();
    for (const r of matches) {
      const link = document.createElement('a');
      link.href = r.url;
      link.textContent = r.title;
      link.onclick = () => dialog.close();
      results.append(link);
    }
    status.textContent = matches.length ? matches.length + ' results' : 'No matches. Try a topic or author.';
  }
  function search() {
    if (document.querySelector('dialog[open]')) return;
    input.value = '';
    dialog.showModal();
    input.focus();
    render();
    indexing ||= Promise.allSettled(records.map(indexPage)).then(outcomes => {
      render();
      if (outcomes.some(item => item.status === 'rejected')) status.textContent += ' · Partial index';
    });
  }
  input.oninput = render;
  input.onkeydown = e => { if (e.key === 'Enter') results.querySelector('a')?.click(); };
  dialog.querySelector('button').onclick = () => dialog.close();
  open.onclick = search;
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      search();
    }
  });

  const stamp = document.createElement('time');
  stamp.className = 'stamp';
  document.querySelector('footer').prepend(stamp);
  function setDate(date) {
    stamp.dateTime = date.slice(0, 10);
    stamp.textContent = 'Updated ' + new Date(date).toLocaleDateString('en-CA',
      { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  }
  setDate(portfolio.updated);
  if (location.hostname === 'anzumbivor.github.io') {
    (async () => {
      try {
        const cached = JSON.parse(sessionStorage.getItem('lastCommit'));
        if (cached && Date.now() - cached.time < 3600000) return setDate(cached.date);
        const response = await fetch('https://api.github.com/repos/anzumbivor/anzumbivor.github.io/commits/main');
        if (!response.ok) return;
        const date = (await response.json()).commit.committer.date;
        setDate(date);
        sessionStorage.setItem('lastCommit', JSON.stringify({ time: Date.now(), date }));
      } catch { /* Keep the release date when offline or rate-limited. */ }
    })();
  }
})();
