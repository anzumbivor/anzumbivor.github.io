// Each slider position corresponds to a measured SSEL weight, mean F1 and standard deviation.
const measurements = [
  [0, '0.909', '0.0071'],
  [25, '0.931', '0.0048'],
  [40, '0.937', '0.0039'],
  [45, '0.940', '0.0038'],
  [50, '0.939', '0.0039'],
  [75, '0.923', '0.0053'],
  [100, '0.883', '0.0076']
];
const slider = document.getElementById('alpha');

function updateScore() {
  const [weight, mean, deviation] = measurements[slider.value];
  document.getElementById('score').textContent =
    weight + '% SSEL · ' + (100 - weight) + '% contextual · Mean F1 ' + mean + ' ± ' + deviation;
  slider.setAttribute('aria-valuetext', weight + ' percent SSEL');
}

slider.addEventListener('input', updateScore);
updateScore();
