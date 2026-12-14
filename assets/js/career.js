(() => {
  const toolbar = document.querySelector('.experience .refs');
  const groups = [...document.querySelectorAll('.experience section')];
  const labels = [['all','All roles'], ...groups.map(el => [el.id, el.querySelector('h2').textContent])];
  toolbar.replaceChildren();
  toolbar.setAttribute('role', 'group');
  toolbar.setAttribute('aria-label', 'Filter experience');
  for (const [key, title] of labels) {
    const button = document.createElement('button');
    button.textContent = title;
    button.dataset.category = key;
    button.onclick = () => {
      for (const group of groups) group.hidden = key !== 'all' && group.id !== key;
      for (const item of toolbar.children) item.setAttribute('aria-pressed', item === button);
    };
    toolbar.append(button);
  }
  toolbar.firstChild.click();
  window.addEventListener('hashchange', () => toolbar.firstChild.click());
})();
