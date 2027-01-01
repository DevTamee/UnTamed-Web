const nations = {
  snow:   { name: 'Snow Nation',   color: '#59a9e0' },
  plains: { name: 'Plains Nation', color: '#4caf50' },
  desert: { name: 'Desert Nation', color: '#e0a030' },
  jungle: { name: 'Jungle Nation', color: '#2e9e57' }
};
let players = [];

function create(parent, tag, className, text = '') {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  parent.appendChild(element);
  return element;
}

function addGroup(panel, title, members, isLeader) {
  if (members.length === 0) return;
  create(panel, 'p', 'group', title);
  const list = create(panel, 'div', 'citizens');
  for (const player of members) {
    const chip = create(list, 'span', isLeader ? 'citizen ruler' : 'citizen');
    const head = create(chip, 'img', '');
    const skin = player.ign.startsWith('.') || player.ign.includes(' ') ? 'MHF_Steve' : player.ign;
    head.src = `https://mc-heads.net/avatar/${encodeURIComponent(skin)}/56`;
    head.alt = '';
    head.loading = 'lazy';
    create(chip, 'span', '', player.ign);
  }
}

function render() {
  const map = document.getElementById('map');
  const grid = document.getElementById('nations');
  const query = document.getElementById('search').value.trim().toLowerCase();
  map.textContent = '';
  grid.textContent = '';

  for (const [key, nation] of Object.entries(nations)) {
    const everyone = players.filter((player) => player.nation === key);
    const shown = everyone.filter((player) => player.ign.toLowerCase().includes(query));

    const territory = create(map, 'a', 'territory', nation.name);
    territory.href = `#${key}`;
    territory.style.backgroundImage = `url(${key}.jpg)`;
    create(territory, 'small', '', `${everyone.length} citizens`);

    if (query && shown.length === 0) continue;
    const panel = create(grid, 'section', 'leaderboard');
    panel.id = key;
    panel.style.setProperty('--nation', nation.color);
    panel.style.borderTopColor = nation.color;
    create(panel, 'h2', '', `${nation.name} (${everyone.length})`);
    addGroup(panel, 'Leader', shown.filter((player) => player.leader), true);
    addGroup(panel, 'Citizens', shown.filter((player) => !player.leader), false);
    if (everyone.length === 0) create(panel, 'p', '', 'To be announced');
  }

  if (grid.children.length === 0) create(grid, 'p', 'citizen', 'No citizen found');
}

async function load() {
  const summary = document.getElementById('summary');
  try {
    // Reuse the web app URL already set in script.js
    const source = await (await fetch('script.js')).text();
    const match = source.match(/API_URL\s*=\s*['"]([^'"]+)['"]/);
    if (match === null) throw new Error('No API URL');
    const data = await (await fetch(`${match[1]}?view=nations`, { signal: AbortSignal.timeout(20000) })).json();
    // An old deployment has no nation field
    players = data.players.filter((player) => nations[player.nation]);
    summary.textContent = players.length ? `Total in final nations: ${players.length}` : 'Final teams are not announced yet';
  } catch (error) {
    summary.textContent = 'Could not load the nations. Refresh to try again.';
  }
  render();
}

document.getElementById('search').addEventListener('input', render);
render();
load();
