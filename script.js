// Paste your Google Apps Script web app URL here (see SETUP.md)
const API_URL = 'https://script.google.com/macros/u/2/s/AKfycbxrhpTq59Ac7Td6ks5oZoOWgnPzAKUVVNomzCrwSKP0d5ab_2nVQQCDbMA0taSHipQC/exec';

const biomes = {
  snow:   { label: 'Snow',   color: '#59a9e0' },
  plains: { label: 'Plains', color: '#4caf50' },
  desert: { label: 'Desert', color: '#e0a030' },
  jungle: { label: 'Jungle', color: '#2e9e57' }
};

const byId = (id) => document.getElementById(id);
const form = byId('nationForm');
const button = document.querySelector('.submit-btn');
const cards = document.querySelectorAll('.biome-card');
let players = [];
let selectedBiome = null;

function setStatus(message, type = '') {
  byId('status').textContent = message;
  byId('status').className = type;
}

function selectBiome(biome) {
  selectedBiome = biome;
  cards.forEach((card) => {
    const active = card.dataset.biome === biome;
    card.classList.toggle('selected', active);
    card.setAttribute('aria-pressed', active);
  });
}

function addRow(list, className, text) {
  const element = document.createElement('span');
  element.className = className;
  element.textContent = text;
  list.appendChild(element);
  return element;
}

function render() {
  byId('total').textContent = players.length;
  byId('counts').textContent = Object.entries(biomes)
    .map(([key, biome]) => `${biome.label}: ${players.filter((player) => player.biome === key).length}`)
    .join(', ');

  const query = byId('search').value.trim().toLowerCase();
  const shown = players.filter((player) => player.ign.toLowerCase().includes(query));
  const list = byId('playerList');
  list.textContent = '';

  if (shown.length === 0) {
    const item = document.createElement('li');
    item.className = 'empty';
    item.textContent = query ? 'No player found' : 'No players registered yet';
    list.appendChild(item);
    return;
  }

  for (const player of shown) {
    const biome = biomes[player.biome];
    if (!biome) continue;
    const item = document.createElement('li');
    const info = addRow(item, 'player-info', '');
    addRow(info, 'player-swatch', '').style.background = biome.color;
    addRow(info, 'player-name', player.ign);
    addRow(info, 'player-biome', biome.label);
    list.appendChild(item);
  }
}

async function callApi(options) {
  const response = await fetch(API_URL, options);
  if (!response.ok) throw new Error('Request failed');
  const data = await response.json();
  if (data.error) throw new Error(data.error);
  players = data.players;
  render();
}

async function load() {
  try {
    await callApi();
  } catch (error) {
    byId('total').textContent = '?';
    setStatus('Could not load players. Refresh to try again.', 'error');
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const ign = byId('ign').value.trim();
  const discord = byId('discordTag').value.trim().replace(/^@/, '');

  if (!/^\.?[A-Za-z0-9_ ]{3,16}$/.test(ign)) return setStatus('Enter a valid Minecraft username.', 'error');
  if (!/^([a-z0-9_.]{2,32}|[^=+\-@#][^#]{1,31}#\d{4})$/i.test(discord)) return setStatus('Enter your Discord username.', 'error');
  if (!selectedBiome) return setStatus('Pick a biome.', 'error');

  button.disabled = true;
  setStatus('Registering…');
  try {
    await callApi({
      method: 'POST',
      body: JSON.stringify({ ign, discord, biome: selectedBiome, website: byId('website').value })
    });
    form.reset();
    selectBiome(null);
    setStatus(`${ign} is registered.`, 'ok');
  } catch (error) {
    setStatus(error.message === 'duplicate' ? 'That username or Discord is already registered.' : 'Registration failed. Try again.', 'error');
  } finally {
    button.disabled = false;
  }
});

cards.forEach((card) => card.addEventListener('click', () => selectBiome(card.dataset.biome)));
byId('search').addEventListener('input', render);

if (API_URL) {
  load();
} else {
  byId('total').textContent = '?';
  button.disabled = true;
  setStatus('Registration is not connected yet.', 'error');
}
