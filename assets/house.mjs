/* Small, local enhancements. The collection and every destination work without JS. */
import {appGroups} from './app-directory.mjs';
const suggestions = {
  insight: {
    caption: 'Three ways to look more closely at present experience.',
    items: [
      ['I-Sense Observatory', 'Observe the felt sense of being me.', '/i-sense_observatory/'],
      ['Sota Haiku', 'One poem and room to sit.', '/sota_haiku/'],
      ['Unfabricate', 'A companion for direct practice.', '/unfabricate/']
    ]
  },
  steadiness: {
    caption: 'Three invitations for a little more space.',
    items: [
      ['Tone Steady', 'A pause before responding.', '/tone-steady/try/#steady-instrument'],
      ['Tone Recall', 'Return to a tone you choose.', '/tone/try/#instrument'],
      ['Tone Sovereign', 'A practice for meeting the moment deliberately.', '/tone_sovereign/']
    ]
  },
  quiet: {
    caption: 'A poem, a sitting practice, or direct observation.',
    items: [
      ['Sota Haiku', 'One poem, an optional voice, and room to sit.', '/sota_haiku/'],
      ['Sota', 'Sitting, noting and a companion for your practice.', '/sota/'],
      ['Unfabricate', 'A sutta-based companion for direct practice.', '/unfabricate/']
    ]
  },
  begin: {
    caption: 'Study support and small steps for getting started.',
    items: [
      ['Northstar', 'A calmer study companion for neurodivergent students.', '/northstar/'],
      ['Spark', 'Find a first step when starting feels hard.', '/spark/'],
      ['Clear Path', 'Clarify the task and what comes next.', '/clear-path/']
    ]
  },
  explore: {
    caption: 'Follow curiosity through sound, light and play.',
    items: [
      ['Tone Loom', 'Weave patterns of sound and light.', '/tone_loom/'],
      ['I-Sense Observatory', 'Observe the felt sense of being me.', '/i-sense_observatory/'],
      ['Catastic!', 'Create and save cats in a playful studio.', '/catastic/']
    ]
  },
  story: {
    caption: 'Stories with room for your own pace and interpretation.',
    items: [
      ['THE LOCK', 'Some doors open only when forgetting stops.', '/tone_sovereign/?open=book&lang=en&series=specials&issue=1'],
      ['ONE GONG', 'An interactive comic about one ordinary moment.', '/tone_comics/one-gong/?lang=en'],
      ['Tone Comics', 'Explore the full library in English or Spanish.', '/tone_comics/']
    ]
  }
};

const needControls = document.querySelector('[data-need-controls]');
const recommendations = document.querySelector('[data-recommendations]');
const needResults = document.querySelector('#need-results');
const previews = {
  insight: ['/assets/house/previews/insight.webp', 1100, 760, 'I-Sense Observatory’s first direct-observation question and Quick Map location choices.', 'I-Sense Observatory · look a little closer'],
  steadiness: ['/assets/house/previews/steady.webp', 351, 760, 'Tone Steady’s real breathing interface.', 'Tone Steady · a pause before responding'],
  quiet: ['/assets/house/previews/haiku.webp', 1100, 760, 'Sota Haiku’s real poem and sitting interface.', 'Sota Haiku · poetry and room to sit'],
  begin: ['/assets/house/previews/northstar.webp', 1100, 760, 'Northstar’s real study companion and starting points.', 'Northstar · study support, your way'],
  explore: ['/assets/house/previews/loom.webp', 1100, 760, 'Tone Loom’s real sound and light interface.', 'Tone Loom · follow a little curiosity'],
  story: ['/tone_sovereign/assets/comics/shelves/ink-v4/en/specials-1.webp', 360, 540, 'The original cover of THE LOCK.', 'THE LOCK · an illustrated story']
};
if (needControls && recommendations && needResults) {
  const choose = (key, announce = true) => {
    const suggestion = suggestions[key];
    if (!suggestion) return;
    const fragment = document.createDocumentFragment();
    for (const [name, description, href] of suggestion.items) {
      const link = document.createElement('a');
      link.className = 'house-recommendation';
      link.href = href;
      const title = document.createElement('h3');
      title.textContent = name;
      const text = document.createElement('p');
      text.textContent = description;
      const arrow = document.createElement('span');
      arrow.textContent = '↗';
      arrow.setAttribute('aria-hidden', 'true');
      link.append(title, text, arrow);
      fragment.append(link);
    }
    recommendations.replaceChildren(fragment);
    const [src, width, height, alt, caption] = previews[key];
    const previewLink = document.createElement('a');
    previewLink.href = suggestion.items[0][2];
    const image = document.createElement('img');
    Object.assign(image, { src, width, height, alt, decoding: 'async' });
    previewLink.append(image);
    const previewCaption = document.createElement('figcaption');
    previewCaption.textContent = caption;
    document.querySelector('[data-need-preview]').replaceChildren(previewLink, previewCaption);
    document.querySelector('[data-need-caption]').textContent = suggestion.caption;
    for (const button of needControls.querySelectorAll('[data-need]')) {
      button.setAttribute('aria-pressed', String(button.dataset.need === key));
    }
    if (announce) document.querySelector('[data-need-announcement]').textContent = `${suggestion.caption} Three suggestions: ${suggestion.items.map(item => item[0]).join(', ')}.`;
  };
  choose('steadiness', false);
  needControls.hidden = false;
  needResults.hidden = false;
  document.querySelector('[data-need-fallback]').hidden = true;
  needControls.addEventListener('click', event => {
    const button = event.target.closest('[data-need]');
    if (button) choose(button.dataset.need);
  });
}

const indexTools = document.querySelector('[data-index-tools]');
if (indexTools) {
  const search = document.querySelector('#app-search');
  const purpose = document.querySelector('#app-group');
  const status = document.querySelector('#app-status');
  const groups = [...document.querySelectorAll('.house-directory .cn-directory-group')];
  const entries = [...document.querySelectorAll('.house-directory .cn-app-list > li')];
  const groupNames = { 'tone-apps': 'practice', 'sota-family': 'quiet', 'study-support': 'workshop', experiments: 'explore', 'other-work': 'other' };
  const normalize = value => value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  const records = entries.map(entry => {
    entry.dataset.indexEntry = '';
    entry.dataset.group ||= groupNames[entry.closest('section').id];
    const href = entry.querySelector('a')?.getAttribute('href');
    entry.dataset.status ||= appGroups.flatMap(group => group.apps).find(app => app.href === href)?.status || 'available';
    return { entry, group: entry.dataset.group, status: entry.dataset.status, text: normalize(entry.textContent) };
  });
  const count = document.querySelector('[data-index-count]');
  const empty = document.querySelector('[data-index-empty]');
  const clear = document.querySelector('[data-index-clear]');
  const applyFilters = () => {
    const terms = normalize(search.value).split(' ').filter(Boolean);
    let visible = 0;
    for (const record of records) {
      const show = terms.every(term => record.text.includes(term)) && (purpose.value === 'all' || record.group === purpose.value) && (status.value === 'all' || record.status === status.value);
      record.entry.hidden = !show;
      if (show) visible++;
    }
    for (const group of groups) group.hidden = ![...group.querySelectorAll('li')].some(entry => !entry.hidden);
    count.textContent = `${visible} of ${entries.length} instruments and availability notes`;
    empty.hidden = visible !== 0;
    clear.hidden = !search.value && purpose.value === 'all' && status.value === 'all';
  };
  const reset = (focus = false) => {
    search.value = '';
    purpose.value = 'all';
    status.value = 'all';
    applyFilters();
    if (focus) search.focus();
  };
  search.addEventListener('input', applyFilters);
  purpose.addEventListener('change', applyFilters);
  status.addEventListener('change', applyFilters);
  indexTools.addEventListener('submit', event => event.preventDefault());
  clear.addEventListener('click', () => reset(true));
  document.querySelector('[data-index-reset]').addEventListener('click', () => reset(true));
  const restoreGroup = hash => {
    let id;
    try { id = decodeURIComponent(hash.replace(/^#/, '')); } catch { return; }
    if (groupNames[id]) reset();
  };
  // A named destination stays reachable even after narrowing the index.
  document.addEventListener('click', event => {
    const anchor = event.target.closest('a[href^="#"]');
    if (anchor) restoreGroup(anchor.hash);
  });
  window.addEventListener('hashchange', () => restoreGroup(location.hash));
  indexTools.hidden = false;
  applyFilters();
}
