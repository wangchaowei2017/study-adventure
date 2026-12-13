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

const PETS_CONFIG = [
  { id: 'fox',    name: '算术小狐狸', cost: 60,  buff: '每次答对额外 +3 金币', color: '#f97316', accent: '#fed7aa' },
  { id: 'owl',    name: '书香小书灵', cost: 80,  buff: '每次答对额外回血 +4',  color: '#6366f1', accent: '#e0e7ff' },
  { id: 'parrot', name: '英语小鹦鹉', cost: 100, buff: '提示半价(5💰) + 暴击+6%', color: '#10b981', accent: '#fef08a' }
];

const DAILY_QUESTS = [
  { id: 'q_ans10', title: '勤学小能手：今日答对 10 题',   target: 10, reward: 25, getVal: d => d.correct },
  { id: 'q_combo5', title: '连击小旋风：今日达成 5 连击',  target: 5,  reward: 30, getVal: d => d.maxCombo },
  { id: 'q_boss1', title: '勇敢挑战者：今日击败 1 个BOSS', target: 1,  reward: 40, getVal: d => d.bosses }
];

const ACHIEVEMENTS = [
  { id: 'first_win', icon: '⭐', title: '初露锋芒',   desc: '答对第 1 道题目',       reward: 10 },
  { id: 'combo_5',   icon: '🔥', title: '连击小达人', desc: '达成 5 连击',           reward: 20 },
  { id: 'combo_10',  icon: '⚡', title: '学霸连斩',   desc: '达成 10 连击',          reward: 40 },
  { id: 'boss_1',    icon: '👑', title: '屠龙小勇士', desc: '击败第 1 个关卡 BOSS',  reward: 30 },
  { id: 'review_1',  icon: '📒', title: '知错就改',   desc: '在错题复仇战消灭错题',  reward: 20 },
  { id: 'gear_rare', icon: '💎', title: '神装收藏家', desc: '获得稀有及以上装备',    reward: 25 }
];

function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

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
    bgmOn: true,
    stats: {
      totalAnswered: 0,
      totalCorrect: 0,
      maxCombo: 0,
      bossesDefeated: 0,
      reviewCleared: 0,
      bySubject: {
        chinese: { right: 0, total: 0 },
        math:    { right: 0, total: 0 },
        english: { right: 0, total: 0 }
      }
    },
    daily: {
      date: getTodayKey(),
      answered: 0,
      correct: 0,
      maxCombo: 0,
      bosses: 0,
      claimed: {}
    },
    pets: {
      unlocked: [],
      active: null
    },
    achievements: [],
    codex: [],
    eyeCareMinutes: 0
  };
}

let state = loadState();
let currentEnemy = null;
let currentQuestion = null;
let pendingLoot = null;
let upgradeSlotKey = null;
let questionLocked = false;
let hintUsedOnCurrent = false;
let reviewMode = false;
let reviewQueue = [];
let reviewSavedEnemy = null;
let currentProgressTab = 'quests';
let eyeCareTimer = null;

function ensureDailyFresh(st) {
  const today = getTodayKey();
  if (!st.daily || st.daily.date !== today) {
    st.daily = { date: today, answered: 0, correct: 0, maxCombo: 0, bosses: 0, claimed: {} };
  }
}

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    const def = createDefaultState();
    const merged = {
      ...def,
      ...parsed,
      equipped: { ...def.equipped, ...(parsed.equipped || {}) },
      mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
      stats: {
        ...def.stats,
        ...(parsed.stats || {}),
        bySubject: {
          chinese: { ...def.stats.bySubject.chinese, ...(parsed.stats?.bySubject?.chinese || {}) },
          math:    { ...def.stats.bySubject.math,    ...(parsed.stats?.bySubject?.math || {}) },
          english: { ...def.stats.bySubject.english, ...(parsed.stats?.bySubject?.english || {}) }
        }
      },
      daily: { ...def.daily, ...(parsed.daily || {}), claimed: { ...(parsed.daily?.claimed || {}) } },
      pets: { ...def.pets, ...(parsed.pets || {}), unlocked: Array.isArray(parsed.pets?.unlocked) ? parsed.pets.unlocked : [] },
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
      codex: Array.isArray(parsed.codex) ? parsed.codex : []
    };
    ensureDailyFresh(merged);
    return merged;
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

  // 萌宠被动加成
  if (state.pets && state.pets.active === 'owl') heal += 4;
  if (state.pets && state.pets.active === 'parrot') crit += 6;

  return {
    atk,
    maxHp: hp,
    def,
    crit: Math.min(75, crit),
    heal,
    dodge: Math.min(55, dodge)
  };
}

function renderPetSVG(petId) {
  if (petId === 'fox') {
    return `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
      <polygon points="18,32 14,10 34,22" fill="#f97316" stroke="#9a3412" stroke-width="2.5"/>
      <polygon points="62,32 66,10 46,22" fill="#f97316" stroke="#9a3412" stroke-width="2.5"/>
      <circle cx="40" cy="46" r="22" fill="#fb923c" stroke="#9a3412" stroke-width="2.5"/>
      <ellipse cx="40" cy="54" rx="14" ry="10" fill="#ffedd5"/>
      <circle cx="32" cy="42" r="3" fill="#0f172a"/>
      <circle cx="48" cy="42" r="3" fill="#0f172a"/>
      <polygon points="37,50 43,50 40,54" fill="#0f172a"/>
    </svg>`;
  }
  if (petId === 'owl') {
    return `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="40" cy="46" rx="22" ry="24" fill="#6366f1" stroke="#312e81" stroke-width="2.5"/>
      <ellipse cx="40" cy="54" rx="13" ry="12" fill="#e0e7ff"/>
      <circle cx="31" cy="38" r="8" fill="#fff" stroke="#312e81" stroke-width="2"/>
      <circle cx="49" cy="38" r="8" fill="#fff" stroke="#312e81" stroke-width="2"/>
      <circle cx="31" cy="38" r="3.5" fill="#0f172a"/>
      <circle cx="49" cy="38" r="3.5" fill="#0f172a"/>
      <polygon points="36,44 44,44 40,50" fill="#f59e0b"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
    <path d="M26 20 Q40 6 50 22" fill="#facc15" stroke="#15803d" stroke-width="2"/>
    <ellipse cx="40" cy="46" rx="20" ry="22" fill="#10b981" stroke="#065f46" stroke-width="2.5"/>
    <ellipse cx="40" cy="52" rx="12" ry="11" fill="#fef08a"/>
    <circle cx="33" cy="38" r="3.5" fill="#0f172a"/>
    <circle cx="47" cy="38" r="3.5" fill="#0f172a"/>
    <path d="M36 44 Q40 52 44 44 Z" fill="#f97316" stroke="#9a3412" stroke-width="1.5"/>
  </svg>`;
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
function getRarityRank(rarityId) {
  const idx = RARITIES.findIndex(r => r.id === rarityId);
  return idx >= 0 ? idx : 0;
}

function renderHeroSVG() {
  const weapon = state.equipped.weapon || { rarity: 'common', enhance: 0 };
  const armor = state.equipped.armor || { rarity: 'common', enhance: 0 };
  const accessory = state.equipped.accessory || { rarity: 'common', enhance: 0 };
  const boots = state.equipped.boots || { rarity: 'common', enhance: 0 };

  const wRank = getRarityRank(weapon.rarity);
  const aRank = getRarityRank(armor.rarity);
  const accRank = getRarityRank(accessory.rarity);
  const bRank = getRarityRank(boots.rarity);

  // 武器配色与特效（随品质和强化等级变化）
  const weaponPalettes = [
    { blade: '#a16207', edge: '#d97706', guard: '#78350f', glow: '#f59e0b' }, // 普通木剑
    { blade: '#16a34a', edge: '#86efac', guard: '#15803d', glow: '#4ade80' }, // 精良翠刃
    { blade: '#2563eb', edge: '#93c5fd', guard: '#1e40af', glow: '#38bdf8' }, // 稀有蓝晶剑
    { blade: '#9333ea', edge: '#e9d5ff', guard: '#6b21a8', glow: '#c084fc' }, // 史诗紫雷剑
    { blade: '#f59e0b', edge: '#fef08a', guard: '#b45309', glow: '#facc15' }  // 传说烈阳圣剑
  ];
  const wp = weaponPalettes[wRank];
  const weaponHasGlow = wRank >= 2 || (weapon.enhance || 0) >= 1;

  // 护甲、头盔、披风、盾牌配色（随护甲品质变化）
  const armorPalettes = [
    { body: '#3b82f6', stroke: '#1e3a8a', helm: '#60a5fa', crest: '#f59e0b', cape: '#ef4444', shield: '#fbbf24', badge: '#facc15' },
    { body: '#16a34a', stroke: '#14532d', helm: '#4ade80', crest: '#facc15', cape: '#059669', shield: '#34d399', badge: '#fef08a' },
    { body: '#2563eb', stroke: '#1e3a8a', helm: '#38bdf8', crest: '#fde047', cape: '#1d4ed8', shield: '#60a5fa', badge: '#e0f2fe' },
    { body: '#7c3aed', stroke: '#4c1d95', helm: '#a855f7', crest: '#facc15', cape: '#9333ea', shield: '#c084fc', badge: '#fef08a' },
    { body: '#d97706', stroke: '#78350f', helm: '#fbbf24', crest: '#ef4444', cape: '#dc2626', shield: '#fde047', badge: '#fffbeb' }
  ];
  const ap = armorPalettes[aRank];

  // 战靴配色与飞翼
  const bootColors = ['#78350f', '#15803d', '#1d4ed8', '#7e22ce', '#ea580c'];
  const bootColor = bootColors[bRank];
  const hasBootWings = bRank >= 2 || (boots.enhance || 0) >= 2;
  const bootWingColor = bRank >= 4 ? '#fef08a' : (bRank >= 3 ? '#e9d5ff' : '#bae6fd');

  // 法宝悬浮特效（随法宝品质变化）
  const relicColors = ['#f8fafc', '#4ade80', '#38bdf8', '#c084fc', '#facc15'];
  const relicStroke = ['#64748b', '#15803d', '#1d4ed8', '#6b21a8', '#b45309'];
  const relicGlow = accRank >= 2 || (accessory.enhance || 0) >= 1;
  const relicSvg = accRank === 0
    ? `<!-- 幸运纸鹤 -->
       <polygon points="18,30 26,24 23,34 14,35" fill="${relicColors[0]}" stroke="${relicStroke[0]}" stroke-width="1.5"/>`
    : accRank <= 2
      ? `<!-- 悬浮灵珠 -->
         ${relicGlow ? `<circle cx="20" cy="30" r="10" fill="${relicColors[accRank]}" opacity="0.28"/>` : ''}
         <circle cx="20" cy="30" r="6" fill="${relicColors[accRank]}" stroke="${relicStroke[accRank]}" stroke-width="2"/>
         <circle cx="18" cy="28" r="2" fill="#fff" opacity="0.85"/>`
      : `<!-- 史诗/传说乾坤仙印 -->
         <circle cx="20" cy="30" r="11" fill="${relicColors[accRank]}" opacity="0.28"/>
         <polygon points="20,20 23,27 30,30 23,33 20,40 17,33 10,30 17,27" fill="${relicColors[accRank]}" stroke="${relicStroke[accRank]}" stroke-width="1.8"/>
         <circle cx="20" cy="30" r="3" fill="#fff"/>`;

  // 整体高阶/强化光环与漂浮星芒
  const maxRank = Math.max(wRank, aRank, accRank, bRank);
  const totalEnhance = (weapon.enhance || 0) + (armor.enhance || 0) + (accessory.enhance || 0) + (boots.enhance || 0);
  const auraColor = (RARITIES[maxRank] || RARITIES[0]).color;
  const aura = (maxRank >= 2 || totalEnhance >= 3)
    ? `<circle class="hero-aura" cx="57" cy="60" r="46" fill="${auraColor}" opacity="${maxRank >= 4 ? 0.24 : 0.16}"/>`
    : '';
  const gearSparkles = (maxRank >= 3 || totalEnhance >= 2)
    ? `<g class="hero-gear-sparkle">
         <polygon points="94,20 96,25 101,27 96,29 94,34 92,29 87,27 92,25" fill="#fef08a"/>
         <polygon points="16,74 17.5,77.5 21,79 17.5,80.5 16,84 14.5,80.5 11,79 14.5,77.5" fill="#bae6fd"/>
       </g>`
    : '';

  // 护甲肩甲（稀有及以上展示）
  const pauldrons = aRank >= 2
    ? `<circle cx="40" cy="62" r="6" fill="${ap.helm}" stroke="${ap.stroke}" stroke-width="2"/>
       <circle cx="74" cy="62" r="6" fill="${ap.helm}" stroke="${ap.stroke}" stroke-width="2"/>`
    : '';

  // 武器剑身形状（高阶更华丽）
  const bladePath = wRank >= 4
    ? `<polygon points="4,-28 11,-14 9,16 -1,16 -3,-14" fill="${wp.blade}" stroke="#1e293b" stroke-width="2"/>
       <polygon points="4,-24 6,-12 5,13 3,13 2,-12" fill="${wp.edge}" opacity="0.85"/>`
    : wRank >= 2
      ? `<polygon points="4,-25 9,-12 8,16 0,16 -1,-12" fill="${wp.blade}" stroke="#1e293b" stroke-width="2"/>
         <rect x="2.5" y="-14" width="3" height="26" rx="1.5" fill="${wp.edge}" opacity="0.75"/>`
      : `<rect x="0" y="-20" width="8" height="38" rx="3" fill="${wp.blade}" stroke="#1e293b" stroke-width="2"/>
         <rect x="2" y="-16" width="2" height="28" rx="1" fill="${wp.edge}" opacity="0.6"/>`;

  return `
    <svg class="hero-svg" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <!-- 地面投影 -->
      <ellipse class="svg-shadow hero-shadow" cx="57" cy="107" rx="28" ry="6" fill="#0f172a" opacity="0.18"/>
      ${aura}
      ${gearSparkles}
      <!-- 悬浮法宝 -->
      <g class="hero-relic">
        ${relicSvg}
      </g>
      <g class="hero-body-group">
        <!-- 披风 -->
        <g class="hero-cape">
          <path d="M34 58 L19 100 L52 94 Z" fill="${ap.cape}"/>
        </g>
        <!-- 战靴 -->
        <g class="hero-boots">
          ${hasBootWings ? `<path class="hero-boot-wing-l" d="M41 96 L31 91 L34 99 Z" fill="${bootWingColor}" stroke="#475569" stroke-width="1.2"/>` : ''}
          ${hasBootWings ? `<path class="hero-boot-wing-r" d="M73 96 L83 91 L80 99 Z" fill="${bootWingColor}" stroke="#475569" stroke-width="1.2"/>` : ''}
          <rect x="42" y="90" width="12" height="11" rx="4" fill="${bootColor}" stroke="#1e293b" stroke-width="2"/>
          <rect x="60" y="90" width="12" height="11" rx="4" fill="${bootColor}" stroke="#1e293b" stroke-width="2"/>
        </g>
        <!-- 身体与护甲 -->
        <rect x="40" y="58" width="34" height="35" rx="12" fill="${ap.body}" stroke="${ap.stroke}" stroke-width="3"/>
        ${pauldrons}
        <!-- 胸甲徽章 -->
        <circle cx="57" cy="74" r="7" fill="${ap.badge}" stroke="${ap.stroke}" stroke-width="1.5"/>
        <!-- 头部 -->
        <circle cx="57" cy="40" r="21" fill="#fde68a" stroke="#92400e" stroke-width="3"/>
        <!-- 头盔 -->
        <path d="M35 37 C35 18, 79 18, 79 37 Z" fill="${ap.helm}" stroke="${ap.stroke}" stroke-width="3"/>
        <polygon points="57,10 64,24 50,24" fill="${ap.crest}"/>
        <!-- 眼睛（带眨眼动效） -->
        <g class="hero-eyes">
          <circle cx="50" cy="42" r="3" fill="#1e293b"/>
          <circle cx="64" cy="42" r="3" fill="#1e293b"/>
        </g>
        <path d="M52 50 Q57 54 62 50" stroke="#92400e" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <!-- 武器（剑，随品质与强化发光） -->
        <g class="hero-sword">
          <g transform="translate(82, 42) rotate(18)">
            ${weaponHasGlow ? `<ellipse class="hero-weapon-glow" cx="4" cy="-5" rx="11" ry="26" fill="${wp.glow}" opacity="0.45"/>` : ''}
            ${bladePath}
            <rect x="-7" y="15" width="22" height="6" rx="2" fill="${wp.guard}" stroke="#1e293b" stroke-width="2"/>
            <rect x="1" y="21" width="6" height="10" rx="2" fill="#78350f"/>
          </g>
        </g>
        <!-- 盾牌（随护甲品质升级） -->
        <g class="hero-shield">
          <path d="M25 62 L44 62 L44 79 C44 88 34.5 93 34.5 93 C34.5 93 25 88 25 79 Z" fill="${ap.shield}" stroke="${ap.stroke}" stroke-width="2.5"/>
          <circle cx="34.5" cy="75" r="4" fill="${ap.badge}" opacity="0.9"/>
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

function triggerArenaShake(hard = false) {
  const arena = $('battle-arena');
  if (!arena) return;
  arena.classList.remove('arena-shake', 'arena-shake-hard', 'arena-ult-flash');
  void arena.offsetWidth;
  arena.classList.add(hard ? 'arena-shake-hard' : 'arena-shake');
  if (hard) arena.classList.add('arena-ult-flash');
  setTimeout(() => {
    arena.classList.remove('arena-shake', 'arena-shake-hard', 'arena-ult-flash');
  }, 560);
}

function spawnSparks(layer, leftPct, topPct, color, count = 7) {
  for (let i = 0; i < count; i++) {
    const sp = document.createElement('div');
    sp.className = 'vfx-spark';
    const angle = (Math.PI * 2 * i) / count + (Math.random() * 0.5 - 0.25);
    const dist = 28 + Math.random() * 44;
    sp.style.left = `${leftPct}%`;
    sp.style.top = `${topPct}%`;
    sp.style.background = color;
    sp.style.boxShadow = `0 0 8px ${color}`;
    sp.style.setProperty('--tx', `${Math.round(Math.cos(angle) * dist)}px`);
    sp.style.setProperty('--ty', `${Math.round(Math.sin(angle) * dist)}px`);
    layer.appendChild(sp);
    setTimeout(() => sp.remove(), 520);
  }
}

function spawnVfx(type, side = 'enemy') {
  const layer = $('vfx-layer');
  if (!layer) return;
  const cx = side === 'hero' ? 23 : 77;
  const cy = 48;

  if (type === 'slash') {
    const wRarity = state.equipped.weapon ? state.equipped.weapon.rarity : 'common';
    const color = (RARITIES.find(r => r.id === wRarity) || RARITIES[0]).color;
    const slashColor = wRarity === 'common' ? '#38bdf8' : color;
    const el = document.createElement('div');
    el.className = 'vfx-slash';
    el.style.left = `${cx}%`;
    el.style.top = `${cy}%`;
    el.innerHTML = `
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        <path d="M14 78 Q52 46 88 14 Q62 56 26 88 Z" fill="${slashColor}" opacity="0.92"/>
        <path d="M20 74 Q52 48 82 20" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>
      </svg>`;
    layer.appendChild(el);
    spawnSparks(layer, cx, cy, slashColor, 6);
    setTimeout(() => el.remove(), 460);
  } else if (type === 'crit') {
    triggerArenaShake(false);
    const ring = document.createElement('div');
    ring.className = 'vfx-shockwave';
    ring.style.left = `${cx}%`;
    ring.style.top = `${cy}%`;
    layer.appendChild(ring);
    setTimeout(() => ring.remove(), 520);

    const el = document.createElement('div');
    el.className = 'vfx-crit-slash';
    el.style.left = `${cx}%`;
    el.style.top = `${cy}%`;
    el.innerHTML = `
      <svg viewBox="0 0 120 120" width="100%" height="100%">
        <path d="M12 96 Q60 56 108 12 Q72 64 26 108 Z" fill="#facc15"/>
        <path d="M12 24 Q60 64 108 108 Q64 72 24 12 Z" fill="#fb923c" opacity="0.9"/>
        <polygon points="60,16 68,48 100,60 68,72 60,104 52,72 20,60 52,48" fill="#fef9c3" opacity="0.95"/>
      </svg>`;
    layer.appendChild(el);
    spawnSparks(layer, cx, cy, '#facc15', 10);
    setTimeout(() => el.remove(), 560);
  } else if (type === 'ult') {
    triggerArenaShake(true);
    const beam = document.createElement('div');
    beam.className = 'vfx-ult-beam';
    layer.appendChild(beam);
    setTimeout(() => beam.remove(), 580);

    const burst = document.createElement('div');
    burst.className = 'vfx-ult-burst';
    burst.style.left = '76%';
    burst.style.top = '48%';
    burst.innerHTML = `
      <svg viewBox="0 0 140 140" width="100%" height="100%">
        <circle cx="70" cy="70" r="46" fill="#facc15" opacity="0.35"/>
        <polygon points="70,6 84,52 134,70 84,88 70,134 56,88 6,70 56,52" fill="#fef08a" stroke="#f59e0b" stroke-width="3"/>
        <polygon points="70,22 79,57 118,70 79,83 70,118 61,83 22,70 61,57" fill="#fff"/>
      </svg>`;
    layer.appendChild(burst);
    spawnSparks(layer, 76, 48, '#facc15', 10);
    spawnSparks(layer, 76, 48, '#c084fc', 8);
    setTimeout(() => burst.remove(), 680);
  } else if (type === 'claw') {
    triggerArenaShake(false);
    const el = document.createElement('div');
    el.className = 'vfx-claw';
    el.style.left = `${cx}%`;
    el.style.top = `${cy}%`;
    el.innerHTML = `
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        <path d="M18 18 Q48 48 80 82" stroke="#ef4444" stroke-width="8" stroke-linecap="round"/>
        <path d="M36 12 Q62 42 88 70" stroke="#dc2626" stroke-width="7" stroke-linecap="round"/>
        <path d="M10 36 Q38 64 68 90" stroke="#f87171" stroke-width="7" stroke-linecap="round"/>
        <path d="M18 18 Q48 48 80 82" stroke="#fee2e2" stroke-width="2.5" stroke-linecap="round"/>
      </svg>`;
    layer.appendChild(el);
    spawnSparks(layer, cx, cy, '#ef4444', 6);
    setTimeout(() => el.remove(), 480);
  } else if (type === 'dodge') {
    const el = document.createElement('div');
    el.className = 'vfx-dodge-wind';
    el.style.left = `${cx}%`;
    el.style.top = `${cy}%`;
    el.innerHTML = `
      <svg viewBox="0 0 100 80" width="100%" height="100%">
        <path d="M16 24 Q52 12 86 24" stroke="#38bdf8" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M8 42 Q48 30 92 42" stroke="#7dd3fc" stroke-width="6" fill="none" stroke-linecap="round"/>
        <path d="M20 60 Q54 50 82 60" stroke="#bae6fd" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      </svg>`;
    layer.appendChild(el);
    setTimeout(() => el.remove(), 540);
  } else if (type === 'heal') {
    const ring = document.createElement('div');
    ring.className = 'vfx-heal-ring';
    ring.style.left = `${cx}%`;
    ring.style.top = `${cy + 6}%`;
    layer.appendChild(ring);
    spawnSparks(layer, cx, cy, '#34d399', 6);
    setTimeout(() => ring.remove(), 700);
  } else if (type === 'equip') {
    const burst = document.createElement('div');
    burst.className = 'vfx-equip-burst';
    burst.style.left = '23%';
    burst.style.top = '48%';
    layer.appendChild(burst);
    spawnSparks(layer, 23, 48, '#facc15', 9);
    setTimeout(() => burst.remove(), 680);
  }
}

function renderSceneDecor(zoneIdx, isBoss) {
  const arena = $('battle-arena');
  const decor = $('arena-bg-decor');
  if (!arena || !decor) return;

  for (let i = 0; i < ZONES.length; i++) {
    arena.classList.toggle(`zone-${i}`, !isBoss && i === zoneIdx);
  }
  arena.classList.toggle('boss-arena', isBoss);

  const sceneKey = isBoss ? 'boss' : `zone-${zoneIdx}`;
  if (decor.dataset.sceneKey === sceneKey) return;
  decor.dataset.sceneKey = sceneKey;

  if (isBoss) {
    decor.innerHTML = `
      <div class="scene-boss-flash"></div>
      <span class="scene-particle" style="top:14%;left:44%;animation-delay:0s">⚡</span>
      <span class="scene-particle" style="top:22%;right:22%;animation-delay:1.4s">🔥</span>
      <span class="scene-ember" style="left:14%;animation-delay:0s"></span>
      <span class="scene-ember" style="left:32%;animation-delay:0.8s"></span>
      <span class="scene-ember" style="left:54%;animation-delay:1.5s"></span>
      <span class="scene-ember" style="left:74%;animation-delay:0.4s"></span>
      <span class="scene-ember" style="left:88%;animation-delay:1.9s"></span>
    `;
    return;
  }

  switch (zoneIdx) {
    case 0: // 青青草原
      decor.innerHTML = `
        <div class="scene-sun"></div>
        <span class="scene-cloud" style="top:6px;left:6%">☁️</span>
        <span class="scene-cloud" style="top:14px;left:52%;animation-delay:-7s;font-size:22px">☁️</span>
        <span class="scene-particle" style="top:34%;left:45%">🌼</span>
        <span class="scene-particle" style="top:24%;left:62%;animation-delay:1.8s">🦋</span>
        <span class="scene-grass" style="left:8%">🌿</span>
        <span class="scene-grass" style="left:46%;animation-delay:0.8s">🌱</span>
        <span class="scene-grass" style="right:10%;animation-delay:1.5s">🌿</span>
      `;
      break;
    case 1: // 智慧森林
      decor.innerHTML = `
        <span class="scene-cloud" style="top:8px;left:12%;opacity:0.45">☁️</span>
        <span class="scene-particle" style="top:20%;left:36%">🍃</span>
        <span class="scene-particle" style="top:38%;left:56%;animation-delay:1.5s">✨</span>
        <span class="scene-particle" style="top:18%;right:20%;animation-delay:2.6s">🍃</span>
        <span class="scene-grass" style="left:5%">🌲</span>
        <span class="scene-grass" style="right:6%;animation-delay:1.2s">🌳</span>
      `;
      break;
    case 2: // 算术峡谷
      decor.innerHTML = `
        <div class="scene-sun" style="top:14px;left:46%"></div>
        <span class="scene-cloud" style="top:10px;left:10%;opacity:0.5">☁️</span>
        <span class="scene-particle" style="top:24%;left:34%;color:#c2410c;font-weight:900">➕</span>
        <span class="scene-particle" style="top:32%;left:58%;animation-delay:1.6s;color:#9a3412;font-weight:900">✖️</span>
        <span class="scene-particle" style="top:16%;right:18%;animation-delay:2.8s;color:#c2410c;font-weight:900">➗</span>
      `;
      break;
    case 3: // 诗意云海
      decor.innerHTML = `
        <span class="scene-cloud" style="top:8px;left:4%;font-size:30px">☁️</span>
        <span class="scene-cloud" style="top:22px;left:42%;animation-delay:-6s;font-size:28px">☁️</span>
        <span class="scene-cloud" style="top:10px;right:12%;animation-delay:-11s;font-size:24px">☁️</span>
        <span class="scene-particle" style="top:28%;left:32%">🌸</span>
        <span class="scene-particle" style="top:20%;left:62%;animation-delay:1.7s">🌸</span>
        <span class="scene-particle" style="top:40%;left:48%;animation-delay:2.9s">✨</span>
      `;
      break;
    case 4: // 星语城堡
      decor.innerHTML = `
        <div class="scene-star" style="top:14%;left:18%"></div>
        <div class="scene-star" style="top:24%;left:44%;animation-delay:0.8s"></div>
        <div class="scene-star" style="top:16%;left:74%;animation-delay:1.4s"></div>
        <div class="scene-star" style="top:32%;left:84%;animation-delay:0.4s"></div>
        <span class="scene-particle" style="top:12%;left:52%">🌙</span>
        <span class="scene-particle" style="top:34%;left:36%;animation-delay:1.8s">✨</span>
      `;
      break;
    case 5: // 魔法雪原
      decor.innerHTML = `
        <span class="scene-snow" style="left:12%;animation-delay:0s">❄️</span>
        <span class="scene-snow" style="left:28%;animation-delay:1.4s">❄️</span>
        <span class="scene-snow" style="left:48%;animation-delay:0.6s">❄️</span>
        <span class="scene-snow" style="left:66%;animation-delay:2.2s">❄️</span>
        <span class="scene-snow" style="left:84%;animation-delay:3.1s">❄️</span>
      `;
      break;
    case 6: // 黄金沙漠
      decor.innerHTML = `
        <div class="scene-sun" style="top:8px;right:14%"></div>
        <span class="scene-particle" style="top:26%;left:40%">✨</span>
        <span class="scene-particle" style="top:36%;left:60%;animation-delay:1.6s">✨</span>
        <span class="scene-grass" style="left:7%">🌵</span>
        <span class="scene-grass" style="right:8%;animation-delay:1.3s">🌵</span>
      `;
      break;
    default: // 星辰之巅
      decor.innerHTML = `
        <div class="scene-shooting-star"></div>
        <div class="scene-star" style="top:12%;left:14%"></div>
        <div class="scene-star" style="top:26%;left:34%;animation-delay:0.6s"></div>
        <div class="scene-star" style="top:16%;left:56%;animation-delay:1.3s"></div>
        <div class="scene-star" style="top:22%;left:82%;animation-delay:0.9s"></div>
        <span class="scene-particle" style="top:32%;left:48%">🌟</span>
      `;
      break;
  }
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

  // 错题小红点 & 每日任务可领取提示点
  const mCount = state.mistakes.length;
  const mBadge = $('mistake-count');
  mBadge.textContent = mCount;
  mBadge.classList.toggle('hidden', mCount === 0);

  ensureDailyFresh(state);
  const readyQuests = DAILY_QUESTS.filter(q => !state.daily.claimed[q.id] && q.getVal(state.daily) >= q.target).length;
  const qDot = $('quest-ready-dot');
  if (qDot) {
    qDot.textContent = readyQuests;
    qDot.classList.toggle('hidden', readyQuests === 0);
  }

  // 提示按钮价格（小鹦鹉半价）
  const hintCost = (state.pets && state.pets.active === 'parrot') ? 5 : 10;
  const hintBtn = $('btn-hint');
  if (hintBtn) hintBtn.textContent = `💡 提示 (${hintCost}💰)`;

  // 5关章节小地图
  renderChapterMap();

  // 萌宠展示
  const petEl = $('pet-companion');
  if (petEl) {
    const activePet = state.pets ? state.pets.active : null;
    if (activePet) {
      petEl.classList.remove('hidden');
      if (petEl.dataset.petId !== activePet) {
        petEl.innerHTML = renderPetSVG(activePet);
        petEl.dataset.petId = activePet;
      }
    } else {
      petEl.classList.add('hidden');
      petEl.dataset.petId = '';
    }
  }

  // 关卡信息
  $('stage-label').textContent = reviewMode ? '错题复仇' : `第 ${state.stage} 关`;
  const zoneIdx = Math.floor((state.stage - 1) / 5) % ZONES.length;
  $('stage-zone').textContent = reviewMode ? `剩余 ${reviewQueue.length} 道错题` : ZONES[zoneIdx];
  $('best-stage').textContent = state.bestStage;
  $('boss-tag').classList.toggle('hidden', reviewMode || !currentEnemy.isBoss);
  const reviewTag = $('review-tag');
  if (reviewTag) {
    reviewTag.classList.toggle('hidden', !reviewMode);
    reviewTag.textContent = `⚔️ 错题复仇战 (剩${reviewQueue.length}题)`;
  }
  const exitReviewBtn = $('btn-exit-review');
  if (exitReviewBtn) exitReviewBtn.classList.toggle('hidden', !reviewMode);
  renderSceneDecor(zoneIdx, currentEnemy.isBoss);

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
  $('btn-ult').classList.toggle('hidden', reviewMode || ultPct < 100);

  // 怪物信息
  $('enemy-name').textContent = currentEnemy.name;
  $('enemy-type-tag').textContent = currentEnemy.isReview ? '错题怪' : (currentEnemy.isBoss ? 'BOSS' : '小怪');
  const ePct = Math.max(0, Math.min(100, (currentEnemy.hp / currentEnemy.maxHp) * 100));
  $('enemy-hp-bar').style.width = `${ePct}%`;
  $('enemy-hp-text').textContent = `${currentEnemy.hp} / ${currentEnemy.maxHp}`;
  $('enemy-atk').textContent = currentEnemy.atk;
  $('enemy-drop-hint').textContent = currentEnemy.isReview ? '消灭错题 + 金币' : (currentEnemy.isBoss ? '必掉高阶装备' : '装备 + 金币');

  const heroSpriteEl = $('hero-sprite');
  const eq = state.equipped;
  const heroKey = ['weapon', 'armor', 'accessory', 'boots']
    .map(k => eq[k] ? `${eq[k].rarity}:${eq[k].enhance || 0}` : 'none')
    .join('|');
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
    card.className = `equip-slot rarity-${item.rarity}${item.enhance > 0 ? ' enhanced' : ''}`;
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
function buildPlayableReviewQuestion(m) {
  let subjectKey = m.subjectKey;
  if (!subjectKey) {
    if ((m.subject || '').includes('数学')) subjectKey = 'math';
    else if ((m.subject || '').includes('英语')) subjectKey = 'english';
    else subjectKey = 'chinese';
  }

  let options = Array.isArray(m.options) && m.options.length >= 2 ? m.options.slice() : null;
  if (!options) {
    const numVal = Number(m.answer);
    if (!Number.isNaN(numVal) && String(numVal) === String(m.answer).trim()) {
      options = makeNumericOptions(numVal, 8, 0);
    } else {
      options = [m.answer, '选项一', '选项二', '选项三'];
    }
  }
  if (!options.includes(m.answer)) {
    options[0] = m.answer;
  }

  return {
    subject: subjectKey,
    category: `错题复仇·${m.category}`,
    q: m.q,
    options: shuffle(options),
    answer: m.answer,
    explain: m.explain,
    speak: m.speak || ''
  };
}

function loadNextQuestion() {
  questionLocked = false;
  hintUsedOnCurrent = false;
  if (reviewMode && reviewQueue.length > 0) {
    currentQuestion = buildPlayableReviewQuestion(reviewQueue[0]);
  } else {
    currentQuestion = getNextQuestion(state.grade, state.subject);
  }

  const subMeta = SUBJECT_META[currentQuestion.subject];
  const subTag = $('q-subject-tag');
  subTag.textContent = subMeta.label;
  subTag.style.background = subMeta.bg;
  subTag.style.color = subMeta.color;

  $('q-category-tag').textContent = currentQuestion.category;
  const gObj = GRADES.find(g => g.id === state.grade);
  $('q-grade-tag').textContent = gObj ? gObj.label : '二年级上';

  // 全科语音读题 / 英语发音按钮
  const speakBtn = $('btn-speak');
  if ('speechSynthesis' in window) {
    speakBtn.classList.remove('hidden');
    speakBtn.textContent = (currentQuestion.subject === 'english' && currentQuestion.speak)
      ? '🔊 听发音'
      : '🔊 读题';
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
  // 记录统计与每日任务进度
  ensureDailyFresh(state);
  state.stats.totalAnswered += 1;
  state.daily.answered += 1;
  const subStatKey = currentQuestion.subject;
  if (state.stats.bySubject && state.stats.bySubject[subStatKey]) {
    state.stats.bySubject[subStatKey].total += 1;
  }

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
    state.stats.totalCorrect += 1;
    state.daily.correct += 1;
    if (state.stats.bySubject && state.stats.bySubject[subStatKey]) {
      state.stats.bySubject[subStatKey].right += 1;
    }
    if (state.combo > state.stats.maxCombo) state.stats.maxCombo = state.combo;
    if (state.combo > state.daily.maxCombo) state.daily.maxCombo = state.combo;
    state.ultCharge = Math.min(100, state.ultCharge + (state.combo >= 3 ? 34 : 25));

    const stats = getHeroStats();
    const isCrit = Math.random() * 100 < stats.crit;
    playTone(isCrit ? 'crit' : 'correct', { combo: state.combo });

    if (reviewMode) {
      const dmg = 100;
      currentEnemy.hp = Math.max(0, currentEnemy.hp - dmg);
      triggerAnim('hero-fighter', 'attack-right');
      triggerAnim('enemy-fighter', 'hit');
      spawnVfx(isCrit ? 'crit' : 'slash', 'enemy');
      spawnFloatText('enemy', '✨ 消灭错题!', 'crit');

      // 从复仇队列与错题本中移除该题
      reviewQueue.shift();
      state.mistakes = state.mistakes.filter(m => m.q !== currentQuestion.q);
      state.stats.reviewCleared += 1;

      const coinGain = 8 + (state.pets?.active === 'fox' ? 3 : 0);
      state.coins += coinGain;
      if (stats.heal > 0 && state.heroHp < stats.maxHp) {
        const actualHeal = Math.min(stats.maxHp - state.heroHp, stats.heal);
        state.heroHp += actualHeal;
        spawnVfx('heal', 'hero');
        spawnFloatText('hero', `+${actualHeal} ❤️`, 'heal');
      }

      fb.classList.add('ok');
      $('feedback-title').textContent = `🎉 消灭错题！已从错题本移除，奖励 +${coinGain} 金币！`;
      $('feedback-explain').textContent = currentQuestion.explain;
      addLog(`⚔️ 错题复仇成功！消灭了【${currentQuestion.category.replace('错题复仇·', '')}】，获得 +${coinGain} 金币！`, 'log-good');

      checkAchievements();
      updateUI();
      saveState();

      if (reviewQueue.length === 0) {
        setTimeout(() => exitMistakeReview(true), 950);
      } else {
        setTimeout(() => loadNextQuestion(), 900);
      }
      return;
    }

    const comboMult = 1 + Math.min(0.8, (state.combo - 1) * 0.12);
    let dmg = Math.round(stats.atk * comboMult * (isCrit ? 1.65 : 1));
    dmg = Math.max(5, dmg);

    currentEnemy.hp = Math.max(0, currentEnemy.hp - dmg);
    triggerAnim('hero-fighter', 'attack-right');
    triggerAnim('enemy-fighter', 'hit');
    spawnVfx(isCrit ? 'crit' : 'slash', 'enemy');
    spawnFloatText('enemy', isCrit ? `💥 -${dmg}` : `-${dmg}`, isCrit ? 'crit' : 'dmg');

    // 答对回血
    if (stats.heal > 0 && state.heroHp < stats.maxHp) {
      const actualHeal = Math.min(stats.maxHp - state.heroHp, stats.heal);
      state.heroHp += actualHeal;
      spawnVfx('heal', 'hero');
      spawnFloatText('hero', `+${actualHeal} ❤️`, 'heal');
    }

    // 答对小额金币奖励（小狐狸额外 +3）
    const coinGain = (state.subject === 'all' ? 4 : 3) + (state.combo >= 3 ? 2 : 0) + (state.pets?.active === 'fox' ? 3 : 0);
    state.coins += coinGain;

    fb.classList.add('ok');
    $('feedback-title').textContent = isCrit ? `💥 暴击！造成 ${dmg} 点伤害！` : `✅ 回答正确！造成 ${dmg} 点伤害！`;
    $('feedback-explain').textContent = currentQuestion.explain;
    addLog(`答对【${currentQuestion.category}】，对 ${currentEnemy.name} 造成 ${dmg} 伤害！`, 'log-good');

    checkAchievements();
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

    if (reviewMode) {
      // 复仇模式答错：将本题排到队列末尾再战，且不会导致战败
      if (reviewQueue.length > 1) {
        reviewQueue.push(reviewQueue.shift());
      }
    } else {
      // 记录到错题本（去重）
      recordMistake(currentQuestion);
    }

    // 怪物反击
    const stats = getHeroStats();
    const dodged = Math.random() * 100 < stats.dodge;
    playTone('wrong', { dodged });
    triggerAnim('enemy-fighter', 'attack-left');
    if (dodged) {
      setTimeout(() => playTone('dodge'), 90);
      spawnVfx('dodge', 'hero');
      spawnFloatText('hero', '💨 闪避！', 'dodge');
      addLog(`答错了，但灵活闪避了 ${currentEnemy.name} 的攻击！`, 'log-bad');
    } else {
      const dmg = Math.max(2, currentEnemy.atk - Math.floor(stats.def * 0.7));
      const minHp = reviewMode ? 1 : 0;
      state.heroHp = Math.max(minHp, state.heroHp - dmg);
      triggerAnim('hero-fighter', 'hit');
      spawnVfx('claw', 'hero');
      spawnFloatText('hero', `-${dmg}`, 'dmg');
      addLog(`答错了！${currentEnemy.name} 反击造成 ${dmg} 点伤害。`, 'log-bad');
    }

    fb.classList.add('bad');
    $('feedback-title').textContent = `❌ 正确答案是：${currentQuestion.answer}`;
    $('feedback-explain').textContent = `（${currentQuestion.explain}）`;
    $('btn-next-q').classList.remove('hidden');

    updateUI();
    saveState();

    if (!reviewMode && state.heroHp <= 0) {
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
      subjectKey: qObj.subject,
      category: qObj.category,
      q: qObj.q,
      options: Array.isArray(qObj.options) ? qObj.options.slice() : null,
      answer: qObj.answer,
      explain: qObj.explain,
      speak: qObj.speak || ''
    });
    if (state.mistakes.length > 50) state.mistakes.pop();
  }
}

// ============================================================
// 错题复仇战（重做错题、消灭错题怪）
// ============================================================
function startMistakeReview(singleIndex = null) {
  if (state.mistakes.length === 0) return;

  if (!reviewMode) {
    reviewSavedEnemy = currentEnemy;
  }
  reviewQueue = singleIndex !== null && state.mistakes[singleIndex]
    ? [state.mistakes[singleIndex]]
    : state.mistakes.slice();
  reviewMode = true;

  const isBigBoss = reviewQueue.length >= 3;
  const tpl = isBigBoss
    ? { name: '错题大魔王', type: 'boss', color: '#7c3aed', accent: '#f472b6' }
    : { name: '错题小怪', type: 'ghost', color: '#a855f7', accent: '#e9d5ff' };

  currentEnemy = {
    name: `${tpl.name} (${reviewQueue.length}题)`,
    isBoss: isBigBoss,
    isReview: true,
    template: tpl,
    maxHp: reviewQueue.length * 100,
    hp: reviewQueue.length * 100,
    atk: 6
  };

  $('mistakes-modal').classList.add('hidden');
  playTone(isBigBoss ? 'bossAppear' : 'click');
  if (window.SoundEngine) {
    window.SoundEngine.setTheme(isBigBoss ? 'boss' : 'adventure');
  }
  addLog(`🔥 进入【错题复仇战】！共 ${reviewQueue.length} 道错题，答对即可消灭它们！`, 'log-loot');
  updateUI();
  loadNextQuestion();
}

function exitMistakeReview(completed = false) {
  if (!reviewMode) return;
  reviewMode = false;
  reviewQueue = [];

  if (completed) {
    const bonus = 15;
    state.coins += bonus;
    playTone('levelup');
    spawnVfx('equip', 'hero');
    spawnFloatText('hero', `🏆 +${bonus}💰`, 'crit');
    addLog(`🏆 错题复仇战大获全胜！额外奖励 +${bonus} 金币，返回冒险主线！`, 'log-loot');
  } else {
    playTone('click');
    addLog('↩ 已退出错题复仇战，回到正常闯关进度。');
  }

  if (reviewSavedEnemy) {
    currentEnemy = reviewSavedEnemy;
    reviewSavedEnemy = null;
  } else {
    spawnEnemyForStage(state.stage);
  }
  if (window.SoundEngine) {
    window.SoundEngine.setTheme(currentEnemy.isBoss ? 'boss' : 'adventure');
  }
  saveState();
  updateUI();
  loadNextQuestion();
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
  spawnVfx('ult', 'enemy');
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
  spawnVfx('heal', 'hero');
  spawnFloatText('hero', `+${healAmt} 🧪`, 'heal');
  addLog(`喝下回血药水，恢复了 ${healAmt} 点生命值！`, 'log-good');
  updateUI();
  saveState();
}

function useHint() {
  if (questionLocked || hintUsedOnCurrent) return;
  const cost = (state.pets && state.pets.active === 'parrot') ? 5 : 10;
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

  // 生成新装备并记录图鉴
  const dropSubject = state.subject === 'all' ? 'all' : lastSubject;
  pendingLoot = generateEquipmentDrop(state.stage, dropSubject, isBoss);
  if (isBoss) {
    state.stats.bossesDefeated += 1;
    ensureDailyFresh(state);
    state.daily.bosses += 1;
  }
  if (!state.codex.some(c => c.name === pendingLoot.name)) {
    state.codex.unshift({ name: pendingLoot.name, rarity: pendingLoot.rarity, slot: pendingLoot.slot });
  }
  checkAchievements(pendingLoot);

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
  spawnVfx('equip', 'hero');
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
  const startBtn = $('btn-start-review');
  if (state.mistakes.length === 0) {
    list.innerHTML = '<div class="mistake-item">🎉 太棒了！目前还没有错题，继续保持！</div>';
    if (startBtn) startBtn.classList.add('hidden');
  } else {
    if (startBtn) {
      startBtn.classList.remove('hidden');
      startBtn.textContent = `⚔️ 挑战错题怪（全部 ${state.mistakes.length} 题）`;
    }
    list.innerHTML = state.mistakes.map((m, idx) => `
      <div class="mistake-item">
        <div class="mistake-body">
          <div class="mistake-q">[${m.subject} · ${m.category}] ${m.q}</div>
          <div class="mistake-ans">✅ 正确答案：${m.answer}</div>
          <div class="mistake-exp">💡 解析：${m.explain}</div>
        </div>
        <button class="btn-retry-one" data-idx="${idx}" title="单独重练这一题">⚔️ 重练</button>
      </div>
    `).join('');
    list.querySelectorAll('.btn-retry-one').forEach(btn => {
      btn.addEventListener('click', () => {
        startMistakeReview(Number(btn.dataset.idx));
      });
    });
  }
  $('mistakes-modal').classList.remove('hidden');
}

// ============================================================
// 5关章节小地图 + 成就系统 + 成长中心（任务/报告/萌宠/图鉴/护眼）
// ============================================================
function renderChapterMap() {
  const el = $('chapter-map');
  if (!el) return;
  const chapterStart = Math.floor((state.stage - 1) / 5) * 5 + 1;
  const parts = [];
  for (let i = 0; i < 5; i++) {
    const stg = chapterStart + i;
    const isBossNode = i === 4;
    const isDone = stg < state.stage;
    const isCurrent = stg === state.stage && !reviewMode;
    const cls = [
      'map-node',
      isDone ? 'done' : '',
      isCurrent ? 'current' : '',
      isBossNode ? 'boss' : ''
    ].filter(Boolean).join(' ');
    const icon = isDone ? '✓' : (isBossNode ? '👑' : stg);
    parts.push(`
      <div class="${cls}">
        <div class="map-dot">${icon}</div>
        <span>${isBossNode ? 'BOSS' : `第${stg}关`}</span>
      </div>
    `);
    if (i < 4) {
      parts.push(`<div class="map-line ${isDone ? 'done' : ''}"></div>`);
    }
  }
  el.innerHTML = parts.join('');
}

let achToastTimer = null;
function showAchievementToast(text) {
  const el = $('ach-toast');
  if (!el) return;
  el.textContent = text;
  el.classList.remove('hidden');
  clearTimeout(achToastTimer);
  achToastTimer = setTimeout(() => el.classList.add('hidden'), 2800);
}

function checkAchievements(droppedItem = null) {
  const checks = {
    first_win: state.stats.totalCorrect >= 1,
    combo_5: state.stats.maxCombo >= 5,
    combo_10: state.stats.maxCombo >= 10,
    boss_1: state.stats.bossesDefeated >= 1,
    review_1: state.stats.reviewCleared >= 1,
    gear_rare: droppedItem ? getRarityRank(droppedItem.rarity) >= 2 : state.codex.some(c => getRarityRank(c.rarity) >= 2)
  };
  for (const ach of ACHIEVEMENTS) {
    if (!state.achievements.includes(ach.id) && checks[ach.id]) {
      state.achievements.push(ach.id);
      state.coins += ach.reward;
      playTone('levelup');
      showAchievementToast(`🏅 解锁成就【${ach.title}】+${ach.reward}💰`);
      addLog(`🏅 解锁成就【${ach.title}】（${ach.desc}），奖励 +${ach.reward} 金币！`, 'log-loot');
    }
  }
}

function openProgressModal(tabName) {
  if (tabName) currentProgressTab = tabName;
  ensureDailyFresh(state);
  document.querySelectorAll('.prog-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === currentProgressTab);
  });
  const eyeSel = $('eyecare-select');
  if (eyeSel) eyeSel.value = String(state.eyeCareMinutes || 0);
  updateEyeCareStatusText();
  renderProgressTab();
  $('progress-modal').classList.remove('hidden');
}

function renderProgressTab() {
  const body = $('progress-body');
  if (!body) return;

  if (currentProgressTab === 'quests') {
    body.innerHTML = DAILY_QUESTS.map(q => {
      const val = Math.min(q.target, q.getVal(state.daily));
      const pct = Math.round((val / q.target) * 100);
      const claimed = !!state.daily.claimed[q.id];
      const canClaim = !claimed && val >= q.target;
      return `
        <div class="quest-item">
          <div class="quest-info">
            <div class="quest-title">${q.title}</div>
            <div class="quest-bar-wrap"><div class="quest-bar" style="width:${pct}%"></div></div>
            <div class="quest-meta">进度 ${val} / ${q.target} · 奖励 +${q.reward} 💰</div>
          </div>
          <button class="btn-claim ${claimed ? 'claimed' : ''}" data-qid="${q.id}" ${canClaim ? '' : 'disabled'}>
            ${claimed ? '✅ 已领取' : (canClaim ? `🎁 领 +${q.reward}💰` : '进行中')}
          </button>
        </div>
      `;
    }).join('');
    body.querySelectorAll('.btn-claim[data-qid]').forEach(btn => {
      btn.addEventListener('click', () => {
        const q = DAILY_QUESTS.find(x => x.id === btn.dataset.qid);
        if (!q || state.daily.claimed[q.id] || q.getVal(state.daily) < q.target) return;
        state.daily.claimed[q.id] = true;
        state.coins += q.reward;
        playTone('coin');
        spawnVfx('equip', 'hero');
        addLog(`🎁 完成每日任务【${q.title}】，领取 +${q.reward} 金币！`, 'log-loot');
        updateUI();
        saveState();
        renderProgressTab();
      });
    });
  } else if (currentProgressTab === 'stats') {
    const s = state.stats;
    const acc = s.totalAnswered > 0 ? Math.round((s.totalCorrect / s.totalAnswered) * 100) : 0;
    const rows = [
      { key: 'chinese', label: '📖 语文', color: '#ef4444' },
      { key: 'math',    label: '🔢 数学', color: '#3b82f6' },
      { key: 'english', label: '🔤 英语', color: '#8b5cf6' }
    ].map(sub => {
      const d = s.bySubject[sub.key] || { right: 0, total: 0 };
      const rate = d.total > 0 ? Math.round((d.right / d.total) * 100) : 0;
      return `
        <div class="stat-bar-row">
          <div class="stat-bar-top">
            <span>${sub.label}</span>
            <span>正确率 ${rate}%（${d.right} / ${d.total} 题）</span>
          </div>
          <div class="quest-bar-wrap">
            <div class="quest-bar" style="width:${rate}%;background:${sub.color}"></div>
          </div>
        </div>
      `;
    }).join('');
    body.innerHTML = `
      <div class="stat-summary-grid">
        <div class="stat-summary-box">
          <div class="stat-summary-num">${s.totalAnswered}</div>
          <div class="stat-summary-lbl">累计答题</div>
        </div>
        <div class="stat-summary-box">
          <div class="stat-summary-num">${acc}%</div>
          <div class="stat-summary-lbl">总正确率</div>
        </div>
        <div class="stat-summary-box">
          <div class="stat-summary-num">${s.maxCombo}</div>
          <div class="stat-summary-lbl">最高连击</div>
        </div>
      </div>
      ${rows}
      <div class="quest-meta" style="text-align:center">今日已答 ${state.daily.answered} 题（答对 ${state.daily.correct} 题）· 累计击败 BOSS ${s.bossesDefeated} 次 · 消灭错题 ${s.reviewCleared} 道</div>
    `;
  } else if (currentProgressTab === 'pets') {
    body.innerHTML = `
      <div class="pet-grid">
        ${PETS_CONFIG.map(pet => {
          const unlocked = state.pets.unlocked.includes(pet.id);
          const isActive = state.pets.active === pet.id;
          return `
            <div class="pet-card ${isActive ? 'active' : ''}">
              <div class="pet-avatar">${renderPetSVG(pet.id)}</div>
              <div class="pet-name">${pet.name}</div>
              <div class="pet-buff">${pet.buff}</div>
              <button class="btn-pet-action ${isActive ? 'equipped' : (unlocked ? '' : 'buy')}" data-pet="${pet.id}">
                ${isActive ? '✅ 出战中' : (unlocked ? '🐾 点击出战' : `💰 ${pet.cost} 解锁`)}
              </button>
            </div>
          `;
        }).join('')}
      </div>
    `;
    body.querySelectorAll('.btn-pet-action').forEach(btn => {
      btn.addEventListener('click', () => {
        const pet = PETS_CONFIG.find(p => p.id === btn.dataset.pet);
        if (!pet) return;
        const unlocked = state.pets.unlocked.includes(pet.id);
        if (!unlocked) {
          if (state.coins < pet.cost) {
            playTone('error');
            addLog(`金币不足！解锁【${pet.name}】需要 ${pet.cost} 金币。`, 'log-bad');
            return;
          }
          state.coins -= pet.cost;
          state.pets.unlocked.push(pet.id);
          state.pets.active = pet.id;
          playTone('levelup');
          spawnVfx('equip', 'hero');
          addLog(`🐾 成功解锁并出战萌宠【${pet.name}】（${pet.buff}）！`, 'log-loot');
        } else {
          state.pets.active = state.pets.active === pet.id ? null : pet.id;
          playTone('equip');
          if (state.pets.active) {
            spawnVfx('equip', 'hero');
            addLog(`🐾 萌宠【${pet.name}】已上阵助战！`, 'log-good');
          } else {
            addLog(`🐾 萌宠【${pet.name}】已回营地休息。`);
          }
        }
        updateUI();
        saveState();
        renderProgressTab();
      });
    });
  } else {
    const badgesHtml = ACHIEVEMENTS.map(a => {
      const ok = state.achievements.includes(a.id);
      return `
        <div class="badge-card ${ok ? 'unlocked' : ''}">
          <span class="badge-icon">${a.icon}</span>
          <div>
            <div class="badge-title">${a.title} ${ok ? '✅' : ''}</div>
            <div class="badge-desc">${a.desc} (+${a.reward}💰)</div>
          </div>
        </div>
      `;
    }).join('');
    const codexHtml = state.codex.length === 0
      ? '<span class="quest-meta">击败怪物获得新装备后，会自动收录进图鉴！</span>'
      : state.codex.slice(0, 24).map(c => {
          const rObj = RARITIES.find(r => r.id === c.rarity) || RARITIES[0];
          const meta = SLOT_META[c.slot] || { icon: '🎁' };
          return `<span class="codex-chip" style="border-color:${rObj.color};color:${rObj.color}">${meta.icon} ${c.name}</span>`;
        }).join('');
    body.innerHTML = `
      <div class="badge-grid">${badgesHtml}</div>
      <div class="codex-section">
        <div class="codex-title">🎒 装备图鉴（已收录 ${state.codex.length} 件）</div>
        <div class="codex-tags">${codexHtml}</div>
      </div>
    `;
  }
}

function updateEyeCareStatusText() {
  const st = $('eyecare-status');
  if (!st) return;
  st.textContent = state.eyeCareMinutes > 0
    ? `已开启（每 ${state.eyeCareMinutes} 分钟提醒）`
    : '已关闭';
}

function resetEyeCareTimer() {
  if (eyeCareTimer) {
    clearTimeout(eyeCareTimer);
    eyeCareTimer = null;
  }
  updateEyeCareStatusText();
  const mins = Number(state.eyeCareMinutes || 0);
  if (mins > 0) {
    eyeCareTimer = setTimeout(() => {
      playTone('hint');
      $('eyecare-msg').textContent = `小勇士已经连续学习 ${mins} 分钟啦！请眺望远处 20 秒、放松双眼后再继续冒险！`;
      $('eyecare-modal').classList.remove('hidden');
    }, mins * 60 * 1000);
  }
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
    if (reviewMode) exitMistakeReview(false);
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
      if (reviewMode) exitMistakeReview(false);
      state.subject = btn.dataset.subject;
      addLog(`📚 已切换学习科目：${btn.textContent}`);
      updateUI();
      saveState();
      loadNextQuestion();
    });
  });

  // 全科语音读题 / 英语发音（朗读时自动压低背景音乐音量）
  $('btn-speak').addEventListener('click', () => {
    if (!currentQuestion || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const isEn = currentQuestion.subject === 'english' && currentQuestion.speak;
    const textToRead = isEn
      ? currentQuestion.speak
      : currentQuestion.q
          .replace(/（\s*）/g, '括号')
          .replace(/\(\s*\)/g, '括号')
          .replace(/×/g, '乘以')
          .replace(/÷/g, '除以')
          .replace(/=/g, '等于')
          .replace(/\+/g, '加')
          .replace(/-/g, '减');
    const utter = new SpeechSynthesisUtterance(textToRead);
    utter.lang = isEn ? 'en-US' : 'zh-CN';
    utter.rate = isEn ? 0.85 : 0.95;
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
    spawnVfx('equip', 'hero');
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

  // 错题本弹窗 & 错题复仇战
  $('btn-mistakes').addEventListener('click', () => {
    playTone('click');
    openMistakesModal();
  });
  $('btn-start-review').addEventListener('click', () => startMistakeReview(null));
  $('btn-exit-review').addEventListener('click', () => exitMistakeReview(false));
  $('btn-close-mistakes').addEventListener('click', () => {
    playTone('click');
    $('mistakes-modal').classList.add('hidden');
  });

  // 成长中心弹窗（任务 / 报告 / 萌宠 / 成就 / 护眼）
  $('btn-progress').addEventListener('click', () => {
    playTone('click');
    openProgressModal();
  });
  $('btn-close-progress').addEventListener('click', () => {
    playTone('click');
    $('progress-modal').classList.add('hidden');
  });
  document.querySelectorAll('.prog-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      playTone('click');
      currentProgressTab = btn.dataset.tab;
      document.querySelectorAll('.prog-tab').forEach(b => b.classList.toggle('active', b === btn));
      renderProgressTab();
    });
  });
  $('eyecare-select').addEventListener('change', e => {
    playTone('click');
    state.eyeCareMinutes = Number(e.target.value || 0);
    saveState();
    resetEyeCareTimer();
  });
  $('btn-eyecare-ok').addEventListener('click', () => {
    playTone('click');
    $('eyecare-modal').classList.add('hidden');
    resetEyeCareTimer();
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

  // 启动首关与护眼计时器
  resetEyeCareTimer();
  spawnEnemyForStage(state.stage);
  const gObj = GRADES.find(g => g.id === state.grade);
  addLog(`✨ 欢迎回来！当前年级【${gObj ? gObj.label : '二年级上'}】，答对题目打败怪物就能爆装备！`, 'log-loot');
  updateUI();
  loadNextQuestion();
}

document.addEventListener('DOMContentLoaded', init);
