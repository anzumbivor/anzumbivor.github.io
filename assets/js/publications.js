(() => {
  const text = el => el.textContent.trim().replace(/\s+/g, ' ');
  const types = {
    'Under review': ['emoblend-journal'],
    'Doctoral dissertation': ['doctoral-dissertation'],
    'Master’s thesis': ['masters-thesis'],
    'Book chapter': ['trustworthy-vision', 'biometrics-chapter'],
    'Journal article': ['xemorec-paper', 'responsible', 'ssel-paper', 'micro-expression'],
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
    const article = p.venue.match(/no\. (\d+), article (\d+)/);
    if (article) {
      fields.number = article[1];
      fields.pages = article[2];
    }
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
    'xemorec-paper': 'xemorec.html',
    'emoblend-journal': 'emoblend.html',
    'emoblend-conference': 'emoblend.html',
    'ssel-paper': 'ssel.html',
    'healthcare-trust': 'healthcare.html',
    'responsible': 'responsible.html',
    'oil-sands': 'geoscience.html'
  };

  const resourceLabels = {
    'doctoral-dissertation': 'Dissertation',
    'masters-thesis': 'Thesis listing',
    'fairhealthgrid': 'Recognition',
    'responsible': 'Preprint'
  };

  for (const paper of papers) {
    const details = paper.element.querySelector('div');
    const actions = document.createElement('div');
    actions.className = 'pub-actions';
    const titleLink = details.querySelector('h3 a');
    if (titleLink) {
      const link = titleLink.cloneNode(false);
      link.textContent = paper.type === 'Book chapter' ? 'Chapter' : 'Paper';
      actions.append(link);
    }
    const resource = details.querySelector('p a.text-link');
    if (resource) {
      const paragraph = resource.parentElement;
      resource.title = text(resource);
      resource.textContent = resourceLabels[paper.id] || resource.title;
      resource.classList.remove('text-link');
      actions.append(resource);
      if (!text(paragraph)) paragraph.remove();
    }
    if (projectPages[paper.id]) {
      const project = document.createElement('a');
      project.href = projectPages[paper.id];
      project.textContent = 'Project';
      actions.append(project);
    }

    const copy = document.createElement('button');
    copy.className = 'cite';
    copy.textContent = 'BibTeX';
    copy.title = 'Copy BibTeX';
    copy.setAttribute('aria-label', 'Copy BibTeX for ' + paper.title);
    copy.setAttribute('aria-live', 'polite');
    copy.onclick = async () => {
      const reference = bibtex(paper);
      try {
        await navigator.clipboard.writeText(reference);
        copy.textContent = 'Copied';
        setTimeout(() => copy.textContent = 'BibTeX', 1800);
      } catch {
        const area = document.createElement('textarea');
        area.readOnly = true;
        area.value = reference;
        area.setAttribute('aria-label', 'BibTeX citation');
        actions.after(area);
        copy.remove();
        area.select();
      }
    };
    actions.append(copy);
    details.append(actions);
  }
})();
