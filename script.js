// Инициализация Telegram Mini App
if (window.Telegram && window.Telegram.WebApp) {
  window.Telegram.WebApp.ready();
  window.Telegram.WebApp.expand();
}

function showPage(name) {
  document.querySelectorAll('.page').forEach(function(p) {
    p.classList.remove('active');
  });
  document.querySelectorAll('.nav-btn').forEach(function(b) {
    b.classList.remove('active');
  });
  document.getElementById('page-' + name).classList.add('active');
  event.currentTarget.classList.add('active');

  if (name === 'heroes') loadHeroesPage();
  if (name === 'patches') loadPatches();
}

let TOKEN = null;

async function getToken() {
  if (TOKEN) return TOKEN;
  const resp = await fetch('/api/token');
  const data = await resp.json();
  TOKEN = data.token;
  return TOKEN;
}

const heroPositions = {
  'antimage': [1], 'sven': [1], 'morphling': [1], 'phantom_lancer': [1],
  'faceless_void': [1], 'juggernaut': [1], 'luna': [1], 'drow_ranger': [1],
  'spectre': [1], 'medusa': [1], 'terrorblade': [1], 'phantom_assassin': [1],
  'troll_warlord': [1], 'ursa': [1], 'slark': [1], 'gyrocopter': [1],
  'naga_siren': [1], 'lifestealer': [1], 'bloodseeker': [1],
  'razor': [1,2,3], 'chaos_knight': [1,3], 'lone_druid': [1,2],
  'clinkz': [1,2], 'weaver': [1,2,4], 'monkey_king': [1,2,4],
  'sniper': [1,2,4], 'alchemist': [1,3,4], 'muerta': [1,2,4],
  'kez': [1,2], 'arc_warden': [1,2], 'templar_assassin': [1,2],
  'shadow_fiend': [1,2], 'riki': [1,2], 'broodmother': [1,2,3],
  'wraith_king': [1,3], 'dragon_knight': [1,2,3], 'marci': [1,2,3,4],
  'abaddon': [1,3,5], 'nature_prophet': [1,2,4], 'lina': [1,2,4],
  'meepo': [2], 'void_spirit': [2], 'ember_spirit': [2],
  'invoker': [2,4], 'death_prophet': [2,3], 'zeus': [2,4],
  'viper': [2,3], 'lycan': [2,3], 'visage': [2,3],
  'silencer': [2,4,5], 'pudge': [2,3,4], 'skywrath_mage': [2,4],
  'enchantress': [2,4], 'night_stalker': [2,3], 'pangolier': [2,3],
  'earth_spirit': [2,4], 'sand_king': [2,3], 'batrider': [2,3,4],
  'beastmaster': [1,2,3], 'primal_beast': [2,3], 'kunkka': [2,3],
  'rubick': [2,4], 'keeper_of_the_light': [2,4], 'winter_wyvern': [2,4,5],
  'phoenix': [2,3,4], 'earthshaker': [2,3,4], 'windranger': [2,3,4],
  'tiny': [2,4], 'leshrac': [2], 'puck': [2], 'queen_of_pain': [2],
  'storm_spirit': [2], 'tinker': [2], 'necrophos': [2],
  'huskar': [2], 'outworld_destroyer': [2],
  'axe': [3], 'tidehunter': [3], 'centaur_warrunner': [3],
  'magnus': [3], 'dark_seer': [3], 'bristleback': [3], 'mars': [3],
  'brewmaster': [3], 'legion_commander': [3], 'slardar': [3],
  'doom': [3], 'timbersaw': [3], 'dawnbreaker': [3], 'underlord': [3],
  'enigma': [3,4], 'elder_titan': [3,4], 'snapfire': [4],
  'spirit_breaker': [4], 'clockwerk': [4], 'nyx_assassin': [4],
  'bounty_hunter': [4], 'shadow_demon': [4], 'vengeful_spirit': [4],
  'mirana': [4], 'techies': [4], 'venomancer': [4],
  'dark_willow': [4], 'hoodwink': [4,5], 'lion': [4,5],
  'jakiro': [4,5], 'ogre_magi': [4,5], 'disruptor': [4,5],
  'tusk': [4,5], 'grimstroke': [4,5], 'io': [4,5],
  'ringmaster': [4,5], 'witch_doctor': [4,5], 'undying': [4,5],
  'bane': [4,5], 'dazzle': [4,5], 'warlock': [4,5],
  'shadow_shaman': [4,5], 'ancient_apparition': [4,5],
  'pugna': [4,5], 'largo': [3,4,5],
  'crystal_maiden': [5], 'lich': [5], 'omniknight': [5],
  'oracle': [5], 'chen': [5], 'treant_protector': [5],
};

const positionMap = {
  'Carry':     1,
  'Mid':       2,
  'Offlane':   3,
  'Soft supp': 4,
  'Hard supp': 5
};

const posNames = { 1: 'Carry', 2: 'Mid', 3: 'Offlane', 4: 'Soft supp', 5: 'Hard supp' };

let selectedRole = null;
let allHeroesCache = null;
let allItemsCache = null;
let heroesPageLoaded = false;

const roleBtns = document.querySelectorAll('.role-btn');

roleBtns.forEach(function(btn) {
  btn.addEventListener('click', function() {
    if (btn.classList.contains('active')) {
      btn.classList.remove('active');
      selectedRole = null;
    } else {
      roleBtns.forEach(function(b) { b.classList.remove('active'); });
      btn.classList.add('active');
      selectedRole = btn.textContent.trim();
    }
  });
});

async function fetchAllHeroes() {
  if (allHeroesCache) return allHeroesCache;
  const resp = await fetch('https://api.opendota.com/api/heroes');
  const heroes = await resp.json();
  const map = {};
  heroes.forEach(function(h) { map[h.id] = h; });
  allHeroesCache = map;
  return map;
}

async function fetchAllItems() {
  if (allItemsCache) return allItemsCache;
  const resp = await fetch('https://api.opendota.com/api/constants/items');
  const items = await resp.json();
  allItemsCache = items;
  return items;
}

async function loadHeroes() {
  const position = selectedRole ? positionMap[selectedRole] : null;
  const token = await getToken();

  const query = '{ heroStats { winMonth( bracketIds: [DIVINE, IMMORTAL] ' +
    (position ? 'positionIds: [POSITION_' + position + '] ' : '') +
    'take: 120 ) { heroId winCount matchCount } } }';

  const response = await fetch('https://api.stratz.com/graphql', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + token
    },
    body: JSON.stringify({ query })
  });

  const data = await response.json();
  const stats = data.data.heroStats.winMonth;
  const heroMap = await fetchAllHeroes();

  const merged = {};
  stats.forEach(function(s) {
    if (!merged[s.heroId]) {
      merged[s.heroId] = { heroId: s.heroId, winCount: 0, matchCount: 0 };
    }
    merged[s.heroId].winCount += s.winCount;
    merged[s.heroId].matchCount += s.matchCount;
  });

  const list = document.querySelector('.hero-list');
  list.innerHTML = '';

  Object.values(merged)
    .filter(function(s) { return s.matchCount > 50; })
    .sort(function(a, b) { return (b.winCount / b.matchCount) - (a.winCount / a.matchCount); })
    .forEach(function(s) {
      const hero = heroMap[s.heroId];
      if (!hero) return;
      const wr = ((s.winCount / s.matchCount) * 100).toFixed(1);
      const row = document.createElement('div');
      row.className = 'hero-row';
      row.innerHTML =
        '<img src="https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/heroes/icons/' +
        hero.name.replace('npc_dota_hero_', '') + '.png" class="hero-icon">' +
        '<div><div class="hero-name">' + hero.localized_name + '</div></div>' +
        '<div style="text-align:right;">' +
          '<div class="winrate">' + wr + '%</div>' +
          '<div style="font-size:11px; color:#666;">винрейт</div>' +
        '</div>';
      row.addEventListener('click', function() {
        showCounters(hero.id, hero.localized_name);
      });
      list.appendChild(row);
    });
}

loadHeroes();

const searchInput = document.querySelector('#search');
searchInput.addEventListener('input', function() {
  const query = searchInput.value.toLowerCase();
  document.querySelectorAll('#page-draft .hero-row').forEach(function(row) {
    const nameEl = row.querySelector('.hero-name');
    if (!nameEl) return;
    const name = nameEl.textContent.toLowerCase();
    row.style.display = name.includes(query) ? 'flex' : 'none';
  });
});

async function showCounters(heroId, heroName) {
  const targetPosition = selectedRole ? positionMap[selectedRole] : null;

  const matchupsResp = await fetch('https://api.opendota.com/api/heroes/' + heroId + '/matchups');
  const matchups = await matchupsResp.json();
  const heroMap = await fetchAllHeroes();
  const roleLabel = selectedRole ? 'позиция: ' + selectedRole : 'все позиции';

  const sorted = matchups
    .filter(function(m) {
      if (m.games_played < 20) return false;
      if (targetPosition) {
        const h = heroMap[m.hero_id];
        if (!h) return false;
        const hName = h.name.replace('npc_dota_hero_', '');
        const positions = heroPositions[hName];
        if (!positions) return false;
        if (!positions.includes(targetPosition)) return false;
      }
      return true;
    })
    .map(function(m) {
      return {
        id: m.hero_id,
        games: m.games_played,
        winrate: ((m.wins / m.games_played) * 100).toFixed(1)
      };
    })
    .sort(function(a, b) { return b.winrate - a.winrate; })
    .slice(0, 10);

  const list = document.querySelector('.hero-list');
  list.innerHTML =
    '<div style="padding: 12px 0; border-bottom: 1px solid #2a2d35;">' +
      '<button id="back-btn" style="background:transparent; border:1px solid #444; color:#ccc; padding:6px 14px; border-radius:6px; cursor:pointer;">← Назад</button>' +
      '<span style="color:#c8a84b; font-weight:600; margin-left:12px;">Контрпики для ' + heroName + '</span>' +
      '<div style="font-size:12px; color:#666; margin-top:4px;">' + roleLabel + '</div>' +
      '<input id="counter-search" placeholder="найти другого героя..." style="width:100%; margin-top:10px; padding:8px 10px; background:#1a1d24; border:1px solid #444; border-radius:6px; color:#e8e8e8; font-size:13px; outline:none;">' +
    '</div>';

  if (sorted.length === 0) {
    list.innerHTML += '<div style="padding:20px; color:#666; text-align:center;">Нет данных — попробуй другую позицию</div>';
  } else {
    sorted.forEach(function(m) {
      const hero = heroMap[m.id];
      if (!hero) return;
      const row = document.createElement('div');
      row.className = 'hero-row';
      row.innerHTML =
        '<img src="https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/heroes/icons/' +
        hero.name.replace('npc_dota_hero_', '') + '.png" class="hero-icon">' +
        '<div>' +
          '<div class="hero-name">' + hero.localized_name + '</div>' +
          '<div style="font-size:11px; color:#666;">' + m.games + ' игр</div>' +
        '</div>' +
        '<div style="text-align:right;">' +
          '<div class="winrate">' + m.winrate + '%</div>' +
          '<div style="font-size:11px; color:#666;">вин против ' + heroName + '</div>' +
        '</div>';
      list.appendChild(row);
    });
  }

  document.getElementById('back-btn').addEventListener('click', function() {
    loadHeroes();
  });

  document.getElementById('counter-search').addEventListener('input', function() {
    const query = this.value.toLowerCase();
    const allHeroes = Object.values(heroMap);
    const filtered = allHeroes.filter(function(h) {
      return h.localized_name.toLowerCase().includes(query);
    });
    if (query.length < 2) return;
    const firstMatch = filtered[0];
    if (firstMatch) {
      showCounters(firstMatch.id, firstMatch.localized_name);
    }
  });
}

async function loadHeroesPage() {
  if (heroesPageLoaded) return;
  heroesPageLoaded = true;

  const list = document.getElementById('heroes-list');
  list.innerHTML = '<div style="padding:20px; color:#666; text-align:center;">Загрузка тир-листа...</div>';

  const token = await getToken();
  const heroMap = await fetchAllHeroes();

  const positions = [1, 2, 3, 4, 5];

  const allStats = {};

  await Promise.all(positions.map(async function(pos) {
    const query = '{ heroStats { winMonth( bracketIds: [DIVINE, IMMORTAL] positionIds: [POSITION_' + pos + '] take: 120 ) { heroId winCount matchCount } } }';
    const resp = await fetch('https://api.stratz.com/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
      body: JSON.stringify({ query })
    });
    const data = await resp.json();
    data.data.heroStats.winMonth.forEach(function(s) {
      if (!allStats[s.heroId]) allStats[s.heroId] = {};
      if (!allStats[s.heroId][pos]) allStats[s.heroId][pos] = { winCount: 0, matchCount: 0 };
      allStats[s.heroId][pos].winCount += s.winCount;
      allStats[s.heroId][pos].matchCount += s.matchCount;
    });
  }));

  list.innerHTML = '';

  const searchHeroes = document.getElementById('search-heroes');
  searchHeroes.addEventListener('input', function() {
    const q = this.value.toLowerCase();
    list.querySelectorAll('.hero-row').forEach(function(row) {
      const name = row.querySelector('.hero-name');
      if (!name) return;
      row.style.display = name.textContent.toLowerCase().includes(q) ? 'flex' : 'none';
    });
  });

  const tierColors = { 'S': '#FFD700', 'A': '#c8a84b', 'B': '#888', 'C': '#555', 'D': '#3a3a3a' };

  positions.forEach(function(pos) {
    const section = document.createElement('div');
    section.className = 'pos-section';
    section.dataset.pos = pos;
    section.style.marginBottom = '24px';
    if (pos !== 1) section.style.display = 'none';

    const header = document.createElement('div');
    header.style.cssText = 'color:#c8a84b; font-weight:700; letter-spacing:2px; font-size:14px; margin:16px 0 8px; border-bottom:1px solid #2a2d35; padding:8px 6px 6px 6px;';
    header.textContent = 'POS ' + pos + ' — ' + posNames[pos];
    section.appendChild(header);

    const heroes = [];
    Object.entries(allStats).forEach(function(entry) {
      const heroId = entry[0];
      const stats = entry[1];
      if (!stats[pos] || stats[pos].matchCount < 50) return;
      const hero = heroMap[heroId];
      if (!hero) return;
      const heroName = hero.name.replace('npc_dota_hero_', '');
      const pos_list = heroPositions[heroName];
      if (!pos_list || !pos_list.includes(pos)) return;
      const wr = (stats[pos].winCount / stats[pos].matchCount) * 100;
      heroes.push({ hero, wr: wr.toFixed(1), matchCount: stats[pos].matchCount });
    });

    heroes.sort(function(a, b) { return b.wr - a.wr; });

    ['S', 'A', 'B', 'C', 'D'].forEach(function(tier) {
      const tierHeroes = heroes.filter(function(h) {
        const w = parseFloat(h.wr);
        if (tier === 'S') return w >= 56;
        if (tier === 'A') return w >= 53 && w < 56;
        if (tier === 'B') return w >= 50 && w < 53;
        if (tier === 'C') return w >= 47 && w < 50;
        if (tier === 'D') return w < 47;
      });

      if (tierHeroes.length === 0) return;

      const tierLabel = document.createElement('div');
      tierLabel.style.cssText = 'font-size:13px; font-weight:700; color:' + tierColors[tier] + '; margin:10px 0 4px; padding:4px 8px; background:' + tierColors[tier] + '22; border-radius:4px; display:inline-block;';
      tierLabel.textContent = tier + ' тир';
      section.appendChild(tierLabel);

      tierHeroes.forEach(function(h) {
        const row = document.createElement('div');
        row.className = 'hero-row';
        row.style.cursor = 'pointer';
        row.addEventListener('click', function() {
          showHeroPage(h.hero.id, h.hero.localized_name, pos);
        });
        row.innerHTML =
          '<img src="https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/heroes/icons/' +
          h.hero.name.replace('npc_dota_hero_', '') + '.png" class="hero-icon">' +
          '<div><div class="hero-name">' + h.hero.localized_name + '</div></div>' +
          '<div style="text-align:right;">' +
            '<div class="winrate" style="color:' + tierColors[tier] + '">' + h.wr + '%</div>' +
            '<div style="font-size:11px; color:#666;">винрейт</div>' +
          '</div>';
        section.appendChild(row);
      });
    });

    list.appendChild(section);
  });
}

async function loadPatches() {
  const container = document.getElementById('patches-list');
  if (container.children.length > 0) return;

  container.innerHTML = '<div style="padding:20px; color:#666; text-align:center;">Загрузка патчей...</div>';

  const patches = [
    {
      version: '7.41c',
      date: '07.05.2026',
      summary: 'Нерфы Batrider и Puck, Roshan остаётся закрытым. Valve продолжает балансировать мету после крупного патча 7.41.',
      url: 'https://www.dota2.com/patches/7.41c',
      isNew: true,
      heroCount: 18
    },
    {
      version: '7.41b',
      date: '08.04.2026',
      summary: 'Остановлено доминирование Meepo. Valve зафиксировала новую мету после удаления Facets.',
      url: 'https://www.dota2.com/patches/7.41b',
      isNew: false,
      heroCount: 24
    },
    {
      version: '7.41',
      date: '19.03.2026',
      summary: 'Крупный патч — удалены Facets, переработаны таланты героев, изменены механики нейтральных предметов.',
      url: 'https://www.dota2.com/patches/7.41',
      isNew: false,
      heroCount: 60
    }
  ];

  container.innerHTML = '';

  patches.forEach(function(patch) {
    const card = document.createElement('div');
    card.style.cssText = 'background:#1a1d24; border-radius:10px; padding:16px; margin-bottom:12px; border:1px solid #2a2d35; border-left:3px solid #c8a84b; position:relative;';

    const badge = patch.isNew ? '<span style="background:#c8a84b; color:#0e1117; font-size:10px; font-weight:700; padding:2px 7px; border-radius:4px; letter-spacing:1px; margin-left:8px;">НОВЫЙ</span>' : '';

    card.innerHTML =
      '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">' +
        '<div style="display:flex; align-items:center;">' +
          '<span style="color:#c8a84b; font-weight:700; font-size:16px;">Патч ' + patch.version + '</span>' +
          badge +
        '</div>' +
        '<span style="color:#666; font-size:12px;">' + patch.date + '</span>' +
      '</div>' +
      '<div style="color:#ccc; font-size:13px; line-height:1.6; margin-bottom:8px;">' + patch.summary + '</div>' +
      '<div style="color:#666; font-size:12px; margin-bottom:12px;">Изменено героев: <span style="color:#c8a84b;">' + patch.heroCount + '</span></div>' +
      '<a href="' + patch.url + '" target="_blank" style="color:#c8a84b; font-size:13px; text-decoration:none; border:1px solid #c8a84b; padding:4px 12px; border-radius:6px;">Полные ноты →</a>';

    container.appendChild(card);
  });
}

let currentTierPos = 1;

function filterTierByPos(pos, btn) {
  currentTierPos = pos;
  document.querySelectorAll('.tier-role-btn').forEach(function(b) {
    b.classList.remove('active');
  });
  btn.classList.add('active');

  const list = document.getElementById('heroes-list');
  list.querySelectorAll('.pos-section').forEach(function(s) {
    s.style.display = s.dataset.pos == pos ? 'block' : 'none';
  });
}

function buildItemSection(title, items, itemsData, color) {
  if (!items || items.length === 0) return '';
  let html = '<div style="margin-bottom:16px;">' +
    (title ? '<div style="font-size:12px; font-weight:700; color:' + color + '; letter-spacing:1px; margin-bottom:8px; text-transform:uppercase;">' + title + '</div>' : '') +
    '<div style="display:flex; flex-wrap:wrap; gap:8px;">';

  items.forEach(function(item) {
    const itemData = itemsData[item.item_name];
    if (!itemData) return;
    const imgUrl = 'https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/items/' + item.item_name.replace('item_', '') + '.png';
    html +=
      '<div style="text-align:center; width:52px;">' +
        '<img src="' + imgUrl + '" style="width:48px; height:36px; border-radius:4px; border:1px solid #333;" title="' + (itemData.dname || item.item_name) + '">' +
        '<div style="font-size:9px; color:#888; margin-top:2px; overflow:hidden; white-space:nowrap; text-overflow:ellipsis;">' + (itemData.dname || '') + '</div>' +
      '</div>';
  });

  html += '</div></div>';
  return html;
}

async function showHeroPage(heroId, heroName, position) {
  const list = document.getElementById('heroes-list');
  const searchHeroes = document.getElementById('search-heroes');
  searchHeroes.style.display = 'none';
  document.querySelector('.tier-roles').style.display = 'none';

  list.innerHTML = '<div style="padding:20px; color:#666; text-align:center;">Загрузка...</div>';

  const heroMap = await fetchAllHeroes();
  const hero = heroMap[heroId];
  const heroSlug = hero.name.replace('npc_dota_hero_', '');

  const [matchupsResp, itemsResp, itemDataResp, itemConstResp] = await Promise.all([
    fetch('https://api.opendota.com/api/heroes/' + heroId + '/matchups'),
    fetch('https://api.opendota.com/api/heroes/' + heroId + '/itemPopularity'),
    fetchAllItems(),
    fetch('https://api.opendota.com/api/constants/item_ids')
  ]);

  const matchups = await matchupsResp.json();
  const itemPop = await itemsResp.json();
  const itemsData = itemDataResp;
  const itemIds = await itemConstResp.json();

  function parseItems(obj, limit) {
    if (!obj) return [];
    return Object.entries(obj)
      .map(function(e) {
        return { item_name: itemIds[e[0]], count: e[1] };
      })
      .filter(function(i) { return i.item_name; })
      .sort(function(a, b) { return b.count - a.count; })
      .slice(0, limit);
  }

  const startItems = parseItems(itemPop.start_game_items, 6);
  const midItems = parseItems(itemPop.mid_game_items, 10);
  const midNames = midItems.map(function(i) { return i.item_name; });
  const lateItems = parseItems(itemPop.late_game_items, 20).filter(function(i) {
    return !midNames.includes(i.item_name);
  }).slice(0, 10);
  const lateNames = lateItems.map(function(i) { return i.item_name; });
  const situational = parseItems(itemPop.late_game_items, 40).filter(function(i) {
    return !midNames.includes(i.item_name) && !lateNames.includes(i.item_name);
  }).slice(0, 10);

  // Фильтруем матчапы по позиции если передана
  function filterByPos(arr, pos) {
    if (!pos) return arr;
    return arr.filter(function(m) {
      const h = heroMap[m.hero_id || m.id];
      if (!h) return false;
      const hName = h.name.replace('npc_dota_hero_', '');
      const positions = heroPositions[hName];
      return positions && positions.includes(pos);
    });
  }

  const posLabel = position ? ' · ' + posNames[position] : '';

  const bad_against = filterByPos(matchups.filter(function(m) { return m.games_played >= 100; }), position)
    .map(function(m) { return { id: m.hero_id, games: m.games_played, winrate: ((m.wins / m.games_played) * 100).toFixed(1) }; })
    .sort(function(a, b) { return a.winrate - b.winrate; })
    .slice(0, 5);

  const good_against = filterByPos(matchups.filter(function(m) { return m.games_played >= 100; }), position)
    .map(function(m) { return { id: m.hero_id, games: m.games_played, winrate: ((m.wins / m.games_played) * 100).toFixed(1) }; })
    .sort(function(a, b) { return b.winrate - a.winrate; })
    .slice(0, 5);

  const synergies = matchups
    .filter(function(m) { return m.games_played >= 100; })
    .map(function(m) { return { id: m.hero_id, games: m.games_played, winrate: ((m.wins / m.games_played) * 100).toFixed(1) }; })
    .sort(function(a, b) { return b.winrate - a.winrate; })
    .slice(0, 5);

  list.innerHTML =
    '<div style="padding:12px 0; border-bottom:1px solid #2a2d35; margin-bottom:16px;">' +
      '<button id="hero-back-btn" style="background:transparent; border:1px solid #444; color:#ccc; padding:6px 14px; border-radius:6px; cursor:pointer;">← Назад</button>' +
    '</div>' +

    '<div style="display:flex; align-items:center; gap:16px; margin-bottom:20px;">' +
      '<img src="https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/heroes/icons/' + heroSlug + '.png" style="width:64px; height:64px; border-radius:10px; border:2px solid #c8a84b;">' +
      '<div>' +
        '<div style="font-size:20px; font-weight:700; color:#c8a84b; letter-spacing:1px;">' + heroName + '</div>' +
        '<div style="font-size:12px; color:#666; margin-top:4px;">Divine / Immortal' + posLabel + '</div>' +
      '</div>' +
    '</div>' +

    '<div style="background:#1a1d24; border-radius:10px; padding:14px; margin-bottom:20px;">' +
      '<div style="font-size:13px; font-weight:700; color:#c8a84b; letter-spacing:1px; margin-bottom:12px; text-transform:uppercase;">Сборка</div>' +
      buildItemSection('Старт', startItems, itemsData, '#888') +
      buildItemSection('Середина игры', midItems, itemsData, '#c8a84b') +
      buildItemSection('Лейт', lateItems, itemsData, '#FFD700') +
      '<div style="margin-top:8px;">' +
        '<button id="situational-toggle" style="background:transparent; border:1px solid #444; color:#888; padding:5px 12px; border-radius:6px; cursor:pointer; font-size:12px;">Ситуативные ▼</button>' +
        '<div id="situational-items" style="display:none; margin-top:10px;">' +
          buildItemSection('', situational, itemsData, '#666') +
        '</div>' +
      '</div>' +
    '</div>' +

    '<div style="margin-bottom:20px;">' +
      '<div style="font-size:13px; font-weight:700; color:#c8a84b; letter-spacing:1px; margin-bottom:8px; text-transform:uppercase;">Синергии</div>' +
      '<div id="synergy-list"></div>' +
    '</div>' +

    '<div style="margin-bottom:20px;">' +
      '<div style="font-size:13px; font-weight:700; color:#4caf50; letter-spacing:1px; margin-bottom:8px; text-transform:uppercase;">Хорош против</div>' +
      '<div id="good-against-list"></div>' +
    '</div>' +

    '<div style="margin-bottom:20px;">' +
      '<div style="font-size:13px; font-weight:700; color:#e57373; letter-spacing:1px; margin-bottom:8px; text-transform:uppercase;">Слабее против</div>' +
      '<div id="bad-against-list"></div>' +
    '</div>';

  document.getElementById('situational-toggle').addEventListener('click', function() {
    const el = document.getElementById('situational-items');
    const isHidden = el.style.display === 'none';
    el.style.display = isHidden ? 'block' : 'none';
    this.textContent = isHidden ? 'Ситуативные ▲' : 'Ситуативные ▼';
  });

  function buildRows(containerId, heroes, label, color) {
    const container = document.getElementById(containerId);
    heroes.forEach(function(m) {
      const h = heroMap[m.id];
      if (!h) return;
      const row = document.createElement('div');
      row.className = 'hero-row';
      row.innerHTML =
        '<img src="https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/heroes/icons/' +
        h.name.replace('npc_dota_hero_', '') + '.png" class="hero-icon">' +
        '<div><div class="hero-name">' + h.localized_name + '</div></div>' +
        '<div style="text-align:right;">' +
          '<div style="color:' + color + '; font-weight:500;">' + m.winrate + '%</div>' +
          '<div style="font-size:11px; color:#666;">' + label + '</div>' +
        '</div>';
      container.appendChild(row);
    });
  }

  buildRows('synergy-list', synergies, 'с союзником', '#c8a84b');
  buildRows('good-against-list', good_against, 'побед', '#4caf50');
  buildRows('bad-against-list', bad_against, 'побед', '#e57373');

  document.getElementById('hero-back-btn').addEventListener('click', function() {
    searchHeroes.style.display = 'block';
    document.querySelector('.tier-roles').style.display = 'flex';
    heroesPageLoaded = false;
    loadHeroesPage();
  });
}

