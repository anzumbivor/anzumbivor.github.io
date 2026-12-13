const search = document.querySelector('.lookup');
const years = document.querySelectorAll('section[id^="yr"]');

function normalize(text) {
  return text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

function filterPublications() {
  const terms = normalize(search.value).split(' ');
  let total = 0;

  for (const year of years) {
    let count = 0;
    for (const entry of year.querySelectorAll('article')) {
      const record = normalize(year.id.slice(2) + ' ' + entry.textContent);
      entry.hidden = !terms.every(term => record.includes(term));
      if (!entry.hidden) count++;
    }

    year.hidden = count === 0;
    const link = document.querySelector('.years a[href="#' + year.id + '"]');
    if (link) link.hidden = year.hidden;
    total += count;
  }

  const summary = total ? total + (total === 1 ? ' matching record' : ' matching records')
                        : 'No results. Try another author, year or title.';
  document.querySelector('.matches').textContent = search.value ? summary : '';
}

search.addEventListener('input', filterPublications);
filterPublications();
