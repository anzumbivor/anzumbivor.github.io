const example = 'Thanks man, I appreciate it, I love her but this was way too far, thanks man.';
const methods = [
  {
    terms: ['thanks', 'man', 'appreciate'],
    note: 'Integrated Gradients picks out thanks and appreciation. Deletion AUC for this example was 0.155.'
  },
  {
    terms: ['i', 'love', 'her', 'far'],
    note: 'Attention emphasizes affection and other context. Deletion AUC for this example was 0.943.'
  }
];
const controls = document.querySelectorAll('.switch button');

function showAttribution(index) {
  const { terms, note } = methods[index];
  controls.forEach((button, i) => button.setAttribute('aria-pressed', i === index));
  document.getElementById('words').innerHTML = example.replace(/[a-z]+/gi, word =>
    terms.includes(word.toLowerCase()) ? '<mark>' + word + '</mark>' : word
  );
  document.getElementById('explain').textContent = note;
}

controls.forEach((button, i) => button.addEventListener('click', () => showAttribution(i)));
showAttribution(0);
