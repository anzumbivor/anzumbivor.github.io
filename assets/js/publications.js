(() => {
  const text = el => el.textContent.trim().replace(/\s+/g, ' ');
  const types = {
    'Under review': ['xemorec-paper', 'emoblend-journal'],
    'Doctoral dissertation': ['doctoral-dissertation'],
    'Master’s thesis': ['masters-thesis'],
    'Book chapter': ['trustworthy-vision', 'biometrics-chapter'],
    'Journal article': ['responsible', 'ssel-paper', 'micro-expression'],
    'Conference paper': ['healthcare-trust', 'fairhealthgrid', 'emoblend-conference', 'bias-fairness', 'women-career-traits', 'automotive-displays', 'fire-exit', 'augmented-reality', 'shortest-path', 'smart-chair'],
    'Extended abstract': ['oil-sands']
  };
  const papers = [...document.querySelectorAll('article.publication')].map(element => ({
    element,
    id: element.id,
    year: element.closest('section').id.slice(2),
    type: Object.keys(types).find(t => types[t].includes(element.id)) || 'Conference paper',
    title: text(element.querySelector('h3')),
    authors: text(element.querySelector('p')),
    venue: text(element.querySelector('.pub-venue')),
    url: element.querySelector('h3 a')?.href || element.querySelector('a')?.href
  }));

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
 
  const projectPages = {
    'xemorec-paper': ['xEmoRec project', 'xemorec.html'],
    'emoblend-journal': ['EmoBlend project', 'emoblend.html'],
    'emoblend-conference': ['EmoBlend project', 'emoblend.html'],
    'ssel-paper': ['SSEL project', 'ssel.html'],
    'healthcare-trust': ['Healthcare project', 'healthcare.html'],
    'responsible': ['Research details', 'responsible.html'],
    'oil-sands': ['Oil-sands project', 'geoscience.html']
  };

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
    if (projectPages[paper.id]) {
      const [label, href] = projectPages[paper.id];
      const project = document.createElement('a');
      project.className = 'project-link';
      project.href = href;
      project.textContent = label + ' →';
      copy.insertAdjacentElement('afterend', project);
    }
  }

  const search = document.getElementById('publication-search');
  const status = document.getElementById('publication-search-status');
  if (search && status) {
    const sections = [...document.querySelectorAll('.publications section[id^="yr"]')];
    const update = () => {
      const query = search.value.trim().toLocaleLowerCase();
      let visible = 0;
      for (const paper of papers) {
        const haystack = [paper.title, paper.authors, paper.venue, paper.year, paper.id].join(' ').toLocaleLowerCase();
        const show = !query || haystack.includes(query);
        paper.element.hidden = !show;
        if (show) visible++;
      }
      for (const section of sections) {
        section.hidden = !section.querySelector('article.publication:not([hidden])');
      }
      status.textContent = query ? visible + ' matching publication' + (visible === 1 ? '' : 's') : '';
    };
    search.addEventListener('input', update);
  }
})();
