(() => {
  const main = document.querySelector('main');
  const page = location.pathname.split('/').pop();
  const time = document.createElement('div');
  time.className = 'read-time';
  time.textContent = Math.ceil(main.textContent.trim().split(/\s+/).length / 210) + ' min read';
  main.querySelector('h1').after(time);
  const line = document.createElement('div');
  line.className = 'read-progress';
  document.querySelector('header').append(line);
  function progress() {
    const height = document.documentElement.scrollHeight - innerHeight;
    line.style.transform = 'scaleX(' + (height ? Math.min(1, scrollY / height) : 0) + ')';
  }
  window.addEventListener('scroll', progress, { passive:true });
  new ResizeObserver(progress).observe(main);
  progress();

  // Group each citation's resources without repeating the dissertation or award label.
  for (const entry of main.querySelectorAll('article.publication')) {
    const row = document.createElement('div');
    row.className = 'pub-actions';
    const tag = entry.querySelector('.tag');
    const resource = entry.querySelector('a.text-link');
    const paper = entry.querySelector('h3 a');
    if (paper) {
      const link = paper.cloneNode(false);
      link.textContent = 'Paper';
      row.append(link);
    }
    if (resource) {
      resource.title = resource.textContent.trim();
      const useTag = tag && ['doctoral-dissertation', 'fairhealthgrid'].includes(entry.id);
      if (useTag) resource.textContent = tag.textContent.trim();
      if (entry.id === 'responsible') resource.textContent = 'Preprint';
      const paragraph = resource.closest('p');
      row.append(resource);
      paragraph?.remove();
      if (useTag) tag.remove();
      else if (tag) row.append(tag);
    } else if (tag) {
      row.append(tag);
    }
    const scholar = entry.querySelector(':scope > p > a[href*="scholar.google.com"]');
    if (scholar) {
      const paragraph = scholar.parentElement;
      if (entry.id === 'emoblend-conference') {
        const prefix = document.createElement('span');
        prefix.className = 'scholar-prefix';
        prefix.textContent = 'Google';
        scholar.setAttribute('aria-label', 'Google Scholar');
        scholar.replaceChildren(prefix, 'Scholar');
      }
      row.append(scholar);
      paragraph.remove();
    }
    if (row.childElementCount) entry.append(row);
  }

  for (const group of main.querySelectorAll('.resources')) {
    group.classList.add('pub-actions');
    for (const link of group.querySelectorAll('a.text-link')) {
      link.title = link.textContent.trim();
      if (link.hostname === 'github.com') link.textContent = 'Repository';
      else if (link.title.includes('Research Paper')) link.textContent = 'Paper';
    }
  }

  for (const image of main.querySelectorAll('figure img')) {
    const link = image.closest('a');
    if (!link) continue;
    link.title = 'Enlarge figure';
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      const dialog = document.createElement('dialog');
      dialog.className = 'viewer figure-view';
      dialog.setAttribute('aria-label', image.alt);
      dialog.innerHTML = '<div class="tools"><button>Zoom in</button><a target="_blank" rel="noopener">Original ↗</a><button>Close</button></div><div class="canvas"></div><p></p>';
      const copy = new Image();
      copy.alt = image.alt;
      copy.src = image.src;
      dialog.querySelector('a').href = link.href;
      dialog.querySelector('.canvas').append(copy);
      dialog.querySelector('p').textContent = image.alt;
      const [zoom, close] = dialog.querySelectorAll('button');
      zoom.onclick = () => {
        zoom.textContent = copy.classList.toggle('large') ? 'Fit figure' : 'Zoom in';
      };
      close.onclick = () => dialog.close();
      dialog.onclose = () => dialog.remove();
      document.body.append(dialog);
      dialog.showModal();
    });
  }

  function panel(title, html) {
    const box = document.createElement('div');
    box.className = 'experiment';
    box.innerHTML = '<strong>' + title + '</strong>' + html;
    return box;
  }
  if (page === 'xemorec.html') {
    const table = [...main.querySelectorAll('table')].find(el => el.tHead?.textContent.includes('Deletion AUC'));
    const demo = panel('Compare attribution methods',
      '<div class="tools"><select aria-label="Dataset"><option>CARER</option><option>GoEmotions</option></select>' +
      '<select aria-label="Faithfulness metric"><option>Deletion AUC ↓</option><option>Comprehensiveness ↑</option><option>Sufficiency ↓</option></select></div><output></output>');
    table.closest('.scroll').before(demo);
    const [dataset, measure] = demo.querySelectorAll('select');
    const chart = demo.querySelector('output');
    function plot() {
      chart.replaceChildren();
      for (const row of table.tBodies[0].rows) {
        if (row.cells[0].textContent.trim() !== dataset.value) continue;
        const bar = document.createElement('div');
        bar.className = 'measure';
        const score = row.cells[measure.selectedIndex + 2].textContent.trim();
        const track = document.createElement('meter');
        track.value = Number(score);
        track.setAttribute('aria-label', row.cells[1].textContent);
        bar.append(row.cells[1].textContent, track, score);
        chart.append(bar);
      }
    }
    dataset.onchange = measure.onchange = plot;
    plot();
  }

  if (page === 'digital-trust.html') {
    const demo = panel('Compare two passages',
      '<p>Edit these illustrative samples to compare writing patterns. Counts describe the text and cannot establish authorship. Both passages stay in this browser.</p>');
    main.querySelector('.plot').after(demo);
    const pair = document.createElement('div');
    pair.className = 'pair';
    demo.append(pair);
    for (const [i,sample] of ['Snow again. The bus was late, so I walked home in the snow.',
      'Fresh snowfall delayed transit services and led some commuters to complete their journeys on foot.'].entries()) {
      const label = document.createElement('label');
      label.textContent = 'Passage ' + (i + 1);
      const field = document.createElement('textarea');
      field.value = sample;
      field.maxLength = 5000;
      const summary = document.createElement('output');
      label.append(field, summary);
      pair.append(label);
      field.oninput = () => {
        const words = field.value.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
        const sentences = field.value.split(/[.!?]+/).filter(t => t.trim()).length;
        summary.textContent = words.length + ' words · ' + new Set(words).size + ' distinct\n' +
          (words.length / Math.max(sentences,1)).toFixed(1) + ' words per sentence';
      };
      field.oninput();
    }
  }
})();
