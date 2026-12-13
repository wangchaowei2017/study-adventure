// ============================================================
// 小勇士学科大冒险 - 核心 RPG 战斗、装备、音效与存档系统
// ============================================================

const SAVE_KEY = 'study_adventure_save_v1';

const ZONES = [
  '青青草原', '智慧森林', '算术峡谷', '诗意云海',
  '星语城堡', '魔法雪原', '黄金沙漠', '星辰之巅'
];

const HERO_TITLES = [
  { minLv: 1,  title: '见习小勇士' },
  { minLv: 3,  title: '勤学小骑士' },
  { minLv: 6,  title: '智慧剑士' },
  { minLv: 10, title: '学霸魔导师' },
  { minLv: 15, title: '黄金圣骑士' },
  { minLv: 22, title: '传奇大贤者' }
];

const RARITIES = [
  { id: 'common',    name: '普通', mult: 1.0,  color: '#64748b' },
  { id: 'uncommon',  name: '精良', mult: 1.3,  color: '#16a34a' },
  { id: 'rare',      name: '稀有', mult: 1.65, color: '#2563eb' },
  { id: 'epic',      name: '史诗', mult: 2.15, color: '#9333ea' },
  { id: 'legendary', name: '传说', mult: 2.8,  color: '#ea580c' }
];

const SLOT_META = {
  weapon:    { label: '武器', icon: '🗡️', subjectTag: '数学主产' },
  armor:     { label: '护甲', icon: '🛡️', subjectTag: '英语主产' },
  accessory: { label: '法宝', icon: '🔮', subjectTag: '语文主产' },
  boots:     { label: '战靴', icon: '🥾', subjectTag: '全科掉落' }
};

const GEAR_NAMES = {
  weapon:    ['口诀木剑', '算力铁剑', '几何利刃', '九九神杖', '奥数圣剑', '星辰算盘刃'],
  armor:     ['字母布衣', '拼读皮甲', '星语锁甲', '皇家英语铠', '极光守护甲', '苍穹圣盾甲'],
  accessory: ['墨韵书签', '古诗香囊', '文曲玉佩', '成语灵珠', '锦绣乾坤镜', '太白诗仙印'],
  boots:     ['轻风草鞋', '疾行皮靴', '飞翼战靴', '踏云神靴', '极速星辰靴', '神行光翼靴']
};

const MONSTER_TEMPLATES = [
  { name: '迷糊史莱姆', type: 'slime',  color: '#22c55e', accent: '#86efac' },
  { name: '粗心小恶魔', type: 'imp',    color: '#ef4444', accent: '#fca5a5' },
  { name: '忘词小幽灵', type: 'ghost',  color: '#8b5cf6', accent: '#ddd6fe' },
  { name: '算错石头人', type: 'golem',  color: '#f59e0b', accent: '#fde68a' },
  { name: '错别字怪兽', type: 'imp',    color: '#ec4899', accent: '#fbcfe8' }
];

const BOSS_TEMPLATES = [
  { name: '糊涂算术巨龙', type: 'boss', color: '#dc2626', accent: '#fbbf24' },
  { name: '错别字魔王',   type: 'boss', color: '#7c3aed', accent: '#f472b6' },
  { name: '忘词幽灵领主', type: 'boss', color: '#0f766e', accent: '#5eead4' },
  { name: '混沌学渣大王', type: 'boss', color: '#b45309', accent: '#fde047' }
];

// ============================================================
// 音效与背景音乐接口（由 audio.js 中的 SoundEngine 提供）
// ============================================================
function playTone(type, opts) {
  if (window.SoundEngine) {
    window.SoundEngine.playSfx(type, opts);
  }
}

// ============================================================
// 默认存档与状态
// ============================================================
function createStarterGear() {
  return {
    weapon: {
      slot: 'weapon', name: '新手木剑', rarity: 'common', enhance: 0, stage: 1,
      stats: { atk: 8, crit: 3 }
    },
    armor: {
      slot: 'armor', name: '布衣短甲', rarity: 'common', enhance: 0, stage: 1,
      stats: { hp: 20, def: 3 }
    },
    accessory: {
      slot: 'accessory', name: '幸运纸鹤', rarity: 'common', enhance: 0, stage: 1,
      stats: { crit: 4, heal: 3 }
    },
    boots: {
      slot: 'boots', name: '轻便布鞋', rarity: 'common', enhance: 0, stage: 1,
      stats: { dodge: 4, atk: 2 }
    }
  };
}

function createDefaultState() {
  return {
    grade: 'g2_1',       // 默认二年级上
    subject: 'all',      // 默认全科
    stage: 1,
    bestStage: 1,
    level: 1,
    exp: 0,
    coins: 30,
    combo: 0,
    ultCharge: 0,
    heroHp: 120,
    equipped: createStarterGear(),
    mistakes: [],
    soundOn: true,
    bgmOn: true
  };
}

let state = loadState();
let currentEnemy = null;
let currentQuestion = null;
let pendingLoot = null;
let upgradeSlotKey = null;
let questionLocked = false;
let hintUsedOnCurrent = false;

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    const def = createDefaultState();
    return {
      ...def,
      ...parsed,
      equipped: { ...def.equipped, ...(parsed.equipped || {}) },
      mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : []
    };
  } catch (e) {
    return createDefaultState();
  }
}

function saveState() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch (e) { /* ignore */ }
}

// ============================================================
// 角色属性计算
// ============================================================
function getExpNeeded(lv) {
  return Math.floor(45 + lv * 25 + lv * lv * 5);
}

function getHeroStats() {
  const baseAtk = 14 + (state.level - 1) * 4;
  const baseHp = 100 + (state.level - 1) * 18;
  const baseDef = 3 + Math.floor((state.level - 1) * 1.5);
  const baseCrit = 8;
  const baseHeal = 3 + Math.floor(state.level * 0.6);
  const baseDodge = 4;

  let atk = baseAtk, hp = baseHp, def = baseDef, crit = baseCrit, heal = baseHeal, dodge = baseDodge;

  Object.values(state.equipped).forEach(item => {
    if (!item || !item.stats) return;
    const boost = 1 + (item.enhance || 0) * 0.18;
    atk += Math.round((item.stats.atk || 0) * boost);
    hp += Math.round((item.stats.hp || 0) * boost);
    def += Math.round((item.stats.def || 0) * boost);
    crit += Math.round((item.stats.crit || 0) * boost);
    heal += Math.round((item.stats.heal || 0) * boost);
    dodge += Math.round((item.stats.dodge || 0) * boost);
  });

  return {
    atk,
    maxHp: hp,
    def,
    crit: Math.min(75, crit),
    heal,
    dodge: Math.min(55, dodge)
  };
}

function getHeroTitle(lv) {
  let t = HERO_TITLES[0].title;
  for (const h of HERO_TITLES) {
    if (lv >= h.minLv) t = h.title;
  }
  return t;
}

// ============================================================
// SVG 角色与怪物绘制（可爱卡通风，无外部图片依赖）
// ============================================================
function renderHeroSVG() {
  const wRarity = state.equipped.weapon ? state.equipped.weapon.rarity : 'common';
  const rObj = RARITIES.find(r => r.id === wRarity) || RARITIES[0];
  const swordColor = rObj.color;
  const aura = wRarity === 'legendary' || wRarity === 'epic'
    ? `<circle class="hero-aura" cx="60" cy="62" r="46" fill="${swordColor}" opacity="0.18"/>`
    : '';

  return `
    <svg class="hero-svg" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <!-- 地面投影 -->
      <ellipse class="svg-shadow hero-shadow" cx="57" cy="105" rx="28" ry="6" fill="#0f172a" opacity="0.18"/>
      ${aura}
      <g class="hero-body-group">
        <!-- 披风 -->
        <g class="hero-cape">
          <path d="M34 58 L20 100 L52 94 Z" fill="#ef4444"/>
        </g>
        <!-- 身体 -->
        <rect x="40" y="58" width="34" height="36" rx="12" fill="#3b82f6" stroke="#1e3a8a" stroke-width="3"/>
        <!-- 胸甲徽章 -->
        <circle cx="57" cy="74" r="7" fill="#facc15"/>
        <!-- 头部 -->
        <circle cx="57" cy="40" r="21" fill="#fde68a" stroke="#92400e" stroke-width="3"/>
        <!-- 头盔 -->
        <path d="M35 37 C35 18, 79 18, 79 37 Z" fill="#60a5fa" stroke="#1e3a8a" stroke-width="3"/>
        <polygon points="57,12 63,24 51,24" fill="#f59e0b"/>
        <!-- 眼睛（带眨眼动效） -->
        <g class="hero-eyes">
          <circle cx="50" cy="42" r="3" fill="#1e293b"/>
          <circle cx="64" cy="42" r="3" fill="#1e293b"/>
        </g>
        <path d="M52 50 Q57 54 62 50" stroke="#92400e" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <!-- 武器（剑，带待机轻晃） -->
        <g class="hero-sword">
          <g transform="translate(80, 42) rotate(18)">
            <rect x="0" y="-20" width="8" height="38" rx="3" fill="${swordColor}" stroke="#1e293b" stroke-width="2"/>
            <rect x="-6" y="16" width="20" height="6" rx="2" fill="#f59e0b" stroke="#1e293b" stroke-width="2"/>
            <rect x="1" y="22" width="6" height="10" rx="2" fill="#78350f"/>
          </g>
        </g>
        <!-- 盾牌 -->
        <g class="hero-shield">
          <path d="M26 62 L44 62 L44 79 C44 88 35 93 35 93 C35 93 26 88 26 79 Z" fill="#fbbf24" stroke="#92400e" stroke-width="2.5"/>
        </g>
      </g>
    </svg>
  `;
}

function renderMonsterSVG(tpl) {
  if (tpl.type === 'slime') {
    return `
      <svg class="monster-svg monster-slime" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
        <ellipse class="svg-shadow slime-shadow" cx="60" cy="104" rx="36" ry="7" fill="#0f172a" opacity="0.18"/>
        <g class="monster-body">
          <path d="M20 88 C20 40, 100 40, 100 88 C100 100, 20 100, 20 88 Z" fill="${tpl.color}" stroke="#14532d" stroke-width="3"/>
          <ellipse cx="44" cy="60" rx="10" ry="6" fill="${tpl.accent}" opacity="0.7"/>
          <g class="monster-eyes">
            <circle cx="46" cy="74" r="5" fill="#0f172a"/>
            <circle cx="74" cy="74" r="5" fill="#0f172a"/>
            <circle cx="48" cy="72" r="2" fill="#fff"/>
            <circle cx="76" cy="72" r="2" fill="#fff"/>
          </g>
          <path d="M52 84 Q60 90 68 84" stroke="#0f172a" stroke-width="3" fill="none" stroke-linecap="round"/>
        </g>
      </svg>`;
  }
  if (tpl.type === 'ghost') {
    return `
      <svg class="monster-svg monster-ghost" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
        <ellipse class="svg-shadow ghost-shadow" cx="60" cy="107" rx="26" ry="5.5" fill="#0f172a" opacity="0.16"/>
        <g class="monster-body">
          <path d="M28 96 L28 52 C28 24, 92 24, 92 52 L92 96 L78 86 L66 96 L54 86 L42 96 Z" fill="${tpl.color}" stroke="#4c1d95" stroke-width="3"/>
          <g class="monster-eyes">
            <circle cx="48" cy="56" r="6" fill="#fff"/>
            <circle cx="72" cy="56" r="6" fill="#fff"/>
            <circle cx="48" cy="56" r="3" fill="#0f172a"/>
            <circle cx="72" cy="56" r="3" fill="#0f172a"/>
          </g>
          <ellipse cx="60" cy="72" rx="8" ry="5" fill="#4c1d95"/>
        </g>
      </svg>`;
  }
  if (tpl.type === 'boss') {
    return `
      <svg class="monster-svg monster-boss" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
        <ellipse class="svg-shadow boss-shadow" cx="60" cy="108" rx="36" ry="7" fill="#0f172a" opacity="0.22"/>
        <g class="monster-body">
          <!-- 翅膀（扇动） -->
          <g class="boss-wing-l">
            <path d="M26 54 L6 36 L14 74 Z" fill="${tpl.accent}" stroke="#7c2d12" stroke-width="2.5"/>
          </g>
          <g class="boss-wing-r">
            <path d="M94 54 L114 36 L106 74 Z" fill="${tpl.accent}" stroke="#7c2d12" stroke-width="2.5"/>
          </g>
          <!-- 皇冠 -->
          <g class="boss-crown">
            <polygon points="36,30 44,12 56,24 64,10 74,24 84,12 88,30" fill="#facc15" stroke="#92400e" stroke-width="2.5"/>
          </g>
          <!-- 身体 -->
          <rect x="28" y="30" width="64" height="68" rx="22" fill="${tpl.color}" stroke="#450a0a" stroke-width="3.5"/>
          <!-- 愤怒眉毛和发光眼睛 -->
          <line x1="40" y1="50" x2="54" y2="56" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>
          <line x1="80" y1="50" x2="66" y2="56" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>
          <g class="boss-eyes">
            <circle cx="48" cy="60" r="5" fill="#fef08a"/>
            <circle cx="72" cy="60" r="5" fill="#fef08a"/>
          </g>
          <!-- 牙齿 -->
          <path d="M44 78 L76 78 L70 88 L60 80 L50 88 Z" fill="#fff"/>
        </g>
      </svg>`;
  }
  // imp / golem
  const typeClass = tpl.type === 'golem' ? 'monster-golem' : 'monster-imp';
  return `
    <svg class="monster-svg ${typeClass}" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <ellipse class="svg-shadow monster-shadow" cx="60" cy="105" rx="32" ry="6.5" fill="#0f172a" opacity="0.18"/>
      <g class="monster-body">
        <g class="monster-horns">
          <polygon points="34,36 22,16 46,28" fill="${tpl.accent}" stroke="#1e293b" stroke-width="2.5"/>
          <polygon points="86,36 98,16 74,28" fill="${tpl.accent}" stroke="#1e293b" stroke-width="2.5"/>
        </g>
        <rect x="30" y="30" width="60" height="66" rx="20" fill="${tpl.color}" stroke="#1e293b" stroke-width="3"/>
        <g class="monster-eyes">
          <circle cx="48" cy="56" r="5.5" fill="#fff"/>
          <circle cx="72" cy="56" r="5.5" fill="#fff"/>
          <circle cx="48" cy="56" r="2.8" fill="#0f172a"/>
          <circle cx="72" cy="56" r="2.8" fill="#0f172a"/>
        </g>
        <path d="M46 76 Q60 68 74 76" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
      </g>
    </svg>`;
}

// ============================================================
// 关卡怪物生成 & 装备掉落生成
// ============================================================
function spawnEnemyForStage(stage, announceBoss = false) {
  const isBoss = stage % 5 === 0;
  const tpl = isBoss
    ? BOSS_TEMPLATES[Math.floor((stage / 5 - 1) % BOSS_TEMPLATES.length)]
    : MONSTER_TEMPLATES[(stage - 1) % MONSTER_TEMPLATES.length];

  // 怪物血量平滑递增：普通怪约2~3题击败，Boss约4~5题击败
  const baseHp = Math.round((48 + stage * 18 + Math.pow(stage, 1.32) * 5) * (isBoss ? 1.85 : 1));
  const atk = Math.round((7 + stage * 2.4) * (isBoss ? 1.3 : 1));

  currentEnemy = {
    name: isBoss ? `${tpl.name} (第${stage}关)` : tpl.name,
    isBoss,
    template: tpl,
    maxHp: baseHp,
    hp: baseHp,
    atk
  };

  if (window.SoundEngine) {
    window.SoundEngine.setTheme(isBoss ? 'boss' : 'adventure');
  }
  if (isBoss && announceBoss) {
    playTone('bossAppear');
  }
}

function generateEquipmentDrop(stage, subject, isBoss) {
  // 根据科目决定掉落槽位倾向
  let slot = 'weapon';
  const r = Math.random();
  if (subject === 'math') {
    slot = r < 0.72 ? 'weapon' : pick(['boots', 'armor', 'accessory']);
  } else if (subject === 'english') {
    slot = r < 0.72 ? 'armor' : pick(['boots', 'weapon', 'accessory']);
  } else if (subject === 'chinese') {
    slot = r < 0.72 ? 'accessory' : pick(['boots', 'weapon', 'armor']);
  } else {
    slot = pick(['weapon', 'armor', 'accessory', 'boots']);
  }

  // 计算稀有度（受关卡、连击、Boss、全科模式加成）
  let roll = Math.random() * 100;
  roll += Math.min(20, state.combo * 2.5);
  roll += Math.min(18, stage * 0.8);
  if (state.subject === 'all') roll += 10;
  if (isBoss) roll += 28;

  let rarity = RARITIES[0];
  if (roll >= 112) rarity = RARITIES[4];       // 传说
  else if (roll >= 88) rarity = RARITIES[3];   // 史诗
  else if (roll >= 62) rarity = RARITIES[2];   // 稀有
  else if (roll >= 35) rarity = RARITIES[1];   // 精良

  const names = GEAR_NAMES[slot];
  const nameIdx = Math.min(names.length - 1, Math.floor((stage - 1) / 4) + (rarity.id === 'legendary' ? 1 : 0));
  const baseName = names[Math.min(names.length - 1, nameIdx)];
  const fullName = `${rarity.name}·${baseName}`;

  const scale = (1 + stage * 0.24) * rarity.mult;
  const stats = {};
  if (slot === 'weapon') {
    stats.atk = Math.max(5, Math.round(9 * scale));
    stats.crit = Math.min(35, Math.max(2, Math.round(2.5 * rarity.mult + stage * 0.25)));
  } else if (slot === 'armor') {
    stats.hp = Math.max(15, Math.round(24 * scale));
    stats.def = Math.max(2, Math.round(3.8 * scale));
  } else if (slot === 'accessory') {
    stats.crit = Math.min(35, Math.max(3, Math.round(4.5 * rarity.mult + stage * 0.35)));
    stats.heal = Math.max(3, Math.round(3.5 * scale));
    stats.atk = Math.max(2, Math.round(3 * scale));
  } else {
    stats.dodge = Math.min(30, Math.max(3, Math.round(3.5 * rarity.mult + stage * 0.25)));
    stats.atk = Math.max(3, Math.round(4 * scale));
    stats.hp = Math.max(10, Math.round(14 * scale));
  }

  return {
    slot,
    name: fullName,
    rarity: rarity.id,
    enhance: 0,
    stage,
    stats
  };
}

function getItemEffectiveStats(item) {
  if (!item || !item.stats) return {};
  const boost = 1 + (item.enhance || 0) * 0.18;
  const out = {};
  for (const [k, v] of Object.entries(item.stats)) {
    out[k] = Math.round(v * boost);
  }
  return out;
}

function formatStatsLine(stats) {
  const map = {
    atk: '⚔️攻击',
    hp: '❤️生命',
    def: '🛡️防御',
    crit: '💥暴击',
    heal: '💚回血',
    dodge: '💨闪避'
  };
  return Object.entries(stats)
    .filter(([, v]) => v > 0)
    .map(([k, v]) => `${map[k]}+${v}${k === 'crit' || k === 'dodge' ? '%' : ''}`)
    .join(' · ');
}

// ============================================================
// UI 渲染辅助
// ============================================================
const $ = id => document.getElementById(id);

function addLog(text, cls = '') {
  const ul = $('battle-log');
  const li = document.createElement('li');
  if (cls) li.className = cls;
  li.textContent = text;
  ul.prepend(li);
  while (ul.children.length > 25) ul.removeChild(ul.lastChild);
}

function spawnFloatText(side, text, cls) {
  const layer = $('float-layer');
  const el = document.createElement('div');
  el.className = `float-num ${cls}`;
  el.textContent = text;
  el.style.left = side === 'hero' ? '22%' : '70%';
  el.style.top = '34%';
  layer.appendChild(el);
  setTimeout(() => el.remove(), 960);
}

function triggerAnim(elId, cls) {
  const el = $(elId);
  el.classList.remove('attack-right', 'attack-left', 'hit');
  void el.offsetWidth;
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), 400);
}

function updateUI() {
  const stats = getHeroStats();
  if (state.heroHp > stats.maxHp) state.heroHp = stats.maxHp;

  // 顶部与称号
  $('hero-title-badge').textContent = `${getHeroTitle(state.level)} · Lv.${state.level}`;
  $('hero-lv-tag').textContent = `Lv.${state.level}`;
  $('coin-count').textContent = state.coins;
  const bgmBtn = $('btn-bgm');
  if (bgmBtn) {
    bgmBtn.textContent = state.bgmOn ? '🎵 音乐' : '🎵 关';
    bgmBtn.classList.toggle('audio-on', state.bgmOn);
    bgmBtn.classList.toggle('audio-off', !state.bgmOn);
  }
  const sfxBtn = $('btn-sound');
  sfxBtn.textContent = state.soundOn ? '🔊 音效' : '🔇 静音';
  sfxBtn.classList.toggle('audio-on', state.soundOn);
  sfxBtn.classList.toggle('audio-off', !state.soundOn);

  // 错题小红点
  const mCount = state.mistakes.length;
  const mBadge = $('mistake-count');
  mBadge.textContent = mCount;
  mBadge.classList.toggle('hidden', mCount === 0);

  // 关卡信息
  $('stage-label').textContent = `第 ${state.stage} 关`;
  const zoneIdx = Math.floor((state.stage - 1) / 5) % ZONES.length;
  $('stage-zone').textContent = ZONES[zoneIdx];
  $('best-stage').textContent = state.bestStage;
  $('boss-tag').classList.toggle('hidden', !currentEnemy.isBoss);
  $('battle-arena').classList.toggle('boss-arena', currentEnemy.isBoss);

  const comboPill = $('combo-pill');
  comboPill.textContent = `🔥 连击 x${state.combo}`;
  comboPill.classList.toggle('hot', state.combo >= 3);

  // 英雄血条与必杀条
  const heroPct = Math.max(0, Math.min(100, (state.heroHp / stats.maxHp) * 100));
  $('hero-hp-bar').style.width = `${heroPct}%`;
  $('hero-hp-text').textContent = `${state.heroHp} / ${stats.maxHp}`;

  const ultPct = Math.min(100, state.ultCharge);
  $('ult-bar').style.width = `${ultPct}%`;
  $('ult-text').textContent = ultPct >= 100 ? '⚡ 必杀技就绪！' : `⚡ 必杀能量 ${ultPct}%`;
  $('btn-ult').classList.toggle('hidden', ultPct < 100);

  // 怪物信息
  $('enemy-name').textContent = currentEnemy.name;
  $('enemy-type-tag').textContent = currentEnemy.isBoss ? 'BOSS' : '小怪';
  const ePct = Math.max(0, Math.min(100, (currentEnemy.hp / currentEnemy.maxHp) * 100));
  $('enemy-hp-bar').style.width = `${ePct}%`;
  $('enemy-hp-text').textContent = `${currentEnemy.hp} / ${currentEnemy.maxHp}`;
  $('enemy-atk').textContent = currentEnemy.atk;
  $('enemy-drop-hint').textContent = currentEnemy.isBoss ? '必掉高阶装备' : '装备 + 金币';

  const heroSpriteEl = $('hero-sprite');
  const heroKey = state.equipped.weapon ? state.equipped.weapon.rarity : 'common';
  if (heroSpriteEl.dataset.renderKey !== heroKey) {
    heroSpriteEl.innerHTML = renderHeroSVG();
    heroSpriteEl.dataset.renderKey = heroKey;
  }

  const enemySpriteEl = $('enemy-sprite');
  const enemyKey = `${currentEnemy.name}|${currentEnemy.template.type}|${currentEnemy.template.color}`;
  if (enemySpriteEl.dataset.renderKey !== enemyKey) {
    enemySpriteEl.innerHTML = renderMonsterSVG(currentEnemy.template);
    enemySpriteEl.dataset.renderKey = enemyKey;
  }

  // 经验与属性面板
  const needExp = getExpNeeded(state.level);
  $('exp-text').textContent = `经验 ${state.exp} / ${needExp}`;
  $('exp-bar').style.width = `${Math.min(100, (state.exp / needExp) * 100)}%`;
  $('stat-atk').textContent = stats.atk;
  $('stat-hp').textContent = stats.maxHp;
  $('stat-def').textContent = stats.def;
  $('stat-crit').textContent = `${stats.crit}%`;
  $('stat-heal').textContent = stats.heal;
  $('stat-dodge').textContent = `${stats.dodge}%`;

  // 装备槽位
  renderEquipSlots();

  // 科目按钮高亮
  document.querySelectorAll('.sub-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.subject === state.subject);
  });
}

function renderEquipSlots() {
  const container = $('equip-slots');
  container.innerHTML = '';
  ['weapon', 'armor', 'accessory', 'boots'].forEach(slotKey => {
    const item = state.equipped[slotKey];
    const meta = SLOT_META[slotKey];
    const eff = getItemEffectiveStats(item);
    const enhanceStr = item.enhance > 0 ? ` +${item.enhance}` : '';
    const card = document.createElement('div');
    card.className = `equip-slot rarity-${item.rarity}`;
    card.title = '点击进入强化工坊';
    card.innerHTML = `
      <div class="slot-top">
        <span>${meta.icon} ${meta.label}</span>
        <span>${meta.subjectTag}</span>
      </div>
      <div class="slot-name">${item.name}${enhanceStr}</div>
      <div class="slot-stats">${formatStatsLine(eff)}</div>
    `;
    card.addEventListener('click', () => openUpgradeModal(slotKey));
    container.appendChild(card);
  });
}

// ============================================================
// 出题与答题逻辑
// ============================================================
function loadNextQuestion() {
  questionLocked = false;
  hintUsedOnCurrent = false;
  currentQuestion = getNextQuestion(state.grade, state.subject);

  const subMeta = SUBJECT_META[currentQuestion.subject];
  const subTag = $('q-subject-tag');
  subTag.textContent = subMeta.label;
  subTag.style.background = subMeta.bg;
  subTag.style.color = subMeta.color;

  $('q-category-tag').textContent = currentQuestion.category;
  const gObj = GRADES.find(g => g.id === state.grade);
  $('q-grade-tag').textContent = gObj ? gObj.label : '二年级上';

  // 英语朗读按钮
  const speakBtn = $('btn-speak');
  if (currentQuestion.subject === 'english' && currentQuestion.speak && 'speechSynthesis' in window) {
    speakBtn.classList.remove('hidden');
  } else {
    speakBtn.classList.add('hidden');
  }

  $('question-text').textContent = currentQuestion.q;

  const grid = $('options-grid');
  grid.innerHTML = '';
  const keys = ['A', 'B', 'C', 'D'];
  currentQuestion.options.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.dataset.option = opt;
    btn.innerHTML = `<span class="option-key">${keys[idx]}</span><span>${opt}</span>`;
    btn.addEventListener('click', () => handleAnswer(opt, btn));
    grid.appendChild(btn);
  });

  $('feedback-banner').classList.add('hidden');
  $('btn-next-q').classList.add('hidden');
}

function handleAnswer(selectedOpt, clickedBtn) {
  if (questionLocked) return;
  questionLocked = true;

  const isCorrect = selectedOpt === currentQuestion.answer;
  const allBtns = Array.from(document.querySelectorAll('.option-btn'));
  allBtns.forEach(b => {
    b.disabled = true;
    if (b.dataset.option === currentQuestion.answer) {
      b.classList.add('correct');
    }
  });

  const fb = $('feedback-banner');
  fb.classList.remove('hidden', 'ok', 'bad');

  if (isCorrect) {
    state.combo += 1;
    state.ultCharge = Math.min(100, state.ultCharge + (state.combo >= 3 ? 34 : 25));

    const stats = getHeroStats();
    const isCrit = Math.random() * 100 < stats.crit;
    playTone(isCrit ? 'crit' : 'correct', { combo: state.combo });
    const comboMult = 1 + Math.min(0.8, (state.combo - 1) * 0.12);
    let dmg = Math.round(stats.atk * comboMult * (isCrit ? 1.65 : 1));
    dmg = Math.max(5, dmg);

    currentEnemy.hp = Math.max(0, currentEnemy.hp - dmg);
    triggerAnim('hero-fighter', 'attack-right');
    triggerAnim('enemy-fighter', 'hit');
    spawnFloatText('enemy', isCrit ? `💥 -${dmg}` : `-${dmg}`, isCrit ? 'crit' : 'dmg');

    // 答对回血
    if (stats.heal > 0 && state.heroHp < stats.maxHp) {
      const actualHeal = Math.min(stats.maxHp - state.heroHp, stats.heal);
      state.heroHp += actualHeal;
      spawnFloatText('hero', `+${actualHeal} ❤️`, 'heal');
    }

    // 答对小额金币奖励
    const coinGain = (state.subject === 'all' ? 4 : 3) + (state.combo >= 3 ? 2 : 0);
    state.coins += coinGain;

    fb.classList.add('ok');
    $('feedback-title').textContent = isCrit ? `💥 暴击！造成 ${dmg} 点伤害！` : `✅ 回答正确！造成 ${dmg} 点伤害！`;
    $('feedback-explain').textContent = currentQuestion.explain;
    addLog(`答对【${currentQuestion.category}】，对 ${currentEnemy.name} 造成 ${dmg} 伤害！`, 'log-good');

    updateUI();
    saveState();

    if (currentEnemy.hp <= 0) {
      setTimeout(() => handleEnemyDefeated(currentQuestion.subject), 650);
    } else {
      setTimeout(() => loadNextQuestion(), 900);
    }
  } else {
    clickedBtn.classList.add('wrong');
    state.combo = 0;

    // 记录到错题本（去重）
    recordMistake(currentQuestion);

    // 怪物反击
    const stats = getHeroStats();
    const dodged = Math.random() * 100 < stats.dodge;
    playTone('wrong', { dodged });
    triggerAnim('enemy-fighter', 'attack-left');
    if (dodged) {
      setTimeout(() => playTone('dodge'), 90);
      spawnFloatText('hero', '💨 闪避！', 'dodge');
      addLog(`答错了，但灵活闪避了 ${currentEnemy.name} 的攻击！`, 'log-bad');
    } else {
      const dmg = Math.max(2, currentEnemy.atk - Math.floor(stats.def * 0.7));
      state.heroHp = Math.max(0, state.heroHp - dmg);
      triggerAnim('hero-fighter', 'hit');
      spawnFloatText('hero', `-${dmg}`, 'dmg');
      addLog(`答错了！${currentEnemy.name} 反击造成 ${dmg} 点伤害。`, 'log-bad');
    }

    fb.classList.add('bad');
    $('feedback-title').textContent = `❌ 正确答案是：${currentQuestion.answer}`;
    $('feedback-explain').textContent = `（${currentQuestion.explain}）`;
    $('btn-next-q').classList.remove('hidden');

    updateUI();
    saveState();

    if (state.heroHp <= 0) {
      setTimeout(() => {
        playTone('defeat');
        $('defeat-modal').classList.remove('hidden');
      }, 500);
    }
  }
}

function recordMistake(qObj) {
  const exists = state.mistakes.some(m => m.q === qObj.q);
  if (!exists) {
    state.mistakes.unshift({
      subject: SUBJECT_META[qObj.subject].label,
      category: qObj.category,
      q: qObj.q,
      answer: qObj.answer,
      explain: qObj.explain
    });
    if (state.mistakes.length > 50) state.mistakes.pop();
  }
}

// ============================================================
// 必杀技 & 药水 & 提示
// ============================================================
function triggerUltimate() {
  if (state.ultCharge < 100 || !currentEnemy || currentEnemy.hp <= 0) return;
  playTone('ult');
  state.ultCharge = 0;
  const stats = getHeroStats();
  const dmg = Math.round(stats.atk * 2.8);
  currentEnemy.hp = Math.max(0, currentEnemy.hp - dmg);
  triggerAnim('hero-fighter', 'attack-right');
  triggerAnim('enemy-fighter', 'hit');
  spawnFloatText('enemy', `⚡必杀 -${dmg}`, 'crit');
  addLog(`⚡ 释放必杀技【智慧星爆】，造成 ${dmg} 点巨额伤害！`, 'log-loot');
  updateUI();
  saveState();

  if (currentEnemy.hp <= 0) {
    questionLocked = true;
    setTimeout(() => handleEnemyDefeated(state.subject === 'all' ? currentQuestion.subject : state.subject), 550);
  }
}

function usePotion() {
  const cost = 20;
  const stats = getHeroStats();
  if (state.heroHp >= stats.maxHp) {
    playTone('error');
    addLog('生命值已经是满的啦，不需要喝药水！');
    return;
  }
  if (state.coins < cost) {
    playTone('error');
    addLog(`金币不足！回血药水需要 ${cost} 金币。`, 'log-bad');
    return;
  }
  state.coins -= cost;
  const healAmt = Math.round(stats.maxHp * 0.5);
  state.heroHp = Math.min(stats.maxHp, state.heroHp + healAmt);
  playTone('potion');
  spawnFloatText('hero', `+${healAmt} 🧪`, 'heal');
  addLog(`喝下回血药水，恢复了 ${healAmt} 点生命值！`, 'log-good');
  updateUI();
  saveState();
}

function useHint() {
  if (questionLocked || hintUsedOnCurrent) return;
  const cost = 10;
  if (state.coins < cost) {
    playTone('error');
    addLog(`金币不足！提示需要 ${cost} 金币。`, 'log-bad');
    return;
  }
  const wrongBtns = Array.from(document.querySelectorAll('.option-btn'))
    .filter(b => b.dataset.option !== currentQuestion.answer && !b.disabled);
  if (wrongBtns.length === 0) return;

  state.coins -= cost;
  hintUsedOnCurrent = true;
  const victim = pick(wrongBtns);
  victim.disabled = true;
  victim.classList.add('eliminated');
  playTone('hint');
  updateUI();
  saveState();
}

// ============================================================
// 击败怪物：结算经验、升级、掉落装备
// ============================================================
function handleEnemyDefeated(lastSubject) {
  const isBoss = currentEnemy.isBoss;
  const expGain = Math.round((20 + state.stage * 7) * (isBoss ? 2 : 1));
  const coinGain = Math.round((12 + state.stage * 4) * (isBoss ? 2.2 : 1) * (state.subject === 'all' ? 1.25 : 1));

  state.exp += expGain;
  state.coins += coinGain;

  let leveledUp = false;
  while (state.exp >= getExpNeeded(state.level)) {
    state.exp -= getExpNeeded(state.level);
    state.level += 1;
    leveledUp = true;
  }

  playTone(leveledUp ? 'levelup' : 'loot');

  const stats = getHeroStats();
  if (leveledUp) {
    state.heroHp = stats.maxHp; // 升级回满血！
    addLog(`🌟 恭喜升级到 Lv.${state.level}（${getHeroTitle(state.level)}），生命值已回满！`, 'log-loot');
  } else {
    // 过关小幅恢复
    state.heroHp = Math.min(stats.maxHp, state.heroHp + Math.round(stats.maxHp * 0.15));
  }

  // 生成新装备
  const dropSubject = state.subject === 'all' ? 'all' : lastSubject;
  pendingLoot = generateEquipmentDrop(state.stage, dropSubject, isBoss);

  addLog(`🏆 击败 ${currentEnemy.name}！获得 ${expGain} 经验、${coinGain} 金币，掉落【${pendingLoot.name}】！`, 'log-loot');

  // 推进关卡
  const clearedStage = state.stage;
  state.stage += 1;
  if (state.stage > state.bestStage) state.bestStage = state.stage;

  saveState();
  showLootModal(clearedStage, expGain, coinGain, leveledUp);
}

function showLootModal(clearedStage, expGain, coinGain, leveledUp) {
  const newItem = pendingLoot;
  const curItem = state.equipped[newItem.slot];
  const meta = SLOT_META[newItem.slot];

  $('loot-modal-title').textContent = leveledUp
    ? `🎉 通关第 ${clearedStage} 关并升级到 Lv.${state.level}！`
    : `🎉 击败怪物！通关第 ${clearedStage} 关！`;
  $('loot-subtitle').textContent = `获得 +${expGain} 经验、+${coinGain} 金币，并开启装备宝箱：`;

  const newEff = getItemEffectiveStats(newItem);
  const curEff = getItemEffectiveStats(curItem);

  $('loot-new-box').className = `loot-box rarity-${newItem.rarity}`;
  $('loot-new-box').innerHTML = `
    <div class="loot-box-tag">✨ 新获得 · ${meta.icon}${meta.label}</div>
    <div class="slot-name">${newItem.name}</div>
    <div class="slot-stats" style="margin-top:6px">${formatStatsLine(newEff)}</div>
  `;

  $('loot-cur-box').className = `loot-box rarity-${curItem.rarity}`;
  $('loot-cur-box').innerHTML = `
    <div class="loot-box-tag">当前穿戴 · ${meta.icon}${meta.label}</div>
    <div class="slot-name">${curItem.name}${curItem.enhance > 0 ? ` +${curItem.enhance}` : ''}</div>
    <div class="slot-stats" style="margin-top:6px">${formatStatsLine(curEff)}</div>
  `;

  // 计算属性对比
  const allKeys = Array.from(new Set([...Object.keys(newEff), ...Object.keys(curEff)]));
  const labels = { atk: '攻击', hp: '生命', def: '防御', crit: '暴击', heal: '回血', dodge: '闪避' };
  const diffs = allKeys.map(k => {
    const d = (newEff[k] || 0) - (curEff[k] || 0);
    if (d === 0) return '';
    const unit = (k === 'crit' || k === 'dodge') ? '%' : '';
    return d > 0
      ? `<span class="diff-up">${labels[k]} +${d}${unit} ▲</span>`
      : `<span class="diff-down">${labels[k]} ${d}${unit} ▼</span>`;
  }).filter(Boolean);

  $('loot-diff').innerHTML = diffs.length > 0 ? diffs.join('') : '<span>属性与当前装备相当</span>';

  const salvageCoins = Math.round((8 + newItem.stage * 3) * (RARITIES.find(r => r.id === newItem.rarity)?.mult || 1));
  $('salvage-val').textContent = salvageCoins;
  $('btn-salvage-new').dataset.coins = salvageCoins;

  $('loot-modal').classList.remove('hidden');
}

function closeLootAndNextStage() {
  pendingLoot = null;
  $('loot-modal').classList.add('hidden');
  spawnEnemyForStage(state.stage, true);
  updateUI();
  loadNextQuestion();
  saveState();
}

// ============================================================
// 装备强化弹窗
// ============================================================
function openUpgradeModal(slotKey) {
  playTone('click');
  upgradeSlotKey = slotKey;
  renderUpgradeModal();
  $('upgrade-modal').classList.remove('hidden');
}

function renderUpgradeModal() {
  const item = state.equipped[upgradeSlotKey];
  const meta = SLOT_META[upgradeSlotKey];
  const cost = Math.round(25 + item.enhance * 20 + item.stage * 4);
  const curEff = getItemEffectiveStats(item);
  const nextEff = getItemEffectiveStats({ ...item, enhance: item.enhance + 1 });

  $('upgrade-item-preview').innerHTML = `
    <div class="loot-box rarity-${item.rarity}" style="margin: 12px 0;">
      <div class="loot-box-tag">${meta.icon} ${meta.label} · 当前强化 +${item.enhance}</div>
      <div class="slot-name">${item.name} ${item.enhance > 0 ? `+${item.enhance}` : ''}</div>
      <div class="slot-stats" style="margin-top:6px">当前：${formatStatsLine(curEff)}</div>
      <div class="slot-stats diff-up" style="margin-top:4px">强化后：${formatStatsLine(nextEff)}</div>
    </div>
  `;
  $('upgrade-desc').textContent = `当前拥有 ${state.coins} 金币，强化后装备全属性提升 18%！`;
  $('upgrade-cost').textContent = cost;
  $('btn-confirm-upgrade').dataset.cost = cost;
}

function confirmUpgrade() {
  const cost = Number($('btn-confirm-upgrade').dataset.cost || 30);
  if (state.coins < cost) {
    playTone('error');
    addLog(`金币不足！需要 ${cost} 金币才能强化。`, 'log-bad');
    $('upgrade-desc').textContent = `❌ 金币不足（还需要 ${cost - state.coins} 金币），多答几道题吧！`;
    return;
  }
  state.coins -= cost;
  state.equipped[upgradeSlotKey].enhance += 1;
  playTone('upgrade');
  const item = state.equipped[upgradeSlotKey];
  addLog(`🔨 强化成功！【${item.name}】升至 +${item.enhance}，战力大增！`, 'log-loot');
  updateUI();
  saveState();
  renderUpgradeModal();
}

// ============================================================
// 错题本弹窗
// ============================================================
function openMistakesModal() {
  const list = $('mistakes-list');
  if (state.mistakes.length === 0) {
    list.innerHTML = '<div class="mistake-item">🎉 太棒了！目前还没有错题，继续保持！</div>';
  } else {
    list.innerHTML = state.mistakes.map(m => `
      <div class="mistake-item">
        <div class="mistake-q">[${m.subject} · ${m.category}] ${m.q}</div>
        <div class="mistake-ans">✅ 正确答案：${m.answer}</div>
        <div class="mistake-exp">💡 解析：${m.explain}</div>
      </div>
    `).join('');
  }
  $('mistakes-modal').classList.remove('hidden');
}

// ============================================================
// 初始化与事件绑定
// ============================================================
function init() {
  if (window.SoundEngine) {
    window.SoundEngine.setSfxEnabled(state.soundOn);
    window.SoundEngine.setBgmEnabled(state.bgmOn);
  }

  // 填充年级下拉框
  const gradeSelect = $('grade-select');
  GRADES.forEach(g => {
    const opt = document.createElement('option');
    opt.value = g.id;
    opt.textContent = g.label;
    gradeSelect.appendChild(opt);
  });
  gradeSelect.value = state.grade;

  gradeSelect.addEventListener('change', () => {
    playTone('click');
    state.grade = gradeSelect.value;
    const gObj = GRADES.find(g => g.id === state.grade);
    addLog(`🎓 已切换年级为【${gObj.label}】，题目难度已同步调整！`);
    saveState();
    loadNextQuestion();
  });

  // 科目切换
  document.querySelectorAll('.sub-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      playTone('click');
      state.subject = btn.dataset.subject;
      addLog(`📚 已切换学习科目：${btn.textContent}`);
      updateUI();
      saveState();
      loadNextQuestion();
    });
  });

  // 英语发音（朗读时自动压低背景音乐音量）
  $('btn-speak').addEventListener('click', () => {
    if (!currentQuestion || !currentQuestion.speak || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(currentQuestion.speak);
    utter.lang = 'en-US';
    utter.rate = 0.85;
    utter.onstart = () => window.SoundEngine && window.SoundEngine.duckBgm(true);
    utter.onend = () => window.SoundEngine && window.SoundEngine.duckBgm(false);
    utter.onerror = () => window.SoundEngine && window.SoundEngine.duckBgm(false);
    window.speechSynthesis.speak(utter);
  });

  // 提示、药水、必杀技
  $('btn-hint').addEventListener('click', useHint);
  $('btn-potion').addEventListener('click', usePotion);
  $('btn-ult').addEventListener('click', triggerUltimate);

  // 答错后继续下一题
  $('btn-next-q').addEventListener('click', () => {
    playTone('click');
    loadNextQuestion();
  });

  // 宝箱弹窗按钮
  $('btn-equip-new').addEventListener('click', () => {
    playTone('equip');
    if (pendingLoot) {
      state.equipped[pendingLoot.slot] = pendingLoot;
      const stats = getHeroStats();
      state.heroHp = Math.min(stats.maxHp, state.heroHp + 15);
      addLog(`⚔️ 装备了【${pendingLoot.name}】，实力更强了！`, 'log-loot');
    }
    closeLootAndNextStage();
  });

  $('btn-salvage-new').addEventListener('click', () => {
    playTone('coin');
    const gain = Number($('btn-salvage-new').dataset.coins || 10);
    state.coins += gain;
    addLog(`💰 分解了新装备，获得 ${gain} 金币！`, 'log-good');
    closeLootAndNextStage();
  });

  // 强化弹窗
  $('btn-confirm-upgrade').addEventListener('click', confirmUpgrade);
  $('btn-close-upgrade').addEventListener('click', () => {
    playTone('click');
    $('upgrade-modal').classList.add('hidden');
  });

  // 错题本弹窗
  $('btn-mistakes').addEventListener('click', () => {
    playTone('click');
    openMistakesModal();
  });
  $('btn-close-mistakes').addEventListener('click', () => {
    playTone('click');
    $('mistakes-modal').classList.add('hidden');
  });
  $('btn-clear-mistakes').addEventListener('click', () => {
    playTone('click');
    state.mistakes = [];
    saveState();
    updateUI();
    openMistakesModal();
  });

  // 战败休整弹窗
  $('btn-retry-stage').addEventListener('click', () => {
    playTone('potion');
    const stats = getHeroStats();
    state.heroHp = stats.maxHp;
    spawnEnemyForStage(state.stage);
    $('defeat-modal').classList.add('hidden');
    addLog(`💪 满血复活！再次挑战第 ${state.stage} 关！`, 'log-good');
    updateUI();
    loadNextQuestion();
    saveState();
  });

  $('btn-prev-stage').addEventListener('click', () => {
    playTone('click');
    const stats = getHeroStats();
    state.heroHp = stats.maxHp;
    state.stage = Math.max(1, state.stage - 1);
    spawnEnemyForStage(state.stage);
    $('defeat-modal').classList.add('hidden');
    addLog(`⬅️ 回到第 ${state.stage} 关练级刷装备！`);
    updateUI();
    loadNextQuestion();
    saveState();
  });

  // 背景音乐、音效与重置
  $('btn-bgm').addEventListener('click', () => {
    state.bgmOn = !state.bgmOn;
    if (window.SoundEngine) {
      window.SoundEngine.setBgmEnabled(state.bgmOn);
    }
    playTone('click');
    updateUI();
    saveState();
  });

  $('btn-sound').addEventListener('click', () => {
    state.soundOn = !state.soundOn;
    if (window.SoundEngine) {
      window.SoundEngine.setSfxEnabled(state.soundOn);
    }
    if (state.soundOn) playTone('click');
    updateUI();
    saveState();
  });

  $('btn-reset').addEventListener('click', () => {
    if (confirm('确定要重置冒险进度，重新从第 1 关开始吗？')) {
      localStorage.removeItem(SAVE_KEY);
      state = createDefaultState();
      if (window.SoundEngine) {
        window.SoundEngine.setSfxEnabled(state.soundOn);
        window.SoundEngine.setBgmEnabled(state.bgmOn);
      }
      gradeSelect.value = state.grade;
      $('battle-log').innerHTML = '';
      spawnEnemyForStage(state.stage);
      addLog('✨ 新的冒险开始啦！默认已为你选好【二年级上】，加油小勇士！', 'log-loot');
      updateUI();
      loadNextQuestion();
      saveState();
    }
  });

  // 键盘快捷键 (1-4 / A-D 选答案，Enter 下一题)
  document.addEventListener('keydown', e => {
    if (!$('loot-modal').classList.contains('hidden')) return;
    if (!$('upgrade-modal').classList.contains('hidden')) return;
    if (!$('mistakes-modal').classList.contains('hidden')) return;
    if (!$('defeat-modal').classList.contains('hidden')) return;

    const keyMap = { '1': 0, '2': 1, '3': 2, '4': 3, 'a': 0, 'b': 1, 'c': 2, 'd': 3 };
    const k = e.key.toLowerCase();
    if (k in keyMap && !questionLocked) {
      const btns = document.querySelectorAll('.option-btn');
      const target = btns[keyMap[k]];
      if (target && !target.disabled) target.click();
    } else if (e.key === 'Enter' && !$('btn-next-q').classList.contains('hidden')) {
      $('btn-next-q').click();
    }
  });

  // 启动首关
  spawnEnemyForStage(state.stage);
  const gObj = GRADES.find(g => g.id === state.grade);
  addLog(`✨ 欢迎回来！当前年级【${gObj ? gObj.label : '二年级上'}】，答对题目打败怪物就能爆装备！`, 'log-loot');
  updateUI();
  loadNextQuestion();
}

document.addEventListener('DOMContentLoaded', init);
