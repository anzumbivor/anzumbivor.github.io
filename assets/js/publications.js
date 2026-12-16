(() => {
  // Keys match stable publication anchors. New records default to conference papers.
  const types = {
    'Under review': ['xemorec-paper', 'emoblend-journal'],
    'Doctoral dissertation': ['doctoral-dissertation'],
    'Master’s thesis': ['masters-thesis'],
    'Book chapter': ['trustworthy-vision', 'biometrics-chapter'],
    'Journal article': ['responsible', 'ssel-paper', 'micro-expression'],
    'Conference paper': ['healthcare-trust', 'fairhealthgrid', 'emoblend-conference', 'bias-fairness', 'women-career-traits', 'automotive-displays', 'fire-exit', 'augmented-reality', 'shortest-path', 'smart-chair'],
    'Extended abstract': ['oil-sands']
  };
  const subjects = {
    'Affective computing': ['xemorec-paper','emoblend-journal','doctoral-dissertation','emoblend-conference','ssel-paper','micro-expression','women-career-traits'],
    'Trustworthy AI': ['xemorec-paper','emoblend-journal','doctoral-dissertation','responsible','bias-fairness','trustworthy-vision','fairhealthgrid','biometrics-chapter'],
    'Health': ['healthcare-trust','fairhealthgrid'],
    'Computer vision': ['trustworthy-vision','micro-expression','oil-sands','biometrics-chapter','masters-thesis'],
    'Human–computer interaction': ['automotive-displays','augmented-reality','smart-chair'],
    'Algorithms': ['fire-exit','shortest-path']
  };
  const text = el => el.textContent.trim().replace(/\s+/g, ' ');
  const normalize = s => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const search = document.querySelector('.lookup');
  const [year, type, domain] = document.querySelectorAll('.tools select');
  const groups = [...document.querySelectorAll('section[id^=yr]')];
  const papers = [...document.querySelectorAll('article.publication')].map(element => ({
    element,
    id: element.id,
    year: element.closest('section').id.slice(2),
    type: Object.keys(types).find(t => types[t].includes(element.id)) || 'Conference paper',
    subjects: Object.keys(subjects).filter(d => subjects[d].includes(element.id)),
    title: text(element.querySelector('h3')),
    authors: text(element.querySelector('p')),
    venue: text(element.querySelector('.pub-venue')),
    url: element.querySelector('a')?.href,
    keywords: normalize(text(element))
  }));
  const options = (select, values) => {
    for (const value of new Set(values)) select.add(new Option(value, value));
  };
  options(year, papers.map(p => p.year));
  options(type, papers.map(p => p.type));
  options(domain, Object.keys(subjects));
  const total = label => papers.filter(p => p.type === label).length;
  const impact = document.getElementById('impact');
  const counts = ['Journal article','Conference paper','Book chapter','Thesis','Under review'];
  const labels = ['journal articles','conference papers','book chapters','theses','under review'];
  const metrics = counts.map((key, i) => [total(key), labels[i]]);
  const scholar = portfolio.scholar;
  if (scholar) metrics.push([scholar.citations,'citations'],[scholar.hIndex,'h-index'],[scholar.i10,'i10-index']);
  for (const [value, label] of metrics) {
    const metric = document.createElement('div');
    const number = document.createElement('b');
    number.textContent = value;
    metric.append(number, ' ' + label);
    impact.append(metric);
  }
  if (scholar) impact.append('Scholar · ' + scholar.asOf);

  function bibtex(p) {
    const kind = { 'Under review':'unpublished', 'Book chapter':'incollection',
      'Journal article':'article', 'Doctoral dissertation':'phdthesis',
      'Master’s thesis':'mastersthesis', 'Extended abstract':'inproceedings' };
    const fields = {
      title: '{' + p.title + '}',
      author: p.authors.replace(/,? and /g, ', ').split(', ').join(' and '),
      year: p.year
    };
    const name = p.venue.split(/, (?:vol\.|pp\.|Proceedings|book chapter|extended abstract|Springer Nature|IGI Global|Lecture Notes|20\d\d)/)[0];
    if (p.type === 'Under review') fields.note = 'Under review at ' + name;
    else if (p.type === 'Doctoral dissertation' || p.type === 'Master’s thesis') fields.school = 'University of Calgary';
    else if (p.type === 'Journal article') fields.journal = name;
    else fields.booktitle = name;
    const volume = p.venue.match(/vol\. (\d+)/);
    const pages = p.venue.match(/pp\. (\d+)[–-](\d+)/);
    if (volume) fields.volume = volume[1];
    if (pages) fields.pages = pages[1] + '--' + pages[2];
    if (p.venue.includes('Springer Nature')) fields.publisher = 'Springer Nature';
    if (p.venue.includes('IGI Global')) fields.publisher = 'IGI Global';
    if (p.url) fields.url = p.url;
    if (p.url?.startsWith('https://doi.org/')) fields.doi = p.url.slice(16);
    const body = Object.entries(fields).map(([key, val]) =>
      '  ' + key + ' = {' + val.replace(/[&%#_]/g, '\\$&') + '}');
    return '@' + (kind[p.type] || 'inproceedings') + '{' + p.id + p.year + ',\n' + body.join(',\n') + '\n}';
  }

  for (const paper of papers) {
    const copy = document.createElement('button');
    copy.className = 'cite';
    copy.textContent = 'Copy BibTeX';
    copy.setAttribute('aria-live', 'polite');
    copy.onclick = async () => {
      const reference = bibtex(paper);
      try {
        await navigator.clipboard.writeText(reference);
        copy.textContent = 'Copied ✓';
        setTimeout(() => copy.textContent = 'Copy BibTeX', 1800);
      } catch {
        const area = document.createElement('textarea');
        area.readOnly = true;
        area.value = reference;
        area.setAttribute('aria-label', 'BibTeX citation');
        copy.replaceWith(area);
        area.select();
      }
    };
    paper.element.querySelector('div').append(copy);
  }

  function update() {
    const words = normalize(search.value).split(' ');
    let count = 0;
    for (const p of papers) {
      const visible = (!year.value || p.year === year.value) &&
        (!type.value || p.type === type.value) &&
        (!domain.value || p.subjects.includes(domain.value)) &&
        words.every(word => p.keywords.includes(word));
      p.element.hidden = !visible;
      if (visible) count++;
    }
    for (const group of groups) {
      group.hidden = !group.querySelector('article:not([hidden])');
      const link = document.querySelector('.years a[href="#' + group.id + '"]');
      if (link) link.hidden = group.hidden;
    }
    document.querySelector('.matches').textContent = count ? count + ' of ' + papers.length + ' records' : 'No matches. Try resetting the filters.';
  }
  search.oninput = update;
  year.onchange = type.onchange = domain.onchange = update;
  document.getElementById('clear').onclick = () => {
    year.value = type.value = domain.value = search.value = '';
    update();
  };
  update();
})();
