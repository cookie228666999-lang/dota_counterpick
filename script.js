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

let selectedRole = null;
let allHeroesCache = null;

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
  document.querySelectorAll('.hero-row').forEach(function(row) {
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