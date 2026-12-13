const areas = document.querySelectorAll('[data-area]');
const studies = document.querySelectorAll('[data-tags]');

function filterStudies(selected) {
  const area = selected.dataset.area;
  let count = 0;

  for (const study of studies) {
    study.hidden = area !== 'all' && !study.dataset.tags.split(' ').includes(area);
    if (!study.hidden) count++;
  }

  for (const button of areas) {
    button.setAttribute('aria-pressed', button === selected);
  }
  document.querySelector('.matches').textContent = count === 1 ? '1 study' : count + ' studies';
}

for (const button of areas) {
  button.addEventListener('click', () => filterStudies(button));
}
