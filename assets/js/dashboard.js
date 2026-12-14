const byId = id => document.getElementById(id);
const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const formatCount = value => value.toLocaleString('en-CA');
const fields = ['year', 'quadrant', 'weekday', 'period'];
const filters = fields.map(key => [key, byId('traffic-' + key)]);
let incidents = [];

// Handle quoted commas, doubled quotes and embedded newlines in incident descriptions.
function parseCSV(text) {
  const records = [];
  let row = [];
  let value = '';
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"') {
      if (quoted && text[i + 1] === '"') {
        value += '"';
        i++;
      } else {
        quoted = !quoted;
      }
    } else if (!quoted && char === ',') {
      row.push(value);
      value = '';
    } else if (!quoted && (char === '\n' || char === '\r')) {
      row.push(value);
      if (row.some(Boolean)) records.push(row);
      row = [];
      value = '';
    } else {
      value += char;
    }
  }
  if (value || row.length) records.push([...row, value]);

  const header = (records.shift() || []).map(column => column.trim());
  const columns = ['year', 'quadrant', 'weekday', 'hour', 'month_start', 'time_period', 'incident_info'];
  if (columns.some(key => !header.includes(key))) throw Error('Missing incident columns.');
  const index = Object.fromEntries(columns.map(key => [key, header.indexOf(key)]));

  return records.map(record => ({
    year: record[index.year],
    quadrant: record[index.quadrant] || 'Unknown',
    weekday: record[index.weekday],
    hour: Number(record[index.hour]),
    month: record[index.month_start].slice(0, 7),
    period: record[index.time_period],
    location: record[index.incident_info]
  }));
}

function tally(rows, key) {
  const counts = new Map();
  for (const row of rows) {
    const label = row[key];
    if (label) counts.set(label, (counts.get(label) || 0) + 1);
  }
  return [...counts];
}

function ranked(pairs) {
  return [...pairs].sort((a, b) => b[1] - a[1]);
}

function drawBars(id, pairs) {
  const target = byId(id);
  target.replaceChildren();
  if (!pairs.length) {
    target.textContent = 'No matching incidents.';
    return;
  }

  const maximum = Math.max(...pairs.map(pair => pair[1]));
  for (const [label, count] of pairs) {
    const row = document.createElement('div');
    row.className = 'dashboard-bar';
    const name = document.createElement('span');
    name.textContent = label;
    const track = document.createElement('div');
    track.className = 'project-bar-track';
    const fill = document.createElement('span');
    fill.className = 'project-bar-fill';
    fill.style.width = (count / maximum * 100) + '%';
    track.append(fill);
    const value = document.createElement('strong');
    value.textContent = formatCount(count);
    row.append(name, track, value);
    target.append(row);
  }
}

function svgElement(tag, attributes, text) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  if (text !== undefined) element.textContent = text;
  return element;
}

function monthIndex(month) {
  return Number(month.slice(0, 4)) * 12 + Number(month.slice(5, 7));
}

function drawMonthlyTrend(pairs) {
  const target = byId('traffic-monthly');
  target.replaceChildren();
  if (!pairs.length) {
    target.textContent = 'No matching incidents.';
    return;
  }

  const chart = svgElement('svg', {
    viewBox: '0 0 720 230', role: 'img', 'aria-label': 'Monthly reported incident counts'
  });
  const sorted = [...pairs].sort((a, b) => a[0].localeCompare(b[0]));
  const first = monthIndex(sorted[0][0]);
  const last = monthIndex(sorted.at(-1)[0]);
  const maximum = Math.ceil(Math.max(...sorted.map(pair => pair[1])) / 100) * 100;
  const x = month => 48 + (monthIndex(month) - first) / Math.max(1, last - first) * 650;
  const y = count => 190 - count / maximum * 170;

  for (const fraction of [0, 0.25, 0.5, 0.75, 1]) {
    const tick = maximum * fraction;
    chart.append(svgElement('line', {
      x1: 48, x2: 698, y1: y(tick), y2: y(tick), stroke: 'var(--border)'
    }));
    chart.append(svgElement('text', {
      x: 42, y: y(tick) + 4, 'text-anchor': 'end', fill: 'var(--muted)', 'font-size': 11
    }, tick));
  }

  // Start a new path when a month has no observations.
  const segments = [[]];
  sorted.forEach(([month, count], i) => {
    if (i && monthIndex(month) - monthIndex(sorted[i - 1][0]) > 1) segments.push([]);
    segments.at(-1).push(x(month) + ',' + y(count));
  });
  for (const points of segments) {
    chart.append(svgElement('polyline', {
      points: points.join(' '), fill: 'none', stroke: 'var(--primary)', 'stroke-width': 2
    }));
  }

  sorted.forEach(([month, count], i) => {
    const dot = svgElement('circle', {
      cx: x(month), cy: y(count), r: 2.5, fill: 'var(--primary)'
    });
    dot.append(svgElement('title', {}, month + ': ' + formatCount(count) + ' incidents'));
    chart.append(dot);
    if (i === 0 || i === sorted.length - 1 || (month.endsWith('-01') && sorted.length > 12)) {
      chart.append(svgElement('text', {
        x: x(month), y: 211, 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': 10
      }, month));
    }
  });
  target.append(chart);
}

function heading(label, scope) {
  const cell = document.createElement('th');
  cell.textContent = label;
  cell.scope = scope;
  return cell;
}

function drawHeatmap(rows) {
  const counts = weekdays.map(() => Array(24).fill(0));
  for (const { weekday, hour } of rows) {
    const day = weekdays.indexOf(weekday);
    if (day >= 0 && Number.isInteger(hour) && hour >= 0 && hour < 24) counts[day][hour]++;
  }

  const maximum = Math.max(1, ...counts.flat());
  const table = document.createElement('table');
  table.className = 'traffic-heatmap';
  table.setAttribute('aria-label', 'Incident counts by weekday and hour');
  const labels = table.insertRow();
  labels.append(heading('', 'col'));
  for (let hour = 0; hour < 24; hour++) labels.append(heading(hour, 'col'));

  counts.forEach((day, index) => {
    const row = table.insertRow();
    row.append(heading(weekdays[index].slice(0, 3), 'row'));
    day.forEach((count, hour) => {
      const cell = row.insertCell();
      const intensity = count / maximum;
      cell.style.background = 'color-mix(in srgb, var(--primary) ' + intensity * 90 + '%, var(--surface2))';
      cell.style.color = intensity > 0.6 ? 'white' : '#123';
      cell.textContent = count || '';
      cell.title = weekdays[index] + ' ' + hour + ':00 — ' + count + ' incidents';
      cell.setAttribute('aria-label', cell.title);
    });
  });
  byId('traffic-heatmap').replaceChildren(table);
}

function renderDashboard() {
  const active = filters.map(([key, input]) => [key, input.value]).filter(([, value]) => value);
  const rows = incidents.filter(row => active.every(([key, value]) => row[key] === value));
  const quadrants = tally(rows, 'quadrant');
  const periods = tally(rows, 'period');
  const locations = ranked(tally(rows, 'location'));
  const known = quadrants.filter(([label]) => label !== 'Unknown');

  byId('traffic-count').textContent = formatCount(rows.length);
  byId('traffic-unique').textContent = formatCount(locations.length);
  byId('traffic-top-quadrant').textContent = ranked(known)[0]?.[0] || '—';
  byId('traffic-top-period').textContent = ranked(periods)[0]?.[0].replace(/\s*\(.*\)/, '') || '—';
  drawMonthlyTrend(tally(rows, 'month'));
  drawBars('traffic-quadrants', quadrants.sort());
  drawBars('traffic-periods', periods.sort());
  drawBars('traffic-locations', locations.slice(0, 10));
  drawHeatmap(rows);
  const url = new URL(location.href);
  for (const [key, select] of filters) {
    if (select.value) url.searchParams.set(key, select.value);
    else url.searchParams.delete(key);
  }
  url.hash = 'dashboard';
  const summary = byId('traffic-share');
  summary.href = url.href;
  summary.onclick = async event => {
    event.preventDefault();
    try {
      await navigator.clipboard.writeText(url.href);
      summary.textContent = 'Link copied ✓';
      setTimeout(() => summary.textContent = 'Copy filtered view', 1800);
    } catch { window.prompt('Copy this filtered dashboard link', url.href); }
  };
  const monthly = tally(rows, 'month').sort();
  const csv = ['month,incidents', ...monthly.map(pair => pair.join(','))].join('\n');
  byId('traffic-export').href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
}

function resetFilters() {
  for (const [, input] of filters) input.value = '';
  renderDashboard();
}

async function loadIncidents() {
  const status = byId('traffic-status');
  try {
    const response = await fetch(byId('traffic-source').href);
    if (!response.ok) throw Error('Archive unavailable.');
    incidents = parseCSV(await response.text());
    if (!incidents.length) throw Error('Empty incident archive.');

    for (const [key, input] of filters) {
      const values = key === 'weekday' ? weekdays : [...new Set(incidents.map(row => row[key]))].sort();
      for (const value of values) {
        if (value) input.add(new Option(value, value));
      }
      input.addEventListener('change', renderDashboard);
    }

    byId('reset-traffic').addEventListener('click', resetFilters);
    const params = new URLSearchParams(location.search);
    for (const [key, input] of filters) {
      const value = params.get(key);
      if ([...input.options].some(option => option.value === value)) input.value = value;
    }
    renderDashboard();
    byId('traffic-filters').hidden = false;
    status.textContent = formatCount(incidents.length) +
      ' records loaded. Filter the dashboard by year, quadrant, weekday or time period.';
  } catch (error) {
    console.error(error);
    status.textContent = 'Could not load the archive. Refresh the page to retry.';
  }
}

loadIncidents();
