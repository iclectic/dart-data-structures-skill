import { eventKinds, evidenceLabels, makePlayer, replay, statuses } from '#core';
import { catalog, findScenario } from '#catalog';
import { diagram, escapeHTML as esc } from '#diagram';

const byId = id => document.getElementById(id);
const on = (id, type, listener) => byId(id).addEventListener(type, listener);
const data = JSON.parse(byId('lab-data').textContent);
const custom = data.scenarios ?? [];
const available = (data.gallery ? [...catalog, ...custom] : (data.ids ?? []).map(id => findScenario(id, custom))).filter(Boolean);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

const app = {
  scenario: null,
  action: null,
  player: null,
  values: {},
  selected: null,
  file: 0,
  playing: false,
  timer: null,
  answer: null,
};

const stored = name => { try { return localStorage.getItem(name); } catch { return null; } };
function store(name, value) {
  try { localStorage.setItem(name, value); } catch { /* local file restrictions */ }
}
function mode() { return byId('mode').value; }
function say(message) { byId('announcement').textContent = message; }
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  store('dds-theme', theme);
}

function options(entries, selected) {
  return entries.map(([id, label]) =>
    `<option value="${esc(id)}"${id === selected ? ' selected' : ''}>${esc(label)}</option>`).join('');
}

function highlight(line) {
  const pattern = /(\/\/.*)|('[^']*'|"[^"]*")|\b(import|export|class|final|var|const|return|if|else|for|while|true|false|null|override|get|set)\b|\b(List|Set|Map|Queue|String|int|num|bool|Object|MapEntry)\b|\b(\d+)\b/g;
  let result = '';
  let last = 0;
  let match;
  while ((match = pattern.exec(line)) !== null) {
    result += esc(line.slice(last, match.index));
    if (match[1]) result += `<span class="t-comment">${esc(match[1])}</span>`;
    else if (match[2]) result += `<span class="t-string">${esc(match[2])}</span>`;
    else if (match[3]) result += `<span class="t-keyword">${esc(match[3])}</span>`;
    else if (match[4]) result += `<span class="t-type">${esc(match[4])}</span>`;
    else if (match[5]) result += `<span class="t-number">${esc(match[5])}</span>`;
    last = match.index + match[0].length;
  }
  return result + esc(line.slice(last));
}

function textFor(event) {
  const depth = mode();
  return event.text?.[depth] ?? event.text?.developer ?? event.text?.beginner ?? '';
}

function inputValue(input, raw) {
  if (input.type === 'number') return Number(raw);
  return raw;
}

function collectInputs() {
  const values = { ...app.values };
  for (const input of byId('inputs').querySelectorAll('[data-input]')) {
    const meta = (app.scenario.inputs ?? []).find(item => item.id === input.dataset.input);
    values[input.dataset.input] = meta ? inputValue(meta, input.value) : input.value;
  }
  return values;
}

function renderLegend() {
  const entries = [
    ['active', 'Active'],
    ['compared', 'Compared'],
    ['modified', 'Modified'],
    ['traversed', 'Traversed'],
    ['frontier', 'Frontier'],
    ['success', 'Success'],
    ['failed', 'Failed'],
  ];
  byId('legend').innerHTML = `<b>Legend</b>${entries.map(([id, label]) =>
    `<span><i class="is-${id}" style="color:inherit">${statuses[id]?.[0] ?? '•'}</i>${esc(label)}</span>`).join('')}`;
}

function renderChallenge() {
  const host = byId('challenge');
  if (!host || !app.scenario.challenge) return;
  const challenge = app.scenario.challenge;
  if (app.answer == null) {
    host.innerHTML = `<p>${esc(challenge.prompt)}</p><div class="challenge-options">${challenge.options.map((option, index) =>
      `<button type="button" data-answer="${index}">${esc(option)}</button>`).join('')}</div>`;
    host.querySelectorAll('[data-answer]').forEach(button => button.addEventListener('click', () => {
      app.answer = Number(button.dataset.answer);
      renderChallenge();
    }));
    return;
  }
  const correct = app.answer === challenge.answer;
  host.innerHTML = `<p>${esc(challenge.prompt)}</p><p><b>${correct ? 'Correct.' : 'Not quite.'}</b> ${esc(challenge.feedback)}</p>`;
}

function renderVerification() {
  const learning = byId('learning');
  const scenario = app.scenario;
  const sourceLinks = (scenario.sources ?? []).map(({ title, url }) =>
    `<li><a href="${esc(url)}" rel="noopener noreferrer">${esc(title)}</a></li>`).join('');
  const verification = scenario.verification;
  learning.innerHTML = `
    ${scenario.challenge ? `<section class="panel secondary"><div class="panel-head"><h2>Make a prediction</h2></div><div class="panel-body" id="challenge"></div></section>` : ''}
    <section class="panel secondary">
      <div class="panel-head"><h2>Sources &amp; verification</h2></div>
      <div class="panel-body">
        ${scenario.provenance ? `<p>${esc(scenario.provenance)}</p>` : ''}
        ${verification ? `<div class="verification">
          <div><span class="label">Concept</span><span>${esc(verification.concept)}</span></div>
          <div><span class="label">Dart SDK</span><span>${esc(verification.sdk)}</span></div>
          <div><span class="label">Evidence</span><span>${esc(evidenceLabels[verification.evidence] ?? verification.evidence)}</span></div>
          <div><span class="label">Execution</span><span>${esc(verification.executionMode)}</span></div>
          <div><span class="label">Verification</span><span>${esc(verification.verificationMethod)}</span></div>
          <div><span class="label">Last verified</span><span>${esc(verification.lastVerified)}</span></div>
        </div>` : ''}
        <ul class="source-links">${sourceLinks}</ul>
      </div>
    </section>`;
  renderChallenge();
}

function renderCode(frame) {
  const files = app.scenario.files ?? [];
  const sourcePanel = byId('source-title').closest('.source-panel');
  sourcePanel.hidden = !files.length;
  sourcePanel.closest('.workspace').dataset.hasSource = String(!sourcePanel.hidden);
  if (!files.length) return;
  if (app.file >= files.length) app.file = 0;
  byId('file-tabs').innerHTML = files.map((item, index) =>
    `<button type="button" data-file="${index}" aria-pressed="${index === app.file}">${esc(item.name)}</button>`).join('');
  byId('file-tabs').querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
    app.file = Number(button.dataset.file);
    renderFrame();
  }));
  const file = files[app.file];
  const active = frame.event.ref;
  const lines = file.content.split('\n');
  byId('code').innerHTML = lines.map((line, index) => {
    const number = index + 1;
    const isActive = active && active.file === app.file && number >= active.line && number <= (active.end ?? active.line);
    return `<div class="code-line${isActive ? ' is-active' : ''}"><span class="line-no">${number}</span><code>${highlight(line)}</code></div>`;
  }).join('');
  const activeLine = byId('code').querySelector('.is-active');
  if (activeLine) activeLine.scrollIntoView({ block: 'nearest', behavior: reduced.matches ? 'auto' : 'smooth' });
}

function renderFrame() {
  const frame = app.player.current;
  byId('graph').innerHTML = diagram(frame);
  byId('graph').querySelectorAll('[data-id]').forEach(node => {
    node.addEventListener('click', () => {
      app.selected = node.dataset.id;
      renderFrame();
    });
    node.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        app.selected = node.dataset.id;
        renderFrame();
      }
    });
  });
  byId('step-kind').textContent = eventKinds[frame.event.kind] ?? frame.event.kind;
  byId('step-title').textContent = frame.event.title;
  byId('step-text').textContent = textFor(frame.event);
  byId('seek').value = String(app.player.index);
  byId('timeline').querySelectorAll('button').forEach((button, index) => {
    button.setAttribute('aria-current', index === app.player.index ? 'step' : 'false');
  });
  byId('facts').innerHTML = Object.entries(frame.facts).map(([key, value]) =>
    `<div class="fact"><dt>${esc(key)}</dt><dd>${esc(value)}</dd></div>`).join('')
    + Object.entries(frame.metrics).map(([key, value]) =>
      `<div class="fact"><dt>${esc(key)}</dt><dd>${esc(value)}</dd></div>`).join('');
  const selected = app.selected && frame.nodes[app.selected];
  byId('inspected').innerHTML = selected
    ? `<b>${esc(selected.label)}</b> · ${esc(selected.detail || selected.kind)}${selected.status ? ` · ${esc(statuses[selected.status]?.[1] ?? selected.status)}` : ''}`
    : '';
  byId('log').innerHTML = `<ol class="log-list">${app.player.frames.map((item, index) =>
    `<li><button type="button" data-step="${index}" aria-current="${index === app.player.index ? 'step' : 'false'}"><small>${esc(eventKinds[item.event.kind] ?? item.event.kind)}</small><span>${esc(item.event.title)}</span></button></li>`).join('')}</ol>`;
  byId('log').querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
    stop();
    app.player.seek(Number(button.dataset.step));
    renderFrame();
  }));
  renderCode(frame);
  say(`${frame.event.title}. ${textFor(frame.event)}`);
}

function stop() {
  app.playing = false;
  clearInterval(app.timer);
  byId('play').textContent = 'Play';
}

function play() {
  if (app.playing) {
    stop();
    return;
  }
  app.playing = true;
  byId('play').textContent = 'Pause';
  const speed = Number(byId('speed').value) || 1;
  const delay = reduced.matches ? 900 : 1100 / speed;
  app.timer = setInterval(() => {
    if (app.player.index >= app.player.frames.length - 1) {
      stop();
      return;
    }
    app.player.step(1);
    renderFrame();
  }, delay);
}

function loadAction(actionId, advance = false) {
  stop();
  app.action = actionId;
  app.selected = null;
  byId('action').value = actionId;
  app.values = collectInputs();
  app.player = makePlayer(replay(app.scenario, actionId, app.values));
  if (advance) app.player.step(1);
  const kinds = [...new Set(app.player.frames.map(frame => frame.event.kind))];
  byId('filter').innerHTML = options([['all', 'All events'], ...kinds.map(id => [id, eventKinds[id] ?? id])], 'all');
  byId('seek').max = String(app.player.frames.length - 1);
  byId('timeline').innerHTML = app.player.frames.map((frame, index) =>
    `<button type="button" data-step="${index}">${esc(frame.event.title)}</button>`).join('');
  byId('timeline').querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
    stop();
    app.player.seek(Number(button.dataset.step));
    renderFrame();
  }));
  renderFrame();
}

function chooseLab() {
  let requested;
  try { requested = decodeURIComponent(location.hash.slice(1)); } catch { requested = ''; }
  const scenario = available.find(item => item.id === requested) ?? available[0];
  if (!scenario) return;
  if (scenario === app.scenario) return;
  stop();
  app.scenario = scenario;
  app.action = scenario.actions[0].id;
  app.values = Object.fromEntries((scenario.inputs ?? []).map(entry => [entry.id, entry.initial]));
  app.selected = null;
  app.file = 0;
  app.answer = null;
  const groups = new Map();
  for (const item of available) {
    const name = item.group ?? 'Laboratories';
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(item);
  }
  byId('scenarios').innerHTML = [...groups].map(([group, scenarios]) =>
    `<div><div class="group-label">${esc(group)}</div><ul class="nav-group">${scenarios.map(item =>
      `<li><a class="nav-link" href="#${encodeURIComponent(item.id)}" ${item === scenario ? 'aria-current="page"' : ''}><span>${esc(item.short ?? item.title)}</span></a></li>`).join('')}</ul></div>`).join('');
  byId('mobile-scenario').innerHTML = options(available.map(item => [item.id, item.short ?? item.title]), scenario.id);
  byId('title').textContent = scenario.title;
  document.title = `${scenario.title} · Dart Data Structures`;
  byId('summary').textContent = scenario.summary;
  byId('evidence').textContent = evidenceLabels[scenario.evidence] ?? scenario.evidence;
  byId('action').innerHTML = options(scenario.actions.map(({ id, title }) => [id, title]), app.action);
  byId('compare-toggle').hidden = scenario.actions.length < 2;
  byId('inputs').innerHTML = (scenario.inputs ?? []).map(entry => {
    if (entry.type === 'text') {
      return `<label>${esc(entry.title)}<input data-input="${esc(entry.id)}" value="${esc(entry.initial)}"></label>`;
    }
    return `<label>${esc(entry.title)}<input type="number" data-input="${esc(entry.id)}" min="${entry.min ?? ''}" max="${entry.max ?? ''}" value="${esc(entry.initial)}"></label>`;
  }).join('');
  byId('footer').textContent = scenario.evidence === 'simulated'
    ? 'Educational simulation · Dart excerpts are for inspection. This browser replay does not execute the Dart VM.'
    : 'Evidence-backed laboratory · Inspect the verification panel for provenance.';
  renderLegend();
  renderVerification();
  loadAction(app.action);
  byId('graph-view').scrollTo(0, 0);
}

on('run', 'click', () => loadAction(byId('action').value, true));
on('action', 'change', event => loadAction(event.target.value));
on('mode', 'change', () => renderFrame());
on('play', 'click', play);
on('next', 'click', () => { stop(); app.player.step(1); renderFrame(); });
on('prev', 'click', () => { stop(); app.player.step(-1); renderFrame(); });
on('reset', 'click', () => { stop(); app.player.reset(); renderFrame(); });
on('seek', 'input', event => { stop(); app.player.seek(Number(event.target.value)); renderFrame(); });
on('theme', 'click', () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));
on('presentation', 'click', () => document.body.classList.toggle('presenting'));
on('mobile-scenario', 'change', event => { location.hash = encodeURIComponent(event.target.value); });
on('copy-code', 'click', async () => {
  const file = app.scenario.files?.[app.file];
  if (!file) return;
  try {
    await navigator.clipboard.writeText(file.content);
    say('Copied Dart source.');
  } catch {
    say('Copy failed.');
  }
});
on('export-svg', 'click', () => {
  const svg = byId('graph').querySelector('svg');
  if (!svg) return;
  const blob = new Blob([svg.outerHTML], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${app.scenario.id}.svg`;
  anchor.click();
  URL.revokeObjectURL(url);
});
on('compare-toggle', 'click', () => {
  const actions = app.scenario.actions;
  const index = actions.findIndex(item => item.id === app.action);
  loadAction(actions[(index + 1) % actions.length].id, true);
});

window.addEventListener('hashchange', chooseLab);
document.addEventListener('keydown', event => {
  if (event.target.matches('input, select, textarea, button')) return;
  if (event.key === 'ArrowRight') { stop(); app.player.step(1); renderFrame(); }
  if (event.key === 'ArrowLeft') { stop(); app.player.step(-1); renderFrame(); }
  if (event.key === ' ') { event.preventDefault(); play(); }
});

setTheme(stored('dds-theme') ?? 'light');
if (data.depth && ['beginner', 'developer', 'advanced'].includes(data.depth)) byId('mode').value = data.depth;
chooseLab();
