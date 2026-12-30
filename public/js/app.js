// 霍格沃茨秘典 · 哈利·波特综合百科全书主应用逻辑

import { FACTIONS, RELATION_TYPES, CHARACTERS, RELATIONSHIPS } from './data/characters.js';
import { ERAS, EVENT_CATEGORIES, TIMELINE_EVENTS, HORCRUX_TRACKER } from './data/timeline.js';
import { SPELL_CATEGORIES, SPELLS } from './data/spells.js';
import { ARTIFACT_CATEGORIES, ELDER_WAND_LINEAGE, ARTIFACTS } from './data/artifacts.js';
import { HOUSES, ORGANIZATIONS, LOCATIONS, POTIONS, CREATURES } from './data/world.js';
import { RelationshipGraph } from './graph.js?v=2';

// 快速索引映射
const charMap = new Map(CHARACTERS.map((c) => [c.id, c]));
const eventMap = new Map(TIMELINE_EVENTS.map((e) => [e.id, e]));
const spellMap = new Map(SPELLS.map((s) => [s.id, s]));
const artifactMap = new Map(ARTIFACTS.map((a) => [a.id, a]));
const houseMap = new Map(HOUSES.map((h) => [h.id, h]));
const locMap = new Map(LOCATIONS.map((l) => [l.id, l]));
const potionMap = new Map(POTIONS.map((p) => [p.id, p]));
const creatureMap = new Map(CREATURES.map((c) => [c.id, c]));

// XSS 安全转义
function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// 应用状态
const state = {
  section: 'overview',
  timelineView: 'events',
  timelineEra: 'all',
  timelineCat: 'all',
  timelineQuery: '',
  expandedEvents: new Set(),
  charView: 'graph',
  charFaction: 'all',
  charHouse: 'all',
  charQuery: '',
  spellCat: 'all',
  spellDiff: 'all',
  spellQuery: '',
  artifactCat: 'all',
  artifactQuery: '',
  selectedHallow: 'elder_wand',
  maraudersOpen: false,
  locType: 'all',
  compView: 'potions',
  potionQuery: '',
  creatureRating: 'all',
  creatureQuery: '',
  drawerStack: [],
  currentLore: null,
  graph: null
};

// 初始化主题（记忆偏好）
function initTheme() {
  let saved = null;
  try {
    saved = localStorage.getItem('hp_encyclopedia_theme');
  } catch {
    saved = null;
  }
  applyTheme(saved === 'candlelight' ? 'candlelight' : 'parchment');
  document.getElementById('theme-toggle-btn').addEventListener('click', () => {
    const next =
      document.documentElement.dataset.theme === 'candlelight' ? 'parchment' : 'candlelight';
    applyTheme(next);
    try {
      localStorage.setItem('hp_encyclopedia_theme', next);
    } catch {
      // ignore storage failure
    }
  });
}

function applyTheme(mode) {
  if (mode === 'candlelight') {
    document.documentElement.dataset.theme = 'candlelight';
    document.getElementById('theme-label').textContent = '典籍羊皮纸';
    document.getElementById('theme-icon').innerHTML =
      '<circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" /><line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" /><line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" /><line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />';
  } else {
    delete document.documentElement.dataset.theme;
    document.getElementById('theme-label').textContent = '禁书区烛光';
    document.getElementById('theme-icon').innerHTML =
      '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />';
  }
  state.graph?.refreshThemeColors();
}

// 卷宗切换
function navigateTo(sectionId, scrollTop = true) {
  const valid = ['overview', 'timeline', 'characters', 'spells', 'artifacts', 'world', 'compendium'];
  if (!valid.includes(sectionId)) return;
  state.section = sectionId;

  document.querySelectorAll('.enc-section').forEach((sec) => {
    sec.classList.toggle('active', sec.id === `section-${sectionId}`);
  });
  document.querySelectorAll('.nav-tab').forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.nav === sectionId);
  });

  if (sectionId === 'characters' && state.charView === 'graph' && !state.graph) {
    initRelationshipGraph();
  }
  if (scrollTop) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function bindNavigation() {
  document.addEventListener('click', (ev) => {
    const navBtn = ev.target.closest('[data-nav]');
    if (navBtn) {
      navigateTo(navBtn.dataset.nav);
      return;
    }
    const xref = ev.target.closest('[data-xref-type]');
    if (xref) {
      openDetail(xref.dataset.xrefType, xref.dataset.xrefId);
    }
  });
}

// ========== 总览页渲染 ==========
function renderOverview() {
  const census = [
    { num: TIMELINE_EVENTS.length, label: '大事记节点' },
    { num: CHARACTERS.length, label: '核心人物档案' },
    { num: RELATIONSHIPS.length, label: '命运羁绊连线' },
    { num: SPELLS.length, label: '典籍收录魔咒' },
    { num: ARTIFACTS.length, label: '神器圣器魔杖' },
    { num: POTIONS.length + CREATURES.length, label: '魔药与神奇生物' }
  ];
  document.getElementById('census-strip').innerHTML = census
    .map(
      (c) => `
      <div class="census-cell">
        <div class="census-num">${c.num}</div>
        <div class="census-label">${esc(c.label)}</div>
      </div>`
    )
    .join('');

  const volumes = [
    {
      roman: 'VOLUME I · CHRONOLOGY',
      title: '完整故事时间线',
      desc: '自公元前382年奥利凡德制杖，跨越四巨头建校、两场巫师战争、七学年主线直至2017年站台尾声，附七大魂器制作与销毁对照表。',
      nav: 'timeline'
    },
    {
      roman: 'VOLUME II · DRAMATIS PERSONAE',
      title: '人物关系网与角色档案',
      desc: '交互式 SVG 关系星图呈现四大阵营、五类羁绊；点击任一人物即可聚焦其关系圈并查阅魔杖、守护神、生平与原著金句。',
      nav: 'characters'
    },
    {
      roman: 'VOLUME III · STANDARD BOOK OF SPELLS',
      title: '咒语典籍大全',
      desc: '系统分类七十四道标准魔咒、防御反咒、黑魔法与不可饶恕咒，详列拉丁词源、发音指引与经典场景，支持模拟杖光施法效果。',
      nav: 'spells'
    },
    {
      roman: 'VOLUME IV · RELICS & WANDS',
      title: '神器、圣器与著名魔杖',
      desc: '交互式死亡圣器三合一符号图解、老魔杖效忠权传承链、活点地图秘密口令彩蛋，以及三十六件圣器魂器奇珍与魔杖档案。',
      nav: 'artifacts'
    },
    {
      roman: 'VOLUME V · GAZETTEER & HOUSES',
      title: '学院、组织与地理志',
      desc: '深度解析格兰芬多、斯莱特林、拉文克劳与赫奇帕奇四大学院徽章与渊源，对比四大势力格局并记录十四处魔法地标。',
      nav: 'world'
    },
    {
      roman: 'VOLUME VI · POTIONS & BEASTS',
      title: '魔药典籍与神奇生物',
      desc: '详述福灵剂、复方汤剂、狼毒药剂等十二剂传奇魔药配方，以及蛇怪、摄魂怪、火龙、凤凰等十四类生物的魔法部分级档案。',
      nav: 'compendium'
    }
  ];

  document.getElementById('volumes-grid').innerHTML = volumes
    .map(
      (v) => `
      <button type="button" class="volume-card" data-nav="${v.nav}">
        <span class="volume-roman">${esc(v.roman)}</span>
        <h3 class="volume-title">${esc(v.title)}</h3>
        <p class="volume-desc">${esc(v.desc)}</p>
        <span class="volume-cta">翻阅本卷 →</span>
      </button>`
    )
    .join('');

  pickRandomLore();
  document.getElementById('lore-shuffle-btn').addEventListener('click', pickRandomLore);
  document.getElementById('lore-open-btn').addEventListener('click', () => {
    if (state.currentLore) {
      openDetail(state.currentLore.type, state.currentLore.id);
    }
  });
}

function buildLorePool() {
  const pool = [];
  for (const e of TIMELINE_EVENTS.filter((ev) => ev.importance >= 3)) {
    pool.push({
      type: 'timeline',
      id: e.id,
      title: `${e.date} · ${e.title}`,
      text: e.details
    });
  }
  for (const a of ARTIFACTS.filter((ar) => ar.category === 'hallows' || ar.category === 'horcruxes' || ar.isMaraudersMap)) {
    pool.push({
      type: 'artifact',
      id: a.id,
      title: `${a.name}（${a.enName}）`,
      text: a.history
    });
  }
  for (const s of SPELLS.filter((sp) => sp.difficulty === '高阶' || sp.difficulty === '禁忌')) {
    pool.push({
      type: 'spell',
      id: s.id,
      title: `${s.name} · ${s.incantation}`,
      text: `${s.effect} ${s.famousMoment}`
    });
  }
  for (const c of CREATURES.filter((cr) => cr.rating === 'XXXXX' || cr.id === 'cr_phoenix')) {
    pool.push({
      type: 'creature',
      id: c.id,
      title: `${c.name}（${c.rating}）`,
      text: `${c.traits} ${c.weaknesses}`
    });
  }
  return pool;
}

const lorePool = buildLorePool();

function pickRandomLore() {
  if (!lorePool.length) return;
  let candidate = lorePool[Math.floor(Math.random() * lorePool.length)];
  if (state.currentLore && lorePool.length > 1 && candidate.id === state.currentLore.id) {
    candidate = lorePool[(lorePool.indexOf(candidate) + 1) % lorePool.length];
  }
  state.currentLore = candidate;
  document.getElementById('lore-title').textContent = candidate.title;
  document.getElementById('lore-text').textContent = candidate.text;
}

// ========== 卷一：时间线与魂器表 ==========
function initTimeline() {
  document.getElementById('era-filter-pills').innerHTML = ERAS.map(
    (era) =>
      `<button type="button" class="pill-btn ${era.id === 'all' ? 'active' : ''}" data-era="${era.id}" title="${esc(era.span)}">${esc(era.name)}</button>`
  ).join('');

  const catButtons = [
    { id: 'all', name: '全部类别' },
    ...Object.values(EVENT_CATEGORIES)
  ];
  document.getElementById('event-cat-pills').innerHTML = catButtons
    .map(
      (cat) =>
        `<button type="button" class="pill-btn ${cat.id === 'all' ? 'active' : ''}" data-evcat="${cat.id}">${esc(cat.name)}</button>`
    )
    .join('');

  document.getElementById('era-filter-pills').addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-era]');
    if (!btn) return;
    state.timelineEra = btn.dataset.era;
    document.querySelectorAll('#era-filter-pills .pill-btn').forEach((b) => {
      b.classList.toggle('active', b === btn);
    });
    renderTimeline();
  });

  document.getElementById('event-cat-pills').addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-evcat]');
    if (!btn) return;
    state.timelineCat = btn.dataset.evcat;
    document.querySelectorAll('#event-cat-pills .pill-btn').forEach((b) => {
      b.classList.toggle('active', b === btn);
    });
    renderTimeline();
  });

  document.getElementById('timeline-search-input').addEventListener('input', (ev) => {
    state.timelineQuery = ev.target.value.trim().toLowerCase();
    renderTimeline();
  });

  document.querySelectorAll('[data-tl-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.timelineView = btn.dataset.tlView;
      document.querySelectorAll('[data-tl-view]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      document.getElementById('timeline-events-view').hidden = state.timelineView !== 'events';
      document.getElementById('timeline-horcruxes-view').hidden = state.timelineView !== 'horcruxes';
    });
  });

  renderTimeline();
  renderHorcruxTable();
}

function renderTimeline() {
  const listEl = document.getElementById('timeline-list');
  const q = state.timelineQuery;
  const filtered = TIMELINE_EVENTS.filter((e) => {
    if (state.timelineEra !== 'all' && e.era !== state.timelineEra) return false;
    if (state.timelineCat !== 'all' && e.category !== state.timelineCat) return false;
    if (q) {
      const hay = `${e.date} ${e.title} ${e.location} ${e.summary} ${e.details} ${e.bookTag}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (!filtered.length) {
    listEl.innerHTML = '<div class="empty-state">未找到符合条件的时间线事件，请尝试调整筛选条件。</div>';
    return;
  }

  listEl.innerHTML = filtered
    .map((e) => {
      const cat = EVENT_CATEGORIES[e.category];
      const expanded = state.expandedEvents.has(e.id);
      const badgeCls =
        e.category === 'battle'
          ? 'crimson'
          : e.category === 'horcrux'
            ? 'emerald'
            : e.category === 'hallows' || e.category === 'turning_point'
              ? 'gold'
              : 'sapphire';

      const charChips = e.relatedCharacters
        .slice(0, 5)
        .map((id) => {
          const c = charMap.get(id);
          return c ? `<button type="button" class="xref-chip" data-xref-type="character" data-xref-id="${esc(id)}">${esc(c.name.split('（')[0])}</button>` : '';
        })
        .join('');
      const artChips = e.relatedArtifacts
        .slice(0, 3)
        .map((id) => {
          const a = artifactMap.get(id);
          return a ? `<button type="button" class="xref-chip" data-xref-type="artifact" data-xref-id="${esc(id)}">✦ ${esc(a.name.split('（')[0])}</button>` : '';
        })
        .join('');
      const spChips = e.relatedSpells
        .slice(0, 2)
        .map((id) => {
          const s = spellMap.get(id);
          return s ? `<button type="button" class="xref-chip" data-xref-type="spell" data-xref-id="${esc(id)}">✧ ${esc(s.name.split('（')[0])}</button>` : '';
        })
        .join('');

      return `
        <article class="timeline-event" data-event-id="${esc(e.id)}">
          <span class="timeline-dot imp-${e.importance}" aria-hidden="true"></span>
          <div class="timeline-top">
            <span class="timeline-date">${esc(e.date)}</span>
            <div class="timeline-tags">
              <span class="meta-badge">${esc(e.bookTag)}</span>
              <span class="meta-badge ${badgeCls}">${esc(cat?.name || e.category)}</span>
            </div>
          </div>
          <h3 class="timeline-title">${esc(e.title)}</h3>
          <div class="timeline-location">地点：${esc(e.location)}</div>
          <p class="timeline-summary">${esc(e.summary)}</p>
          ${expanded ? `<div class="timeline-details">${esc(e.details)}</div>` : ''}
          <div class="chip-list">${charChips}${artChips}${spChips}</div>
          <div class="timeline-actions">
            <button type="button" class="text-link-btn" data-toggle-ev="${esc(e.id)}">${expanded ? '收起考据详述 ▲' : '展开考据详述 ▼'}</button>
            <button type="button" class="text-link-btn" data-xref-type="timeline" data-xref-id="${esc(e.id)}">打开独立档案 →</button>
          </div>
        </article>
      `;
    })
    .join('');

  listEl.querySelectorAll('[data-toggle-ev]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.toggleEv;
      if (state.expandedEvents.has(id)) {
        state.expandedEvents.delete(id);
      } else {
        state.expandedEvents.add(id);
      }
      renderTimeline();
    });
  });
}

function renderHorcruxTable() {
  document.getElementById('horcrux-table-body').innerHTML = HORCRUX_TRACKER.map(
    (h) => `
    <tr>
      <td><strong>#${h.order}</strong></td>
      <td>
        <button type="button" class="text-link-btn" style="text-align:left;font-size:0.9rem;" data-xref-type="artifact" data-xref-id="${esc(h.artifactId)}">${esc(h.name)}</button>
        <div style="font-size:0.78rem;color:var(--ink-muted);margin-top:3px;">${esc(h.note)}</div>
      </td>
      <td>${esc(h.murderVictim)}</td>
      <td>${esc(h.createdYear)}</td>
      <td>${esc(h.hidingPlace)}</td>
      <td><button type="button" class="xref-chip" data-xref-type="character" data-xref-id="${esc(h.destroyerId)}">${esc(h.destroyer)}</button></td>
      <td>${esc(h.weapon)}</td>
      <td>
        <button type="button" class="text-link-btn" data-xref-type="timeline" data-xref-id="${esc(h.eventId)}">${esc(h.destroyedDate)}</button>
      </td>
    </tr>`
  ).join('');
}

// ========== 卷二：人物关系网与档案名录 ==========
function initCharacters() {
  // 子视图切换
  document.querySelectorAll('[data-char-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.charView = btn.dataset.charView;
      document.querySelectorAll('[data-char-view]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      document.getElementById('characters-graph-view').hidden = state.charView !== 'graph';
      document.getElementById('characters-directory-view').hidden = state.charView !== 'directory';
      if (state.charView === 'graph' && !state.graph) {
        initRelationshipGraph();
      }
    });
  });

  // 关系图下拉框与筛选器
  const selectEl = document.getElementById('graph-char-select');
  selectEl.innerHTML =
    '<option value="">快速定位人物节点…</option>' +
    CHARACTERS.map((c) => `<option value="${esc(c.id)}">${esc(c.name)}（${esc(c.house)}）</option>`).join('');

  selectEl.addEventListener('change', () => {
    if (state.graph && selectEl.value) {
      state.graph.focusCharacter(selectEl.value, false);
    }
  });

  document.getElementById('graph-faction-filters').innerHTML = Object.values(FACTIONS)
    .map(
      (f) => `
      <label class="graph-check-label">
        <input type="checkbox" checked data-gfaction="${esc(f.id)}" />
        <span class="legend-swatch" style="background:${esc(f.color)};"></span>
        <span>${esc(f.name)}</span>
      </label>`
    )
    .join('');

  document.getElementById('graph-relation-filters').innerHTML = Object.values(RELATION_TYPES)
    .map(
      (r) => `
      <label class="graph-check-label">
        <input type="checkbox" checked data-grel="${esc(r.id)}" />
        <span class="legend-line" style="color:${esc(r.color)};border-top-style:${r.dash ? 'dashed' : 'solid'};"></span>
        <span>${esc(r.name)}</span>
      </label>`
    )
    .join('');

  const syncGraphFilters = () => {
    if (!state.graph) return;
    const af = new Set();
    document.querySelectorAll('[data-gfaction]:checked').forEach((el) => af.add(el.dataset.gfaction));
    const ar = new Set();
    document.querySelectorAll('[data-grel]:checked').forEach((el) => ar.add(el.dataset.grel));
    state.graph.setFilters({ activeFactions: af, activeRelations: ar });
  };

  document.getElementById('graph-faction-filters').addEventListener('change', syncGraphFilters);
  document.getElementById('graph-relation-filters').addEventListener('change', syncGraphFilters);

  const egoBtn = document.getElementById('graph-ego-toggle');
  egoBtn.addEventListener('click', () => {
    const next = egoBtn.getAttribute('aria-pressed') !== 'true';
    egoBtn.setAttribute('aria-pressed', String(next));
    egoBtn.classList.toggle('btn-primary', next);
    egoBtn.classList.toggle('btn-secondary', !next);
    state.graph?.setEgoOnly(next);
  });

  document.getElementById('graph-clear-focus').addEventListener('click', () => {
    selectEl.value = '';
    state.graph?.clearFocus();
  });

  document.getElementById('graph-zoom-in').addEventListener('click', () => state.graph?.zoomBy(1.2));
  document.getElementById('graph-zoom-out').addEventListener('click', () => state.graph?.zoomBy(0.84));
  document.getElementById('graph-zoom-reset').addEventListener('click', () => state.graph?.fitView());

  // 人物名录筛选
  const fPills = [{ id: 'all', name: '全部阵营' }, ...Object.values(FACTIONS)];
  document.getElementById('char-faction-pills').innerHTML = fPills
    .map(
      (f) => `<button type="button" class="pill-btn ${f.id === 'all' ? 'active' : ''}" data-cfaction="${esc(f.id)}">${esc(f.name)}</button>`
    )
    .join('');

  document.getElementById('char-faction-pills').addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-cfaction]');
    if (!btn) return;
    state.charFaction = btn.dataset.cfaction;
    document.querySelectorAll('#char-faction-pills .pill-btn').forEach((b) => {
      b.classList.toggle('active', b === btn);
    });
    renderCharactersDirectory();
  });

  document.getElementById('char-house-select').addEventListener('change', (ev) => {
    state.charHouse = ev.target.value;
    renderCharactersDirectory();
  });

  document.getElementById('char-search-input').addEventListener('input', (ev) => {
    state.charQuery = ev.target.value.trim().toLowerCase();
    renderCharactersDirectory();
  });

  renderCharactersDirectory();
}

function initRelationshipGraph() {
  state.graph = new RelationshipGraph({
    svgEl: document.getElementById('relationship-svg'),
    stageEl: document.getElementById('relationship-graph-stage'),
    tooltipEl: document.getElementById('graph-tooltip'),
    hintEl: document.getElementById('graph-focus-hint'),
    characters: CHARACTERS,
    relationships: RELATIONSHIPS,
    factions: FACTIONS,
    relationTypes: RELATION_TYPES,
    onSelectCharacter: (charId) => {
      document.getElementById('graph-char-select').value = charId;
      openDetail('character', charId);
    }
  });
}

function renderCharactersDirectory() {
  const grid = document.getElementById('characters-grid');
  const q = state.charQuery;
  const standardHouses = ['格兰芬多', '斯莱特林', '拉文克劳', '赫奇帕奇'];
  const list = CHARACTERS.filter((c) => {
    if (state.charFaction !== 'all' && c.faction !== state.charFaction) return false;
    if (state.charHouse === 'other') {
      if (standardHouses.includes(c.house)) return false;
    } else if (state.charHouse !== 'all' && c.house !== state.charHouse) {
      return false;
    }
    if (q) {
      const hay = `${c.name} ${c.enName} ${c.titles.join(' ')} ${c.wand} ${c.patronus} ${c.summary} ${c.house}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (!list.length) {
    grid.innerHTML = '<div class="empty-state">没有找到符合筛选条件的人物档案。</div>';
    return;
  }

  grid.innerHTML = list
    .map((c) => {
      const f = FACTIONS[c.faction];
      const badgeCls =
        c.faction === 'golden_trio_da'
          ? 'crimson'
          : c.faction === 'order_hogwarts'
            ? 'sapphire'
            : c.faction === 'death_eaters'
              ? 'emerald'
              : 'gold';

      const shortFaction = {
        golden_trio_da: '铁三角 / DA',
        order_hogwarts: '凤凰社 / 教职',
        death_eaters: '食死徒阵营',
        ministry_founders_other: '四巨头 / 魔法部'
      }[c.faction] || '';

      return `
        <article class="archival-card archival-card-clickable" tabindex="0" role="button" data-xref-type="character" data-xref-id="${esc(c.id)}" aria-label="查看${esc(c.name)}档案">
          <div class="card-head">
            <h3 class="card-title">${esc(c.name)}</h3>
            <span class="meta-badge ${badgeCls}">${esc(c.house)}</span>
          </div>
          <div class="card-en">${esc(c.enName)}</div>
          <p class="card-body">${esc(c.summary)}</p>
          <div class="card-foot">
            <span>守护神：${esc(c.patronus.split('（')[0])}</span>
            <span style="color:var(--accent-gold);font-weight:600;white-space:nowrap;">${esc(shortFaction)} →</span>
          </div>
        </article>`;
    })
    .join('');

  grid.querySelectorAll('[role="button"]').forEach((card) => {
    card.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        openDetail('character', card.dataset.xrefId);
      }
    });
  });
}

// ========== 卷三：咒语大全 ==========
function initSpells() {
  document.getElementById('spell-cat-pills').innerHTML = Object.values(SPELL_CATEGORIES)
    .map(
      (cat) => `<button type="button" class="pill-btn ${cat.id === 'all' ? 'active' : ''}" data-scat="${esc(cat.id)}">${esc(cat.name)}</button>`
    )
    .join('');

  document.getElementById('spell-cat-pills').addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-scat]');
    if (!btn) return;
    state.spellCat = btn.dataset.scat;
    document.querySelectorAll('#spell-cat-pills .pill-btn').forEach((b) => {
      b.classList.toggle('active', b === btn);
    });
    renderSpells();
  });

  document.getElementById('spell-diff-select').addEventListener('change', (ev) => {
    state.spellDiff = ev.target.value;
    renderSpells();
  });

  document.getElementById('spell-search-input').addEventListener('input', (ev) => {
    state.spellQuery = ev.target.value.trim().toLowerCase();
    renderSpells();
  });

  renderSpells();
}

function renderSpells() {
  const grid = document.getElementById('spells-grid');
  const q = state.spellQuery;
  const list = SPELLS.filter((s) => {
    if (state.spellCat !== 'all' && s.category !== state.spellCat) return false;
    if (state.spellDiff !== 'all' && s.difficulty !== state.spellDiff) return false;
    if (q) {
      const hay = `${s.name} ${s.incantation} ${s.effect} ${s.etymology} ${s.famousMoment} ${s.lightLabel}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (!list.length) {
    grid.innerHTML = '<div class="empty-state">未找到符合条件的咒语，请尝试更改关键词或分类。</div>';
    return;
  }

  grid.innerHTML = list
    .map((s) => {
      const cat = SPELL_CATEGORIES[s.category];
      const badgeCls =
        s.category === 'unforgivable' || s.category === 'curse'
          ? 'crimson'
          : s.category === 'defense'
            ? 'sapphire'
            : s.category === 'transfig_heal'
              ? 'emerald'
              : 'gold';

      return `
        <article class="archival-card spell-card">
          <div class="spell-header">
            <span class="wand-light-orb" style="background:${esc(s.lightHex)};color:${esc(s.lightHex)};" title="杖光：${esc(s.lightLabel)}"></span>
            <h3 class="card-title" style="flex:1;">${esc(s.name)}</h3>
            <span class="meta-badge ${badgeCls}">${esc(s.difficulty)}</span>
          </div>
          <p class="spell-incantation">${esc(s.incantation)}</p>
          <div class="spell-pron">读音：${esc(s.pronunciation)} · 杖光：${esc(s.lightLabel)}</div>
          <p class="card-body">${esc(s.effect)}</p>
          <div class="card-foot">
            <span>${esc(cat?.name || '')}</span>
            <div style="display:flex;gap:8px;align-items:center;">
              <button type="button" class="spell-cast-btn" data-cast-spell="${esc(s.id)}">✧ 试施此咒</button>
              <button type="button" class="text-link-btn" data-xref-type="spell" data-xref-id="${esc(s.id)}">详情</button>
            </div>
          </div>
        </article>`;
    })
    .join('');

  grid.querySelectorAll('[data-cast-spell]').forEach((btn) => {
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      castSpellPreview(btn.dataset.castSpell, ev);
    });
  });
}

let toastTimer = null;
function castSpellPreview(spellId, ev) {
  const s = spellMap.get(spellId);
  if (!s) return;
  const rect = ev.currentTarget.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;

  const ripple = document.createElement('div');
  ripple.className = 'spell-ripple';
  ripple.style.left = `${x}px`;
  ripple.style.top = `${y}px`;
  ripple.style.background = `radial-gradient(circle, ${s.lightHex} 0%, transparent 72%)`;
  document.body.appendChild(ripple);
  setTimeout(() => ripple.remove(), 1000);

  document.querySelector('.spell-toast')?.remove();
  const toast = document.createElement('div');
  toast.className = 'spell-toast';
  toast.textContent = `“${s.incantation}！” — ${s.name.split('（')[0]}（${s.lightLabel}）`;
  document.body.appendChild(toast);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.remove(), 2200);
}

// ========== 卷四：神器、死亡圣器与魔杖 ==========
function initArtifacts() {
  // 死亡圣器交互 SVG
  const hallowMeta = {
    elder_wand: {
      title: '老魔杖（竖线 · The Elder Wand）',
      desc: '十五英寸接骨木，夜骐尾毛杖芯。唯有击败或缴械前任主人方能赢得效忠，也是唯一能修复折断魔杖的神器。'
    },
    resurrection_stone: {
      title: '复活石（圆环 · The Resurrection Stone）',
      desc: '镶于冈特黑石戒指之上，在掌心旋转三圈即可唤回已故亲友的魂影给予慰藉，但无法真正逆转生死。'
    },
    invisibility_cloak: {
      title: '佩弗利尔隐形衣（三角形 · Cloak of Invisibility）',
      desc: '由伊格诺图斯代代相传至哈利·波特手中，永不磨损褪色，能抵挡普通魔咒探测，是三圣器中最谦逊睿智之选。'
    }
  };

  const selectHallow = (id) => {
    state.selectedHallow = id;
    document.querySelectorAll('.hallow-group').forEach((g) => {
      g.classList.toggle('active', g.dataset.hallow === id);
    });
    document.getElementById('hallow-preview-title').textContent = hallowMeta[id].title;
    document.getElementById('hallow-preview-desc').textContent = hallowMeta[id].desc;
  };

  document.querySelectorAll('.hallow-group').forEach((g) => {
    g.addEventListener('click', () => selectHallow(g.dataset.hallow));
    g.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        selectHallow(g.dataset.hallow);
      }
    });
  });

  document.getElementById('hallow-open-drawer').addEventListener('click', () => {
    openDetail('artifact', state.selectedHallow);
  });
  selectHallow('elder_wand');

  // 老魔杖传承链
  document.getElementById('elder-lineage-track').innerHTML = ELDER_WAND_LINEAGE.map(
    (step) => `
    <div class="lineage-step">
      <div class="lineage-step-num">第 ${step.step} 任</div>
      <div class="lineage-owner">${esc(step.owner)}</div>
      <div class="lineage-period">${esc(step.period)}</div>
      <div class="lineage-method">${esc(step.method)}</div>
    </div>`
  ).join('');

  // 活点地图秘密口令彩蛋
  const mBtn = document.getElementById('marauders-toggle-btn');
  const mContent = document.getElementById('marauders-content');
  mBtn.addEventListener('click', () => {
    state.maraudersOpen = !state.maraudersOpen;
    if (state.maraudersOpen) {
      mBtn.textContent = '恶作剧完毕';
      mContent.innerHTML = `
        <strong style="color:var(--accent-crimson);display:block;margin-bottom:8px;">
          “月亮脸、虫尾巴、大脚板和尖头叉子，隆重献上活点地图。”
        </strong>
        <p style="margin:0 0 8px;">已显露霍格沃茨城堡七条密道：</p>
        <ul style="margin:0;padding-left:18px;font-size:0.86rem;">
          <li>打人柳树洞 → 霍格莫德尖叫棚屋（掠夺者月圆通道）</li>
          <li>三楼独眼驼背女巫雕像 → 蜂蜜公爵糖果店地窖</li>
          <li>四楼镜子后（已塌方）及八楼有求必应屋 → 猪头酒吧阿不福思肖像</li>
          <li>实时脚印警报：<em>西弗勒斯·斯内普正在走廊巡视；小矮星彼得正向礼堂移动…</em></li>
        </ul>`;
    } else {
      mBtn.textContent = '我庄严宣誓我没干好事';
      mContent.textContent =
        '此刻它只是一张泛黄而空白的旧羊皮纸……请以魔杖轻点上方按钮，宣誓开启霍格沃茨秘密通道与四位制造者的留言。';
    }
  });

  // 分类与检索
  document.getElementById('artifact-cat-pills').innerHTML = Object.values(ARTIFACT_CATEGORIES)
    .map(
      (cat) => `<button type="button" class="pill-btn ${cat.id === 'all' ? 'active' : ''}" data-acat="${esc(cat.id)}">${esc(cat.name)}</button>`
    )
    .join('');

  document.getElementById('artifact-cat-pills').addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-acat]');
    if (!btn) return;
    state.artifactCat = btn.dataset.acat;
    document.querySelectorAll('#artifact-cat-pills .pill-btn').forEach((b) => {
      b.classList.toggle('active', b === btn);
    });
    renderArtifacts();
  });

  document.getElementById('artifact-search-input').addEventListener('input', (ev) => {
    state.artifactQuery = ev.target.value.trim().toLowerCase();
    renderArtifacts();
  });

  renderArtifacts();
}

function renderArtifacts() {
  const grid = document.getElementById('artifacts-grid');
  const q = state.artifactQuery;
  const list = ARTIFACTS.filter((a) => {
    if (state.artifactCat !== 'all' && a.category !== state.artifactCat) return false;
    if (q) {
      const hay = `${a.name} ${a.enName} ${a.origin} ${a.powers} ${a.history} ${a.owners.join(' ')} ${a.status}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (!list.length) {
    grid.innerHTML = '<div class="empty-state">未找到符合条件的相关神器或魔杖记录。</div>';
    return;
  }

  grid.innerHTML = list
    .map((a) => {
      const cat = ARTIFACT_CATEGORIES[a.category];
      const badgeCls =
        a.category === 'horcruxes'
          ? 'emerald'
          : a.category === 'hallows'
            ? 'gold'
            : a.category === 'founders'
              ? 'crimson'
              : 'sapphire';

      return `
        <article class="archival-card archival-card-clickable" tabindex="0" role="button" data-xref-type="artifact" data-xref-id="${esc(a.id)}">
          <div class="card-head">
            <h3 class="card-title">${esc(a.name)}</h3>
            <span class="meta-badge ${badgeCls}">${esc(a.rarity)}</span>
          </div>
          <div class="card-en">${esc(a.enName)}</div>
          <p class="card-body">${esc(a.powers)}</p>
          <div class="card-foot">
            <span>状态：${esc(a.status)}</span>
            <span style="color:var(--accent-gold);font-weight:600;">${esc(cat?.name || '')} →</span>
          </div>
        </article>`;
    })
    .join('');

  grid.querySelectorAll('[role="button"]').forEach((card) => {
    card.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        openDetail('artifact', card.dataset.xrefId);
      }
    });
  });
}

// ========== 卷五：世界志（四大学院、组织、地标） ==========
function houseCrestSvg(house) {
  const emblem =
    house.id === 'gryffindor'
      ? '<path d="M29 19 C22 24 22 34 29 44 C36 34 36 24 29 19 Z M23 30 H35" fill="none" stroke="#F4DFAC" stroke-width="2.2"/><circle cx="29" cy="24" r="3.2" fill="#F4DFAC"/>'
      : house.id === 'slytherin'
        ? '<path d="M35 20 C24 18 20 27 29 31 C38 35 33 45 23 41" fill="none" stroke="#DFE5E3" stroke-width="2.8" stroke-linecap="round"/>'
        : house.id === 'ravenclaw'
          ? '<path d="M16 32 Q29 17 42 32 Q29 28 16 32 Z M29 28 L29 43" fill="none" stroke="#E8C79B" stroke-width="2.3" stroke-linejoin="round"/>'
          : '<circle cx="29" cy="31" r="10" fill="none" stroke="#1E1813" stroke-width="2.4"/><path d="M22 31 H36 M29 23 V39" stroke="#1E1813" stroke-width="2.2"/>';

  return `
    <svg class="house-crest" viewBox="0 0 58 66" aria-hidden="true">
      <path d="M4 6 H54 V31 C54 47 41 57 29 63 C17 57 4 47 4 31 Z" fill="${esc(house.accent)}" stroke="${esc(house.secondaryAccent)}" stroke-width="3"/>
      <path d="M9 11 H49 V30 C49 43 38 51 29 56 C20 51 9 43 9 30 Z" fill="none" stroke="${esc(house.secondaryAccent)}" stroke-width="1" opacity="0.65"/>
      ${emblem}
    </svg>`;
}

function initWorld() {
  document.getElementById('houses-grid').innerHTML = HOUSES.map(
    (h) => `
    <article class="house-card" style="border-top-color:${esc(h.accent)};">
      <div class="house-top">
        ${houseCrestSvg(h)}
        <div>
          <h3 class="card-title" style="font-size:1.32rem;">${esc(h.name)}</h3>
          <div class="card-en" style="margin:2px 0 0;">${esc(h.enName)} · 象征动物：${esc(h.animal)}（${esc(h.element)}）</div>
        </div>
      </div>
      <p class="house-motto">“${esc(h.motto)}”</p>
      <div class="house-meta-grid">
        <div><strong>创始人：</strong><button type="button" class="text-link-btn" data-xref-type="character" data-xref-id="${esc(h.founderId)}">${esc(h.founder)}</button></div>
        <div><strong>代表色：</strong>${esc(h.colors)}</div>
        <div><strong>院长：</strong>${esc(h.headOfHouse)}</div>
        <div><strong>幽灵：</strong>${esc(h.ghost.split('（')[0])}</div>
      </div>
      <div style="font-size:0.84rem;color:var(--ink-secondary);margin-bottom:10px;">
        <strong style="color:var(--ink-primary);">公共休息室：</strong>${esc(h.commonRoom)}
      </div>
      <div class="chip-list">
        ${h.alumni
          .slice(0, 8)
          .map((id) => {
            const c = charMap.get(id);
            return c ? `<button type="button" class="xref-chip" data-xref-type="character" data-xref-id="${esc(id)}">${esc(c.name.split('（')[0])}</button>` : '';
          })
          .join('')}
      </div>
    </article>`
  ).join('');

  document.getElementById('orgs-grid').innerHTML = ORGANIZATIONS.map(
    (org) => `
    <article class="archival-card" style="border-left:4px solid ${esc(org.accent)};">
      <h3 class="card-title">${esc(org.name)}</h3>
      <div class="card-en">${esc(org.enName)}</div>
      <p class="card-body">${esc(org.goal)}</p>
      <div style="font-size:0.82rem;color:var(--ink-secondary);margin-bottom:8px;">
        <strong>创始 / 首领：</strong>${esc(org.founder)}<br />
        <strong>总部据点：</strong>${esc(org.hq)}
      </div>
      <div class="chip-list">
        ${org.keyMembers
          .slice(0, 7)
          .map((id) => {
            const c = charMap.get(id);
            return c ? `<button type="button" class="xref-chip" data-xref-type="character" data-xref-id="${esc(id)}">${esc(c.name.split('（')[0])}</button>` : '';
          })
          .join('')}
      </div>
    </article>`
  ).join('');

  const types = Array.from(new Set(LOCATIONS.map((l) => l.type)));
  const locSel = document.getElementById('loc-type-select');
  locSel.innerHTML =
    '<option value="all">全部地标类型</option>' +
    types.map((t) => `<option value="${esc(t)}">${esc(t)}</option>`).join('');
  locSel.addEventListener('change', () => {
    state.locType = locSel.value;
    renderLocations();
  });
  renderLocations();
}

function renderLocations() {
  const list = LOCATIONS.filter((l) => state.locType === 'all' || l.type === state.locType);
  document.getElementById('locations-grid').innerHTML = list
    .map(
      (l) => `
      <article class="archival-card archival-card-clickable" tabindex="0" role="button" data-xref-type="location" data-xref-id="${esc(l.id)}">
        <div class="card-head">
          <h3 class="card-title">${esc(l.name)}</h3>
          <span class="meta-badge">${esc(l.type)}</span>
        </div>
        <div class="card-en">${esc(l.enName)} · ${esc(l.region)}</div>
        <p class="card-body">${esc(l.description)}</p>
        <div class="card-foot">
          <span>关联大事件：${l.keyEvents.length} 项</span>
          <span style="color:var(--accent-gold);font-weight:600;">展开地理档案 →</span>
        </div>
      </article>`
    )
    .join('');
}

// ========== 卷六：魔药与神奇生物 ==========
function initCompendium() {
  document.querySelectorAll('[data-comp-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.compView = btn.dataset.compView;
      document.querySelectorAll('[data-comp-view]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      document.getElementById('comp-potions-view').hidden = state.compView !== 'potions';
      document.getElementById('comp-creatures-view').hidden = state.compView !== 'creatures';
    });
  });

  document.getElementById('potion-search-input').addEventListener('input', (ev) => {
    state.potionQuery = ev.target.value.trim().toLowerCase();
    renderPotions();
  });

  document.getElementById('creature-rating-pills').addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-rating]');
    if (!btn) return;
    state.creatureRating = btn.dataset.rating;
    document.querySelectorAll('#creature-rating-pills .pill-btn').forEach((b) => {
      b.classList.toggle('active', b === btn);
    });
    renderCreatures();
  });

  document.getElementById('creature-search-input').addEventListener('input', (ev) => {
    state.creatureQuery = ev.target.value.trim().toLowerCase();
    renderCreatures();
  });

  renderPotions();
  renderCreatures();
}

function renderPotions() {
  const q = state.potionQuery;
  const list = POTIONS.filter((p) => {
    if (!q) return true;
    return `${p.name} ${p.enName} ${p.appearance} ${p.ingredients} ${p.effect} ${p.famousUse}`.toLowerCase().includes(q);
  });
  const grid = document.getElementById('potions-grid');
  if (!list.length) {
    grid.innerHTML = '<div class="empty-state">未找到符合条件的魔药配方。</div>';
    return;
  }
  grid.innerHTML = list
    .map(
      (p) => `
      <article class="archival-card archival-card-clickable" tabindex="0" role="button" data-xref-type="potion" data-xref-id="${esc(p.id)}">
        <div class="card-head">
          <h3 class="card-title">${esc(p.name)}</h3>
          <span class="meta-badge gold">${esc(p.difficulty.split('（')[0])}</span>
        </div>
        <div class="card-en">${esc(p.enName)}</div>
        <p class="card-body">${esc(p.effect)}</p>
        <div class="card-foot">
          <span>色泽：${esc(p.appearance.slice(0, 14))}…</span>
          <span style="color:var(--accent-gold);font-weight:600;">查看配方 →</span>
        </div>
      </article>`
    )
    .join('');
}

function renderCreatures() {
  const q = state.creatureQuery;
  const list = CREATURES.filter((c) => {
    if (state.creatureRating !== 'all' && c.rating !== state.creatureRating) return false;
    if (q) {
      const hay = `${c.name} ${c.enName} ${c.habitat} ${c.traits} ${c.weaknesses} ${c.notableIndividuals}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const grid = document.getElementById('creatures-grid');
  if (!list.length) {
    grid.innerHTML = '<div class="empty-state">未找到符合条件的神奇生物档案。</div>';
    return;
  }
  grid.innerHTML = list
    .map((c) => {
      const rCls = c.rating === 'XXXXX' ? 'rating-5' : c.rating === 'XXXX' ? 'rating-4' : 'rating-3';
      return `
        <article class="archival-card archival-card-clickable" tabindex="0" role="button" data-xref-type="creature" data-xref-id="${esc(c.id)}">
          <div class="card-head">
            <h3 class="card-title">${esc(c.name)}</h3>
            <span class="rating-pips ${rCls}">${esc(c.rating)}</span>
          </div>
          <div class="card-en">${esc(c.enName)} · ${esc(c.ratingLabel)}</div>
          <p class="card-body">${esc(c.traits)}</p>
          <div class="card-foot">
            <span>栖息：${esc(c.habitat.split('（')[0])}</span>
            <span style="color:var(--accent-gold);font-weight:600;white-space:nowrap;">展开图鉴 →</span>
          </div>
        </article>`;
    })
    .join('');
}

// ========== 全局即时检索 ==========
function initGlobalSearch() {
  const input = document.getElementById('global-search-input');
  const panel = document.getElementById('global-search-results');

  const closePanel = () => {
    panel.hidden = true;
  };

  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    if (!q) {
      closePanel();
      return;
    }

    const groups = [
      {
        label: '人物档案',
        type: 'character',
        items: CHARACTERS.filter((c) =>
          `${c.name} ${c.enName} ${c.house} ${c.patronus} ${c.summary}`.toLowerCase().includes(q)
        ).slice(0, 5)
          .map((c) => ({ id: c.id, name: c.name, meta: `${c.house} · ${c.enName}` }))
      },
      {
        label: '时间线事件',
        type: 'timeline',
        items: TIMELINE_EVENTS.filter((e) =>
          `${e.date} ${e.title} ${e.location} ${e.summary}`.toLowerCase().includes(q)
        ).slice(0, 5)
          .map((e) => ({ id: e.id, name: e.title, meta: `${e.date} · ${e.bookTag}` }))
      },
      {
        label: '咒语典籍',
        type: 'spell',
        items: SPELLS.filter((s) =>
          `${s.name} ${s.incantation} ${s.effect}`.toLowerCase().includes(q)
        ).slice(0, 5)
          .map((s) => ({ id: s.id, name: s.name, meta: `${s.incantation} · ${s.difficulty}` }))
      },
      {
        label: '神器、魂器与魔杖',
        type: 'artifact',
        items: ARTIFACTS.filter((a) =>
          `${a.name} ${a.enName} ${a.powers} ${a.owners.join(' ')}`.toLowerCase().includes(q)
        ).slice(0, 5)
          .map((a) => ({ id: a.id, name: a.name, meta: `${a.status} · ${a.enName}` }))
      },
      {
        label: '地标、魔药与生物',
        type: 'mixed',
        items: [
          ...LOCATIONS.filter((l) => `${l.name} ${l.enName} ${l.description}`.toLowerCase().includes(q)).slice(0, 3)
            .map((l) => ({ type: 'location', id: l.id, name: l.name, meta: `地标 · ${l.region}` })),
          ...POTIONS.filter((p) => `${p.name} ${p.enName} ${p.effect}`.toLowerCase().includes(q)).slice(0, 3)
            .map((p) => ({ type: 'potion', id: p.id, name: p.name, meta: `魔药 · ${p.difficulty}` })),
          ...CREATURES.filter((c) => `${c.name} ${c.enName} ${c.traits}`.toLowerCase().includes(q)).slice(0, 3)
            .map((c) => ({ type: 'creature', id: c.id, name: c.name, meta: `生物 · ${c.rating}` }))
        ]
      }
    ].filter((g) => g.items.length > 0);

    if (!groups.length) {
      panel.innerHTML = `<div class="search-empty">在全书典籍中未检索到与“${esc(input.value)}”相关的词条。</div>`;
      panel.hidden = false;
      return;
    }

    panel.innerHTML = groups
      .map(
        (g) => `
        <div class="search-group-title">${esc(g.label)}</div>
        ${g.items
          .map(
            (item) => `
            <button type="button" class="search-result-item" data-s-type="${esc(item.type || g.type)}" data-s-id="${esc(item.id)}">
              <span class="search-result-name">${esc(item.name)}</span>
              <span class="search-result-meta">${esc(item.meta)}</span>
            </button>`
          )
          .join('')}`
      )
      .join('');
    panel.hidden = false;
  });

  panel.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-s-id]');
    if (!btn) return;
    openDetail(btn.dataset.sType, btn.dataset.sId);
    closePanel();
  });

  document.addEventListener('click', (ev) => {
    if (!ev.target.closest('.global-search-wrap')) {
      closePanel();
    }
  });

  document.addEventListener('keydown', (ev) => {
    if ((ev.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') || ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k')) {
      ev.preventDefault();
      input.focus();
      input.select();
    } else if (ev.key === 'Escape') {
      closePanel();
      if (document.getElementById('detail-drawer').classList.contains('open')) {
        closeDrawer();
      }
    }
  });
}

// ========== 交叉引用滑出档案抽屉 ==========
function initDrawer() {
  document.getElementById('drawer-close-btn').addEventListener('click', closeDrawer);
  document.getElementById('drawer-backdrop').addEventListener('click', closeDrawer);
  document.getElementById('drawer-back-btn').addEventListener('click', () => {
    if (state.drawerStack.length > 1) {
      state.drawerStack.pop();
      const prev = state.drawerStack[state.drawerStack.length - 1];
      renderDrawerEntry(prev.type, prev.id);
    }
  });
  document.getElementById('drawer-locate-btn').addEventListener('click', () => {
    const cur = state.drawerStack[state.drawerStack.length - 1];
    if (!cur) return;
    closeDrawer();
    if (cur.type === 'timeline') navigateTo('timeline');
    else if (cur.type === 'character') {
      navigateTo('characters');
      if (state.charView === 'graph' && state.graph) {
        state.graph.focusCharacter(cur.id, false);
        document.getElementById('graph-char-select').value = cur.id;
      }
    } else if (cur.type === 'spell') navigateTo('spells');
    else if (cur.type === 'artifact') navigateTo('artifacts');
    else if (cur.type === 'location') navigateTo('world');
    else if (cur.type === 'potion' || cur.type === 'creature') {
      navigateTo('compendium');
      const tab = cur.type === 'potion' ? 'potions' : 'creatures';
      document.getElementById(`comp-tab-${tab}`).click();
    }
  });
}

function openDetail(type, id) {
  const top = state.drawerStack[state.drawerStack.length - 1];
  if (!top || top.type !== type || top.id !== id) {
    state.drawerStack.push({ type, id });
  }
  renderDrawerEntry(type, id);
  document.getElementById('detail-drawer').classList.add('open');
  document.getElementById('drawer-backdrop').classList.add('open');
  document.getElementById('detail-drawer').setAttribute('aria-hidden', 'false');
  document.getElementById('drawer-backdrop').setAttribute('aria-hidden', 'false');
}

function closeDrawer() {
  state.drawerStack = [];
  document.getElementById('detail-drawer').classList.remove('open');
  document.getElementById('drawer-backdrop').classList.remove('open');
  document.getElementById('detail-drawer').setAttribute('aria-hidden', 'true');
  document.getElementById('drawer-backdrop').setAttribute('aria-hidden', 'true');
}

function renderChipGroup(title, type, ids, map) {
  const valid = (ids || []).map((id) => map.get(id)).filter(Boolean);
  if (!valid.length) return '';
  return `
    <h4 class="drawer-section-h">${esc(title)}</h4>
    <div class="chip-list">
      ${valid
        .map(
          (item) =>
            `<button type="button" class="xref-chip" data-xref-type="${esc(type)}" data-xref-id="${esc(item.id)}">${esc(item.name || item.title)}</button>`
        )
        .join('')}
    </div>`;
}

function renderDrawerEntry(type, id) {
  const body = document.getElementById('drawer-body');
  const badge = document.getElementById('drawer-type-badge');
  const backBtn = document.getElementById('drawer-back-btn');
  backBtn.hidden = state.drawerStack.length <= 1;

  let html = '';

  if (type === 'character') {
    const c = charMap.get(id);
    if (!c) return;
    badge.textContent = '人物档案';
    const rels = RELATIONSHIPS.filter((r) => r.source === c.id || r.target === c.id);
    html = `
      <h3 class="drawer-title" id="drawer-title">${esc(c.name)}</h3>
      <div class="drawer-subtitle">${esc(c.enName)} · ${esc(c.titles.join(' / '))}</div>
      <blockquote class="drawer-quote">“${esc(c.quote)}”</blockquote>
      <dl class="drawer-kv">
        <dt>所属阵营</dt><dd>${esc(FACTIONS[c.faction]?.name || '')}</dd>
        <dt>霍格沃茨学院</dt><dd>${esc(c.house)}</dd>
        <dt>血统出身</dt><dd>${esc(c.bloodStatus)}</dd>
        <dt>生卒年代</dt><dd>${esc(c.lifespan)}</dd>
        <dt>魔杖档案</dt><dd>${esc(c.wand)}</dd>
        <dt>守护神</dt><dd>${esc(c.patronus)}</dd>
        <dt>博格特</dt><dd>${esc(c.boggart)}</dd>
      </dl>
      <h4 class="drawer-section-h">生平纪传</h4>
      <p class="drawer-prose">${esc(c.biography)}</p>
      ${renderChipGroup('关联神器与魔杖', 'artifact', c.relatedArtifacts, artifactMap)}
      ${renderChipGroup('标志性咒语', 'spell', c.relatedSpells, spellMap)}
      ${renderChipGroup('亲历重大事件', 'timeline', c.relatedEvents, eventMap)}
      ${
        rels.length
          ? `<h4 class="drawer-section-h">核心关系网（${rels.length} 条）</h4>
             <div class="drawer-rel-list">
               ${rels
                 .map((r) => {
                   const otherId = r.source === c.id ? r.target : r.source;
                   const other = charMap.get(otherId);
                   if (!other) return '';
                   const rt = RELATION_TYPES[r.type];
                   return `
                     <div class="drawer-rel-row">
                       <span class="meta-badge" style="color:${esc(rt?.color || '')};flex-shrink:0;">${esc(r.label)}</span>
                       <div>
                         <button type="button" data-xref-type="character" data-xref-id="${esc(otherId)}">${esc(other.name)}</button>
                         <div style="color:var(--ink-muted);margin-top:2px;">${esc(r.detail)}</div>
                       </div>
                     </div>`;
                 })
                 .join('')}
             </div>`
          : ''
      }
    `;
  } else if (type === 'timeline') {
    const e = eventMap.get(id);
    if (!e) return;
    badge.textContent = '大事记档案';
    html = `
      <h3 class="drawer-title" id="drawer-title">${esc(e.title)}</h3>
      <div class="drawer-subtitle">${esc(e.date)} · ${esc(e.bookTag)} · ${esc(EVENT_CATEGORIES[e.category]?.name || '')}</div>
      <dl class="drawer-kv">
        <dt>发生时间</dt><dd>${esc(e.date)}</dd>
        <dt>发生地点</dt><dd>${esc(e.location)}</dd>
        <dt>对应卷次</dt><dd>${esc(e.bookTag)}</dd>
      </dl>
      <h4 class="drawer-section-h">事件概要</h4>
      <p class="drawer-prose">${esc(e.summary)}</p>
      <h4 class="drawer-section-h">原著考据详述</h4>
      <p class="drawer-prose">${esc(e.details)}</p>
      ${renderChipGroup('涉及人物', 'character', e.relatedCharacters, charMap)}
      ${renderChipGroup('关联神器与魂器', 'artifact', e.relatedArtifacts, artifactMap)}
      ${renderChipGroup('施展魔咒', 'spell', e.relatedSpells, spellMap)}
    `;
  } else if (type === 'spell') {
    const s = spellMap.get(id);
    if (!s) return;
    badge.textContent = '魔咒档案';
    html = `
      <h3 class="drawer-title" id="drawer-title">${esc(s.name)}</h3>
      <div class="drawer-subtitle">${esc(s.incantation)} · ${esc(s.pronunciation)}</div>
      <div style="margin:12px 0;">
        <button type="button" class="spell-cast-btn" id="drawer-cast-btn">✧ 模拟杖光：${esc(s.lightLabel)}</button>
      </div>
      <dl class="drawer-kv">
        <dt>咒语分类</dt><dd>${esc(SPELL_CATEGORIES[s.category]?.name || '')}</dd>
        <dt>掌握难度</dt><dd>${esc(s.difficulty)}</dd>
        <dt>杖尖光色</dt><dd><span class="legend-swatch" style="background:${esc(s.lightHex)};vertical-align:middle;margin-right:6px;"></span>${esc(s.lightLabel)}</dd>
        <dt>反咒 / 破解</dt><dd>${esc(s.counterSpell)}</dd>
      </dl>
      <h4 class="drawer-section-h">功效说明</h4>
      <p class="drawer-prose">${esc(s.effect)}</p>
      <h4 class="drawer-section-h">拉丁 / 语源考据</h4>
      <p class="drawer-prose">${esc(s.etymology)}</p>
      <h4 class="drawer-section-h">原著经典施法瞬间</h4>
      <p class="drawer-prose">${esc(s.famousMoment)}</p>
      ${renderChipGroup('代表施法者', 'character', s.relatedCharacters, charMap)}
      ${renderChipGroup('关联大事件', 'timeline', s.relatedEvents, eventMap)}
    `;
  } else if (type === 'artifact') {
    const a = artifactMap.get(id);
    if (!a) return;
    badge.textContent = ARTIFACT_CATEGORIES[a.category]?.name || '神器档案';
    html = `
      <h3 class="drawer-title" id="drawer-title">${esc(a.name)}</h3>
      <div class="drawer-subtitle">${esc(a.enName)}</div>
      <dl class="drawer-kv">
        <dt>器物类别</dt><dd>${esc(ARTIFACT_CATEGORIES[a.category]?.name || '')}</dd>
        <dt>现今状态</dt><dd>${esc(a.status)}</dd>
        <dt>稀有等级</dt><dd>${esc(a.rarity)}</dd>
        <dt>制作起源</dt><dd>${esc(a.origin)}</dd>
        <dt>历任主人</dt><dd>${esc(a.owners.join(' → '))}</dd>
      </dl>
      <h4 class="drawer-section-h">魔法特性与威力</h4>
      <p class="drawer-prose">${esc(a.powers)}</p>
      <h4 class="drawer-section-h">流传与兴衰史</h4>
      <p class="drawer-prose">${esc(a.history)}</p>
      ${renderChipGroup('关联人物', 'character', a.relatedCharacters, charMap)}
      ${renderChipGroup('关联大事件', 'timeline', a.relatedEvents, eventMap)}
      ${renderChipGroup('关联魔咒', 'spell', a.relatedSpells, spellMap)}
    `;
  } else if (type === 'location') {
    const l = locMap.get(id);
    if (!l) return;
    badge.textContent = '魔法地理志';
    html = `
      <h3 class="drawer-title" id="drawer-title">${esc(l.name)}</h3>
      <div class="drawer-subtitle">${esc(l.enName)} · ${esc(l.region)}</div>
      <dl class="drawer-kv">
        <dt>所处地域</dt><dd>${esc(l.region)}</dd>
        <dt>地标类型</dt><dd>${esc(l.type)}</dd>
      </dl>
      <h4 class="drawer-section-h">风物志详述</h4>
      <p class="drawer-prose">${esc(l.description)}</p>
      ${renderChipGroup('发生于此的大事件', 'timeline', l.keyEvents, eventMap)}
      ${renderChipGroup('代表人物', 'character', l.relatedCharacters, charMap)}
    `;
  } else if (type === 'potion') {
    const p = potionMap.get(id);
    if (!p) return;
    badge.textContent = '魔药典籍';
    html = `
      <h3 class="drawer-title" id="drawer-title">${esc(p.name)}</h3>
      <div class="drawer-subtitle">${esc(p.enName)}</div>
      <dl class="drawer-kv">
        <dt>熬制难度</dt><dd>${esc(p.difficulty)}</dd>
        <dt>外观色泽</dt><dd>${esc(p.appearance)}</dd>
        <dt>核心材料</dt><dd>${esc(p.ingredients)}</dd>
      </dl>
      <h4 class="drawer-section-h">药效与禁忌</h4>
      <p class="drawer-prose">${esc(p.effect)}</p>
      <h4 class="drawer-section-h">原著著名应用</h4>
      <p class="drawer-prose">${esc(p.famousUse)}</p>
      ${renderChipGroup('关联人物', 'character', p.relatedCharacters, charMap)}
    `;
  } else if (type === 'creature') {
    const c = creatureMap.get(id);
    if (!c) return;
    badge.textContent = `神奇生物 · ${c.rating}`;
    html = `
      <h3 class="drawer-title" id="drawer-title">${esc(c.name)}</h3>
      <div class="drawer-subtitle">${esc(c.enName)} · ${esc(c.ratingLabel)}</div>
      <dl class="drawer-kv">
        <dt>魔法部分级</dt><dd>${esc(c.rating)}（${esc(c.ratingLabel)}）</dd>
        <dt>栖息地域</dt><dd>${esc(c.habitat)}</dd>
        <dt>已知代表</dt><dd>${esc(c.notableIndividuals)}</dd>
      </dl>
      <h4 class="drawer-section-h">形态与习性</h4>
      <p class="drawer-prose">${esc(c.traits)}</p>
      <h4 class="drawer-section-h">弱点与应对</h4>
      <p class="drawer-prose">${esc(c.weaknesses)}</p>
      ${renderChipGroup('关联人物', 'character', c.relatedCharacters, charMap)}
    `;
  }

  body.innerHTML = html;
  body.scrollTop = 0;

  if (type === 'spell') {
    document.getElementById('drawer-cast-btn')?.addEventListener('click', (ev) => {
      castSpellPreview(id, ev);
    });
  }
}

// 启动初始化
function bootstrap() {
  initTheme();
  bindNavigation();
  renderOverview();
  initTimeline();
  initCharacters();
  initSpells();
  initArtifacts();
  initWorld();
  initCompendium();
  initGlobalSearch();
  initDrawer();
}

bootstrap();
