/* ==========================================================================
   POLE FLOW QUEST — Application Engine
   Standalone offline-first Hypermobile Pole Deck, Combo Spinner & Syllabus
   ========================================================================== */

(function () {
  const DATA = window.PFQ_DATA;
  const AUDIO = window.PFQ_AUDIO;
  const STORAGE_KEY = 'pole_flow_quest_state_v1';

  const DEFAULT_STATE = {
    theme: 'studio',
    soundEnabled: true,
    mode: 'static',
    level: 'beginner',
    duration: 10,
    focusPillar: 'balanced',
    flaggedJoints: [],
    activeMenuId: null,
    deckTitle: 'Your Pole Flow Deck',
    deckSubtitle: 'Swap, pick, or lock any card in one tap.',
    deck: [],
    comboSlots: [], // [{ id, catId, moveName, note, locked }]
    spinnerCats: ['low_flow', 'leg_holds', 'conditioning', 'spins'],
    earnedMoves: [],
    customDrills: [],
    xp: 0,
    weeklyFloor: 2,
    smartStops: 0,
    badges: [],
    history: []
  };

  let state = loadState();
  let pickerContext = null;
  let activeSyllabusFilter = 'all';

  let runner = {
    open: false,
    cardIndex: 0,
    currentSet: 1,
    sideIndex: 0,
    timerId: null,
    running: false,
    phaseIdx: 0,
    phaseRemaining: 0,
    repCount: 1,
    holdRemaining: 0
  };

  /* ------------------------------------------------------------------------
     PERSISTENCE & HELPERS
     ------------------------------------------------------------------------ */
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(DEFAULT_STATE);
      return Object.assign(clone(DEFAULT_STATE), JSON.parse(raw));
    } catch (e) {
      return clone(DEFAULT_STATE);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function clone(o) {
    return JSON.parse(JSON.stringify(o));
  }

  function uid() {
    return 'p_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function capitalize(s) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.add('hidden'), 2600);
  }

  function getAllDrills() {
    return [...DATA.DRILLS, ...(state.customDrills || [])];
  }

  function getDrillById(id) {
    return getAllDrills().find((d) => d.id === id) || null;
  }

  /* ------------------------------------------------------------------------
     COMPATIBILITY FILTERING
     ------------------------------------------------------------------------ */
  function fitsMode(d, mode) {
    return !d.modes || d.modes.includes(mode);
  }

  function fitsLevel(d, level) {
    if (!d.levels) return true;
    if (level === 'beginner') return d.levels.includes('beginner');
    if (level === 'intermediate') return d.levels.includes('beginner') || d.levels.includes('intermediate');
    return true;
  }

  function fitsJoints(d, flagged) {
    if (!flagged || !flagged.length) return true;
    return !(d.jointLoad || []).some((j) => flagged.includes(j));
  }

  function getCompatiblePool(opts = {}) {
    const mode = opts.mode || state.mode;
    const level = opts.level || state.level;
    const joints = opts.flaggedJoints !== undefined ? opts.flaggedJoints : state.flaggedJoints;
    const excludeIds = new Set(opts.excludeIds || []);
    const pillar = opts.pillar || null;

    return getAllDrills().filter((d) => {
      if (excludeIds.has(d.id)) return false;
      if (!opts.ignoreMode && !fitsMode(d, mode)) return false;
      if (!opts.ignoreLevel && !fitsLevel(d, level)) return false;
      if (!opts.ignoreJoints && !fitsJoints(d, joints)) return false;
      if (pillar && pillar !== 'balanced' && d.pillar !== pillar) return false;
      return true;
    });
  }

  function createCard(d) {
    return {
      uid: uid(),
      drillId: d.id,
      sets: d.sets || 2,
      reps: d.reps || null,
      holdSec: d.holdSec || null,
      locked: false
    };
  }

  function formatDose(card, d) {
    const side = d.perSide ? ' / side' : '';
    if (d.pacerMode === 'hold' || d.pacerMode === 'flow') {
      return `${card.sets} × ${card.holdSec || d.holdSec || 30}s${side}`;
    }
    if (d.pacerMode === 'grip') {
      return `${card.sets} × ${card.reps || d.reps || 3} grip cycles${side}`;
    }
    return `${card.sets} × ${card.reps || d.reps || 8} reps${side}`;
  }

  /* ------------------------------------------------------------------------
     ANALYTICS & RPG
     ------------------------------------------------------------------------ */
  function getRolling7() {
    const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
    return (state.history || []).filter((h) => h.timestamp >= cutoff);
  }

  function getPillarCounts7() {
    const counts = {};
    Object.keys(DATA.PILLARS).forEach((k) => (counts[k] = 0));
    getRolling7().forEach((h) => {
      new Set(h.pillars || []).forEach((p) => {
        if (counts[p] !== undefined) counts[p] += 1;
      });
    });
    return counts;
  }

  function getRank() {
    let rank = DATA.RANKS[0];
    let next = DATA.RANKS[1] || null;
    for (let i = 0; i < DATA.RANKS.length; i++) {
      if (state.xp >= DATA.RANKS[i].minXp) {
        rank = DATA.RANKS[i];
        next = DATA.RANKS[i + 1] || null;
      }
    }
    return { rank, next };
  }

  function unlockBadge(id, list) {
    if (!state.badges.includes(id)) {
      state.badges.push(id);
      const b = DATA.BADGES.find((x) => x.id === id);
      if (b && list) list.push(b);
    }
  }

  /* ------------------------------------------------------------------------
     DECK DEALER, MENUS & SWAPPING
     ------------------------------------------------------------------------ */
  function cardCountForDuration(dur) {
    if (dur <= 5) return 2;
    if (dur <= 10) return 3;
    return 4;
  }

  function dealFreshDeck(opts = {}) {
    const count = cardCountForDuration(state.duration);
    const keepLocked = opts.keepLocked !== false;
    const locked = keepLocked ? state.deck.filter((c) => c.locked) : [];
    const used = new Set(locked.map((c) => c.drillId));
    const result = [...locked];

    const pillarOrder =
      state.mode === 'floor'
        ? ['proprioception', 'low_flow', 'ckc', 'conditioning']
        : ['proprioception', 'ckc', 'conditioning', 'low_flow', 'holds_spins'];

    while (result.length < count) {
      const targetPillar =
        state.focusPillar !== 'balanced'
          ? state.focusPillar
          : pillarOrder[result.length % pillarOrder.length];

      let pool = getCompatiblePool({ pillar: targetPillar, excludeIds: Array.from(used) });
      if (!pool.length) pool = getCompatiblePool({ pillar: 'balanced', excludeIds: Array.from(used) });
      if (!pool.length) pool = getCompatiblePool({ pillar: 'balanced', excludeIds: Array.from(used), ignoreMode: true });
      if (!pool.length) break;

      const pick = pool[Math.floor(Math.random() * pool.length)];
      used.add(pick.id);
      result.push(createCard(pick));
    }

    state.deck = result;
    state.activeMenuId = null;
    const modeLbl = DATA.MODES[state.mode].label;
    const focLbl = state.focusPillar === 'balanced' ? 'Balanced Pole' : DATA.PILLARS[state.focusPillar].name;
    state.deckTitle = `${focLbl} Deck · ${modeLbl}`;
    state.deckSubtitle = `${capitalize(state.level)} level${state.flaggedJoints.length ? ' · guarding flagged joints' : ''} · Soft elbows & active shoulders.`;

    saveState();
    if (!opts.silent) {
      AUDIO.cardSwap();
      showToast('🎲 Fresh Pole Deck dealt!');
    }
    renderAll();
  }

  function loadMenu(menuId) {
    const m = DATA.QUICK_MENUS.find((x) => x.id === menuId);
    if (!m) return;
    state.mode = m.mode || state.mode;
    const cards = [];
    const used = new Set();

    m.drillIds.forEach((id) => {
      let d = getDrillById(id);
      if (!d) return;
      if (!fitsJoints(d, state.flaggedJoints)) {
        const alt = getCompatiblePool({ pillar: d.pillar, excludeIds: Array.from(used) })[0];
        if (alt) d = alt;
      }
      used.add(d.id);
      cards.push(createCard(d));
    });

    state.deck = cards;
    state.activeMenuId = m.id;
    state.deckTitle = `${m.icon} ${m.title}`;
    state.deckSubtitle = m.subtitle;
    saveState();
    AUDIO.cardSwap();
    showToast(`Loaded: ${m.title}`);
    renderAll();
  }

  function swapCard(cardUid) {
    const idx = state.deck.findIndex((c) => c.uid === cardUid);
    if (idx === -1) return;
    const cur = state.deck[idx];
    const curDrill = getDrillById(cur.drillId);
    const excludeIds = state.deck.map((c) => c.drillId);

    let pool = getCompatiblePool({ pillar: curDrill?.pillar || 'balanced', excludeIds });
    if (!pool.length) pool = getCompatiblePool({ pillar: 'balanced', excludeIds });
    if (!pool.length) pool = getCompatiblePool({ pillar: 'balanced', excludeIds, ignoreMode: true });
    if (!pool.length) {
      showToast('No other compatible drills for current filters.');
      return;
    }

    const pick = pool[Math.floor(Math.random() * pool.length)];
    const nc = createCard(pick);
    nc.locked = cur.locked;
    state.deck[idx] = nc;
    saveState();
    AUDIO.cardSwap();
    showToast(`🎲 Swapped to: ${pick.name}`);
    renderAll();

    if (runner.open && runner.cardIndex === idx) {
      stopPacer();
      runner.currentSet = 1;
      runner.sideIndex = 0;
      renderRunner();
    }
  }

  /* ------------------------------------------------------------------------
     COMBO SPINNER ENGINE
     ------------------------------------------------------------------------ */
  function spinCombo(keepLocked = false) {
    const level = document.getElementById('spinLevelSelect').value || state.level;
    const count = Number(document.getElementById('spinCountSelect').value) || 3;
    const activeCatIds = state.spinnerCats.length ? state.spinnerCats : ['low_flow', 'leg_holds', 'conditioning'];
    const cats = DATA.SYLLABUS.filter((c) => activeCatIds.includes(c.id));

    const prev = keepLocked ? state.comboSlots : [];
    const next = [];
    const usedNames = new Set();

    for (let i = 0; i < count; i++) {
      if (prev[i] && prev[i].locked) {
        next.push(prev[i]);
        usedNames.add(prev[i].moveName);
      } else {
        const cat = cats[i % cats.length] || DATA.SYLLABUS[0];
        const moves = (cat.levels[level] || cat.levels.beginner).filter((m) => {
          if (usedNames.has(m)) return false;
          if (state.flaggedJoints.includes('hamstring') && /split/i.test(m)) return false;
          return true;
        });
        const list = moves.length ? moves : cat.levels.beginner;
        const pick = list[Math.floor(Math.random() * list.length)];
        usedNames.add(pick);
        next.push({
          id: uid(),
          catId: cat.id,
          catName: cat.name,
          catIcon: cat.icon,
          safetyLevel: cat.safetyLevel,
          moveName: pick,
          note: cat.hypermobilityNote,
          locked: false
        });
      }
    }

    state.comboSlots = next;
    saveState();
    AUDIO.cardSwap();
    renderSpinnerView();
  }

  function rerollComboSlot(slotId) {
    const idx = state.comboSlots.findIndex((s) => s.id === slotId);
    if (idx === -1) return;
    const slot = state.comboSlots[idx];
    const level = document.getElementById('spinLevelSelect').value || state.level;
    const cat = DATA.SYLLABUS.find((c) => c.id === slot.catId) || DATA.SYLLABUS[0];
    const used = new Set(state.comboSlots.map((s) => s.moveName));
    const list = (cat.levels[level] || cat.levels.beginner).filter((m) => !used.has(m));
    const pool = list.length ? list : cat.levels.beginner;
    slot.moveName = pool[Math.floor(Math.random() * pool.length)];
    saveState();
    AUDIO.cardSwap();
    renderSpinnerView();
  }

  function addSyllabusMoveToDeck(moveName, catId, note, silent = false) {
    const id = 'syl_' + moveName.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 32);
    let d = getDrillById(id);
    if (!d) {
      const pillarMap = {
        low_flow: 'low_flow',
        conditioning: 'conditioning',
        leg_holds: 'holds_spins',
        spins: 'holds_spins',
        flexy_tricks: 'holds_spins',
        grips: 'proprioception',
        caution: 'conditioning'
      };
      d = {
        id,
        name: moveName,
        pillar: pillarMap[catId] || 'low_flow',
        modes: ['static', 'spin', 'floor'],
        levels: ['beginner', 'intermediate', 'advanced'],
        jointLoad: [],
        sets: 2,
        holdSec: 45,
        pacerMode: 'flow',
        cues: `Move at half speed with soft elbows and packed shoulder blades. ${note}`,
        breathCue: 'Keep 360° rib breath steady; test that muscle (not ligaments) owns the shape.',
        safetyNote: DATA.PROPRIOCEPTION_TIP,
        source: '7-Category Syllabus'
      };
      state.customDrills.push(d);
    }
    state.deck.push(createCard(d));
    saveState();
    renderAll();
    if (!silent) {
      AUDIO.cardSwap();
      showToast(`✨ Added "${moveName}" to Pole Deck`);
    }
  }

  /* ------------------------------------------------------------------------
     SESSION COMPLETION & REWARDS
     ------------------------------------------------------------------------ */
  function getLowestPillar() {
    const counts = getPillarCounts7();
    const keys = Object.keys(DATA.PILLARS);
    keys.sort((a, b) => counts[a] / DATA.PILLARS[a].weeklyTarget - counts[b] / DATA.PILLARS[b].weeklyTarget);
    return DATA.PILLARS[keys[0]];
  }

  function completeSession(opts = {}) {
    if (!state.deck.length) {
      showToast('Add a Pole card first!');
      return;
    }
    const earlyStop = !!opts.earlyStop;
    const pillars = state.deck.map((c) => getDrillById(c.drillId)?.pillar).filter(Boolean);
    const xp = 25 + state.deck.length * 15 + (earlyStop ? 15 : 0);
    const oldLevel = getRank().rank.level;
    state.xp += xp;
    if (earlyStop) state.smartStops = (state.smartStops || 0) + 1;

    state.history.unshift({
      id: uid(),
      timestamp: Date.now(),
      title: state.deckTitle,
      mode: state.mode,
      pillars: Array.from(new Set(pillars)),
      moveCount: state.deck.length,
      xp,
      earlyStop
    });

    const newlyUnlocked = [];
    if (state.activeMenuId === 'gateway_toy' || state.duration <= 5) unlockBadge('gateway_spark', newlyUnlocked);
    if (earlyStop) unlockBadge('soft_elbow_wise', newlyUnlocked);
    if (pillars.includes('ckc')) unlockBadge('ckc_anchor', newlyUnlocked);
    if (pillars.includes('proprioception')) unlockBadge('grip_master', newlyUnlocked);
    if (pillars.includes('low_flow')) unlockBadge('low_flow_poet', newlyUnlocked);
    if (getRolling7().length >= state.weeklyFloor) unlockBadge('floor_keeper', newlyUnlocked);

    const newRank = getRank().rank;
    const leveledUp = newRank.level > oldLevel;

    saveState();
    AUDIO.questComplete();
    closeRunner();
    renderAll();

    document.getElementById('completeEmblem').textContent = earlyStop ? '🧠' : leveledUp ? newRank.icon : '✨';
    document.getElementById('completeHeading').textContent = leveledUp
      ? `Rank Up: ${newRank.title}!`
      : earlyStop
      ? 'Smart Stop — Full Session Banked!'
      : 'Pole Session Banked!';
    document.getElementById('completeSubtitle').textContent = earlyStop
      ? 'Stopping before joint fatigue keeps hypermobile shoulders, wrists & elbows thriving.'
      : 'Strong muscular control reinforced!';
    document.getElementById('completeRewards').innerHTML =
      `<span class="reward-pill">+${xp} Pole XP</span>` +
      Array.from(new Set(pillars))
        .map((p) => `<span class="reward-pill">${DATA.PILLARS[p].icon} ${DATA.PILLARS[p].name} +1</span>`)
        .join('');

    const bEl = document.getElementById('completeNewBadges');
    if (newlyUnlocked.length) {
      bEl.classList.remove('hidden');
      bEl.innerHTML =
        `<strong>🏅 Badge Unlocked:</strong> ` +
        newlyUnlocked.map((b) => `${b.icon} ${escapeHtml(b.name)}`).join(' · ');
    } else {
      bEl.classList.add('hidden');
    }
    const nextP = getLowestPillar();
    const r7Count = getRolling7().length;
    const goalTxt =
      r7Count >= state.weeklyFloor
        ? `Weekly Pole Goal Met (${r7Count}/${state.weeklyFloor}) ✓`
        : `Weekly Pole Goal: ${r7Count} of ${state.weeklyFloor} done`;
    document.getElementById('completeNextStep').innerHTML =
      `<strong>${goalTxt}</strong> · Next session suggestion: <strong>${nextP.icon} ${nextP.name}</strong>.`;

    document.getElementById('completeModal').classList.remove('hidden');
  }

  /* ------------------------------------------------------------------------
     GUIDED RUNNER + TEMPO / GRIP-GRADING / FLOW PACER
     ------------------------------------------------------------------------ */
  function openRunner() {
    if (!state.deck.length) {
      showToast('Deal or add a Pole card first!');
      return;
    }
    runner.open = true;
    runner.cardIndex = 0;
    runner.currentSet = 1;
    runner.sideIndex = 0;
    stopPacer();
    document.getElementById('runnerModal').classList.remove('hidden');
    renderRunner();
  }

  function closeRunner() {
    stopPacer();
    runner.open = false;
    document.getElementById('runnerModal').classList.add('hidden');
  }

  function activeRunnerItem() {
    const card = state.deck[runner.cardIndex];
    if (!card) return null;
    const d = getDrillById(card.drillId);
    return d ? { card, d } : null;
  }

  function renderRunner() {
    const item = activeRunnerItem();
    if (!item) return;
    const { card, d } = item;
    const pillar = DATA.PILLARS[d.pillar];

    document.getElementById('runnerDots').innerHTML = state.deck
      .map((_, i) => `<span class="runner-dot ${i < runner.cardIndex ? 'done' : i === runner.cardIndex ? 'current' : ''}"></span>`)
      .join('');

    document.getElementById('runnerMetaBadges').innerHTML = `
      <span class="pill" style="background:${pillar.color}22;color:${pillar.color}">${pillar.icon} ${pillar.name}</span>
      <span class="pill pill-sage">${DATA.MODES[state.mode].icon} ${DATA.MODES[state.mode].label}</span>
    `;
    document.getElementById('runnerMoveName').textContent = d.name;

    const sideTxt = d.perSide ? ` · Side ${runner.sideIndex + 1} of 2` : '';
    document.getElementById('runnerSetPill').textContent =
      `Card ${runner.cardIndex + 1}/${state.deck.length} · Set ${runner.currentSet} of ${card.sets}${sideTxt} · ${formatDose(card, d)}`;

    document.getElementById('runnerFormCue').textContent = d.cues;
    document.getElementById('runnerBreathCue').textContent = d.breathCue;
    document.getElementById('runnerSafetyTip').textContent = d.safetyNote ? `🛡️ Safety Note: ${d.safetyNote}` : '';

    const isLastCard = runner.cardIndex === state.deck.length - 1;
    const isLastSide = !d.perSide || runner.sideIndex === 1;
    const isLastSet = runner.currentSet >= card.sets && isLastSide;
    document.getElementById('btnRunnerNext').textContent =
      isLastCard && isLastSet
        ? 'Finish & Bank ✨'
        : !isLastSide
        ? 'Switch to Side 2 →'
        : runner.currentSet < card.sets
        ? `Next Set (${runner.currentSet + 1}/${card.sets}) →`
        : 'Next Card →';

    document.getElementById('btnRunnerPrev').disabled =
      runner.cardIndex === 0 && runner.currentSet === 1 && runner.sideIndex === 0;
    document.getElementById('btnPacerSound').textContent = state.soundEnabled ? '🔔 Chimes On' : '🔕 Muted';
    resetPacerVisual();
  }

  function buildPhases(d) {
    if (d.pacerMode === 'grip') {
      const t = d.tempo || { high: 4, mid: 4, low: 4, labels: ['100% Grip', '50% Grip', '25% Touch'] };
      return [
        { key: 'high', label: t.labels[0], sec: t.high || 4, orb: 'expand' },
        { key: 'mid', label: t.labels[1], sec: t.mid || 4, orb: 'hold-glow' },
        { key: 'low', label: t.labels[2], sec: t.low || 4, orb: 'contract' }
      ];
    }
    if (d.pacerMode === 'tempo') {
      const t = d.tempo || { up: 2, hold: 1, down: 3, labels: ['Move Smooth', 'Control', '3s Lower'] };
      return [
        { key: 'up', label: t.labels[0], sec: t.up || 2, orb: 'expand' },
        { key: 'hold', label: t.labels[1], sec: t.hold || 1, orb: 'hold-glow' },
        { key: 'down', label: t.labels[2], sec: t.down || 3, orb: 'contract' }
      ].filter((p) => p.sec > 0);
    }
    return [];
  }

  function resetPacerVisual() {
    stopPacer();
    const item = activeRunnerItem();
    if (!item) return;
    const { card, d } = item;
    document.getElementById('pacerOrb').className = 'pacer-orb';

    const lbl = document.getElementById('pacerPhaseLabel');
    const cnt = document.getElementById('pacerCount');
    const sub = document.getElementById('pacerSub');

    if (d.pacerMode === 'hold' || d.pacerMode === 'flow') {
      const sec = card.holdSec || d.holdSec || 30;
      runner.holdRemaining = sec;
      lbl.textContent = d.pacerMode === 'flow' ? 'Half-Speed Flow' : 'Active Hold';
      cnt.textContent = `${sec}s`;
      sub.textContent = 'Tap Start Pacer';
    } else if (d.pacerMode === 'grip') {
      runner.repCount = 1;
      lbl.textContent = 'Grip Grading';
      cnt.textContent = '100·50·25';
      sub.textContent = `${card.reps || d.reps || 3} rounds`;
    } else {
      const t = d.tempo || { up: 2, hold: 1, down: 3 };
      runner.repCount = 1;
      lbl.textContent = 'Slow Tempo';
      cnt.textContent = `${t.up || 2}-${t.hold || 1}-${t.down || 3}`;
      sub.textContent = `${card.reps || d.reps || 8} controlled reps`;
    }
    document.getElementById('btnPacerPlay').textContent = '▶ Start Pacer';
  }

  function stopPacer() {
    if (runner.timerId) {
      clearInterval(runner.timerId);
      runner.timerId = null;
    }
    runner.running = false;
    const btn = document.getElementById('btnPacerPlay');
    if (btn) btn.textContent = '▶ Start Pacer';
  }

  function togglePacer() {
    if (runner.running) {
      stopPacer();
      return;
    }
    const item = activeRunnerItem();
    if (!item) return;
    const { card, d } = item;

    runner.running = true;
    document.getElementById('btnPacerPlay').textContent = '⏸ Pause Pacer';
    const orb = document.getElementById('pacerOrb');
    const lbl = document.getElementById('pacerPhaseLabel');
    const cnt = document.getElementById('pacerCount');
    const sub = document.getElementById('pacerSub');

    if (d.pacerMode === 'hold' || d.pacerMode === 'flow') {
      if (runner.holdRemaining <= 0) runner.holdRemaining = card.holdSec || d.holdSec || 30;
      AUDIO.phase('up');
      let toggle = true;
      const draw = () => {
        lbl.textContent = d.pacerMode === 'flow' ? 'Move Slowly & Smoothly' : 'Hold Soft & Active';
        cnt.textContent = `${runner.holdRemaining}s`;
        sub.textContent = 'Soft elbows · Set blades';
        orb.className = 'pacer-orb ' + (toggle ? 'expand' : 'hold-glow');
      };
      draw();
      runner.timerId = setInterval(() => {
        runner.holdRemaining -= 1;
        if (runner.holdRemaining % 4 === 0) toggle = !toggle;
        if (runner.holdRemaining <= 0) {
          stopPacer();
          orb.className = 'pacer-orb';
          lbl.textContent = 'Set Complete!';
          cnt.textContent = '✓';
          sub.textContent = 'Shake out hands & rest';
          AUDIO.setDone();
        } else {
          if (runner.holdRemaining <= 3) AUDIO.tick(false);
          draw();
        }
      }, 1000);
      return;
    }

    const phases = buildPhases(d);
    const total = card.reps || d.reps || 8;
    if (runner.repCount > total) runner.repCount = 1;
    runner.phaseIdx = 0;
    runner.phaseRemaining = phases[0].sec;

    const drawPhase = () => {
      const p = phases[runner.phaseIdx];
      lbl.textContent = p.label;
      cnt.textContent = `${runner.phaseRemaining}`;
      sub.textContent = `${d.pacerMode === 'grip' ? 'Round' : 'Rep'} ${runner.repCount} of ${total}`;
      orb.className = 'pacer-orb ' + p.orb;
    };

    AUDIO.phase(phases[0].key);
    drawPhase();

    runner.timerId = setInterval(() => {
      runner.phaseRemaining -= 1;
      if (runner.phaseRemaining <= 0) {
        runner.phaseIdx += 1;
        if (runner.phaseIdx >= phases.length) {
          runner.phaseIdx = 0;
          runner.repCount += 1;
          if (runner.repCount > total) {
            stopPacer();
            orb.className = 'pacer-orb';
            lbl.textContent = 'Set Complete!';
            cnt.textContent = '✓';
            sub.textContent = 'Rest 45–60s or continue';
            AUDIO.setDone();
            return;
          }
        }
        runner.phaseRemaining = phases[runner.phaseIdx].sec;
        AUDIO.phase(phases[runner.phaseIdx].key);
      } else {
        AUDIO.tick(true);
      }
      drawPhase();
    }, 1000);
  }

  function advanceRunner() {
    const item = activeRunnerItem();
    if (!item) return;
    const { card, d } = item;
    stopPacer();

    if (d.perSide && runner.sideIndex === 0) {
      runner.sideIndex = 1;
      AUDIO.cardSwap();
      renderRunner();
      return;
    }
    if (runner.currentSet < card.sets) {
      runner.currentSet += 1;
      runner.sideIndex = 0;
      AUDIO.setDone();
      renderRunner();
      return;
    }
    if (runner.cardIndex < state.deck.length - 1) {
      runner.cardIndex += 1;
      runner.currentSet = 1;
      runner.sideIndex = 0;
      AUDIO.setDone();
      renderRunner();
      return;
    }
    completeSession({ earlyStop: false });
  }

  function retreatRunner() {
    stopPacer();
    if (runner.sideIndex === 1) runner.sideIndex = 0;
    else if (runner.currentSet > 1) runner.currentSet -= 1;
    else if (runner.cardIndex > 0) {
      runner.cardIndex -= 1;
      runner.currentSet = 1;
      runner.sideIndex = 0;
    }
    renderRunner();
  }

  /* ------------------------------------------------------------------------
     RENDERERS
     ------------------------------------------------------------------------ */
  function renderAll() {
    applyThemeAudio();
    renderHeader();
    renderDeckView();
    renderSpinnerView();
    renderSyllabusView();
    renderArmorView();
  }

  function applyThemeAudio() {
    document.documentElement.setAttribute('data-theme', state.theme || 'studio');
    document.getElementById('btnThemeToggle').textContent = state.theme === 'velvet' ? '☀️' : '🌙';
    AUDIO.setEnabled(state.soundEnabled);
    document.getElementById('btnSoundToggle').textContent = state.soundEnabled ? '🔊' : '🔇';
  }

  function renderHeader() {
    const { rank } = getRank();
    document.getElementById('headerRankText').textContent = `Lv. ${rank.level} ${rank.title} · Hypermobile Pole Studio`;
    document.getElementById('headerXpText').textContent = `${state.xp} XP`;
    const r7 = getRolling7().length;
    const met = r7 >= state.weeklyFloor;
    document.getElementById('headerFloorPill').classList.toggle('met', met);
    document.getElementById('headerFloorText').textContent = met
      ? `Floor Met: ${r7}/${state.weeklyFloor} ✓`
      : `Floor: ${r7}/${state.weeklyFloor}`;
  }

  function renderDeckView() {
    const r7Count = getRolling7().length;
    const goalPct = Math.min(100, Math.round((r7Count / Math.max(1, state.weeklyFloor)) * 100));
    const nextP = getLowestPillar();

    document.getElementById('missionHeading').textContent =
      `Today’s ${state.duration}-Min Pole Quest (${state.deck.length} Cards Ready)`;
    document.getElementById('missionGoalLabel').textContent =
      r7Count >= state.weeklyFloor
        ? `Weekly Pole Goal Met: ${r7Count} of ${state.weeklyFloor} ✓`
        : `Weekly Pole Goal: ${r7Count} of ${state.weeklyFloor} sessions`;
    document.getElementById('missionGoalFill').style.width = `${goalPct}%`;
    document.getElementById('missionNextFocus').textContent = `Next focus: ${nextP.icon} ${nextP.name}`;
    document.getElementById('btnStartSession').textContent = `▶ Start ${state.duration}-Min Session`;

    const modeObj = DATA.MODES[state.mode];
    const jointPill = state.flaggedJoints.length
      ? `<span class="summary-pill warn">🛡️ Guarding ${state.flaggedJoints.length} joint${state.flaggedJoints.length === 1 ? '' : 's'}</span>`
      : `<span class="summary-pill">🛡️ All Joints Clear</span>`;
    document.getElementById('settingsSummaryPills').innerHTML = `
      <span class="summary-pill">${modeObj.icon} ${modeObj.label}</span>
      <span class="summary-pill">🎯 ${capitalize(state.level)}</span>
      <span class="summary-pill">⏱ ${state.duration} min</span>
      ${jointPill}
    `;

    document.querySelectorAll('#modeSelector .seg-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.mode === state.mode);
    });
    document.getElementById('modeHint').textContent = DATA.MODES[state.mode].desc;

    document.querySelectorAll('#levelSelector .seg-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.level === state.level);
    });
    const lvlHints = {
      beginner: 'Safest closed-chain, low-flow & bent-elbow foundation.',
      intermediate: 'Adds skin-contact leg hangs, sliding entries & active flex lifts.',
      advanced: 'Includes slow invert negatives & end-range control — earn first!'
    };
    document.getElementById('levelHint').textContent = lvlHints[state.level];

    document.querySelectorAll('#durationSelector .seg-btn').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.duration) === Number(state.duration));
    });
    document.getElementById('focusPillarSelect').value = state.focusPillar;

    document.getElementById('btnClearJoints').classList.toggle('hidden', state.flaggedJoints.length === 0);
    document.getElementById('jointChips').innerHTML = DATA.JOINTS.map((j) => {
      const flagged = state.flaggedJoints.includes(j.id);
      return `<button class="chip ${flagged ? 'joint-flagged' : ''}" data-joint="${j.id}" title="${escapeHtml(j.note)}">${j.icon} ${j.label}${flagged ? ' · Guarded' : ''}</button>`;
    }).join('');

    document.getElementById('quickMenusStrip').innerHTML = DATA.QUICK_MENUS.map((m) => {
      return `<button class="menu-tile ${state.activeMenuId === m.id ? 'active-menu' : ''}" data-menu-id="${m.id}">
        <div class="menu-tile-top">
          <span class="menu-tile-icon">${m.icon}</span>
          <span class="menu-tile-tag">${m.duration} · ${m.tag}</span>
        </div>
        <div class="menu-tile-title">${escapeHtml(m.title)}</div>
        <div class="menu-tile-sub">${escapeHtml(m.subtitle)}</div>
      </button>`;
    }).join('');

    document.getElementById('deckTitle').textContent = state.deckTitle;
    document.getElementById('deckSubtitle').textContent = state.deckSubtitle;

    const grid = document.getElementById('activeDeckGrid');
    if (!state.deck.length) {
      grid.innerHTML = `<div class="panel" style="grid-column:1/-1;text-align:center;"><p class="muted-text">No Pole cards yet. Tap <strong>Deal Pole Deck</strong> or pick a 1-Tap Micro-Session above!</p></div>`;
      return;
    }

    grid.innerHTML = state.deck
      .map((card) => {
        const d = getDrillById(card.drillId);
        if (!d) return '';
        const p = DATA.PILLARS[d.pillar];
        const jointWarn = !fitsJoints(d, state.flaggedJoints);

        return `<article class="move-card ${card.locked ? 'locked' : ''}">
          <div class="card-ribbon" style="background:${p.color}"></div>
          <div class="card-body">
            <div class="card-top-badges">
              <span class="pill" style="background:${p.color}20;color:${p.color}">${p.icon} ${p.name}</span>
              <span class="pill pill-sage">${(d.modes || ['static']).map((m) => DATA.MODES[m]?.icon || '').join(' ')}</span>
            </div>
            ${jointWarn ? `<div class="pill pill-warn">⚠️ Touches a flagged joint — tap Swap</div>` : ''}
            <h3 class="card-title">${escapeHtml(d.name)}</h3>
            <div class="card-dose-row">
              <span class="dose-label">${formatDose(card, d)}</span>
              <div class="dose-stepper">
                <button class="step-btn" data-action="minus" data-uid="${card.uid}">−</button>
                <button class="step-btn" data-action="plus" data-uid="${card.uid}">＋</button>
              </div>
            </div>
            <p class="card-cue">${escapeHtml(d.cues)}</p>
            <p class="card-breath">🌬️ ${escapeHtml(d.breathCue)}</p>
          </div>
          <div class="card-footer">
            <button class="card-action-btn" data-action="swap" data-uid="${card.uid}">🎲 Swap</button>
            <button class="card-action-btn" data-action="pick" data-uid="${card.uid}">⇄ Pick</button>
            <button class="card-action-btn ${card.locked ? 'active-lock' : ''}" data-action="lock" data-uid="${card.uid}">${card.locked ? '🔒 Locked' : '🔓 Lock'}</button>
            <button class="card-action-btn card-action-icon" data-action="remove" data-uid="${card.uid}">✕</button>
          </div>
        </article>`;
      })
      .join('');
  }

  function renderSpinnerView() {
    document.getElementById('spinnerProprioTip').textContent = DATA.PROPRIOCEPTION_TIP;
    document.getElementById('spinnerCoreCues').innerHTML = DATA.CORE_CUES.map(
      (c) => `<div class="pole-cue-pill">✦ ${escapeHtml(c)}</div>`
    ).join('');

    const spinCats = DATA.SYLLABUS.filter((c) => c.id !== 'caution');
    document.getElementById('spinCatToggles').innerHTML = spinCats
      .map((c) => {
        const active = state.spinnerCats.includes(c.id);
        return `<button class="chip ${active ? 'active' : ''}" data-spin-cat="${c.id}">${c.icon} ${escapeHtml(c.name.replace(/^\d+\.\s*/, ''))}</button>`;
      })
      .join('');

    const grid = document.getElementById('comboSlotsGrid');
    if (!state.comboSlots.length) {
      spinCombo(false);
      return;
    }

    grid.innerHTML = state.comboSlots
      .map(
        (s, idx) => `<div class="combo-slot-card ${s.locked ? 'locked' : ''}">
          <div class="card-top-badges">
            <span class="combo-slot-num">Move ${idx + 1}</span>
            <span class="pill safety-${s.safetyLevel}">${s.catIcon} ${escapeHtml(s.catName.replace(/^\d+\.\s*/, ''))}</span>
          </div>
          <div class="combo-slot-move">${escapeHtml(s.moveName)}</div>
          <div class="combo-slot-actions">
            <button class="card-action-btn" data-slot-reroll="${s.id}">🎲 Reroll</button>
            <button class="card-action-btn ${s.locked ? 'active-lock' : ''}" data-slot-lock="${s.id}">${s.locked ? '🔒' : '🔓'}</button>
          </div>
        </div>`
      )
      .join('');
  }

  function renderSyllabusView() {
    const q = (document.getElementById('syllabusSearch').value || '').trim().toLowerCase();
    document.querySelectorAll('#syllabusLevelFilter .chip').forEach((b) => {
      b.classList.toggle('active', b.dataset.sylLevel === activeSyllabusFilter);
    });

    const levels = ['beginner', 'intermediate', 'advanced'];
    document.getElementById('syllabusGrid').innerHTML = DATA.SYLLABUS.map((cat) => {
      const blocks = levels
        .filter((lvl) => activeSyllabusFilter === 'all' || activeSyllabusFilter === 'earned' || activeSyllabusFilter === lvl)
        .map((lvl) => {
          const moves = (cat.levels[lvl] || []).filter((mv) => {
            if (activeSyllabusFilter === 'earned' && !state.earnedMoves.includes(mv)) return false;
            if (q && !mv.toLowerCase().includes(q) && !cat.name.toLowerCase().includes(q)) return false;
            return true;
          });
          if (!moves.length) return '';
          return `<div class="pole-level-block">
            <h4>${lvl}</h4>
            <div class="syllabus-move-list">
              ${moves
                .map((mv) => {
                  const earned = state.earnedMoves.includes(mv);
                  return `<div class="syllabus-move-row ${earned ? 'earned' : ''}">
                    <span>${escapeHtml(mv)}</span>
                    <div class="syllabus-row-btns">
                      <button class="mini-pill-btn ${earned ? 'earned-on' : ''}" data-syl-earn="${escapeHtml(mv)}" title="Mark safely earned with muscle">${earned ? '✓ Earned' : '✓'}</button>
                      <button class="mini-pill-btn" data-syl-add="${escapeHtml(mv)}" data-syl-cat="${cat.id}" data-syl-note="${escapeHtml(cat.hypermobilityNote)}" title="Add to today's Pole Deck">＋</button>
                    </div>
                  </div>`;
                })
                .join('')}
            </div>
          </div>`;
        })
        .join('');

      if (!blocks && (q || activeSyllabusFilter === 'earned')) return '';
      return `<article class="pole-cat-card">
        <div class="card-top-badges">
          <h3 class="card-title">${cat.icon} ${escapeHtml(cat.name)}</h3>
          <span class="pill safety-${cat.safetyLevel}">${escapeHtml(cat.safetyBadge)}</span>
        </div>
        <p class="muted-text" style="margin:0">${escapeHtml(cat.subtitle)}</p>
        <div class="pole-note"><strong>Hypermobility Note:</strong> ${escapeHtml(cat.hypermobilityNote)}</div>
        ${blocks}
      </article>`;
    }).join('');
  }

  function renderArmorView() {
    const { rank, next } = getRank();
    document.getElementById('heroRankIcon').textContent = rank.icon;
    document.getElementById('heroRankTitle').textContent = `Lv. ${rank.level} · ${rank.title}`;
    document.getElementById('heroXpCurrent').textContent = `${state.xp} XP`;
    if (next) {
      const pct = Math.min(100, Math.round(((state.xp - rank.minXp) / (next.minXp - rank.minXp)) * 100));
      document.getElementById('heroXpFill').style.width = `${pct}%`;
      document.getElementById('heroXpNext').textContent = `${next.minXp - state.xp} XP to ${next.title}`;
    } else {
      document.getElementById('heroXpFill').style.width = '100%';
      document.getElementById('heroXpNext').textContent = 'Max Rank ✦';
    }

    document.getElementById('statSessions').textContent = state.history.length;
    document.getElementById('statEarned').textContent = state.earnedMoves.length;
    document.getElementById('statSmartStops').textContent = state.smartStops || 0;

    const r7 = getRolling7();
    document.getElementById('floorTargetDisplay').textContent = state.weeklyFloor;
    const pct = Math.min(100, Math.round((r7.length / Math.max(1, state.weeklyFloor)) * 100));
    document.getElementById('floorMeterFill').style.width = `${pct}%`;
    document.getElementById('floorStatusCopy').textContent =
      r7.length >= state.weeklyFloor
        ? `Weekly Pole Floor met (${r7.length} of ${state.weeklyFloor} sessions in the last 7 days)!`
        : `${state.weeklyFloor - r7.length} more micro-session (even a 5-min Gateway Toy!) in the rolling 7 days to hit your Floor.`;

    const counts = getPillarCounts7();
    const r = 34;
    const circ = 2 * Math.PI * r;
    document.getElementById('armorRingsGrid').innerHTML = Object.values(DATA.PILLARS)
      .map((p) => {
        const c = counts[p.id] || 0;
        const off = circ * (1 - Math.min(1, c / p.weeklyTarget));
        return `<button class="armor-ring-card" data-roll-pillar="${p.id}" title="${escapeHtml(p.desc)}">
          <div class="ring-svg-wrap">
            <svg class="ring-svg" width="82" height="82" viewBox="0 0 82 82">
              <circle cx="41" cy="41" r="${r}" fill="none" stroke="var(--border)" stroke-width="7"></circle>
              <circle cx="41" cy="41" r="${r}" fill="none" stroke="${p.color}" stroke-width="7"
                stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${off}"></circle>
            </svg>
            <span class="ring-center">${p.icon}</span>
          </div>
          <div class="ring-name">${p.name}</div>
          <div class="ring-count">${c} / ${p.weeklyTarget} this week</div>
        </button>`;
      })
      .join('');

    document.getElementById('badgesCountMeta').textContent = `${state.badges.length} / ${DATA.BADGES.length} unlocked`;
    document.getElementById('badgesGrid').innerHTML = DATA.BADGES.map((b) => {
      const unlocked = state.badges.includes(b.id);
      return `<div class="badge-card ${unlocked ? 'unlocked' : ''}">
        <span class="badge-icon">${b.icon}</span>
        <div>
          <div class="badge-name">${escapeHtml(b.name)}</div>
          <div class="badge-desc">${escapeHtml(b.desc)}</div>
        </div>
      </div>`;
    }).join('');

    const hEl = document.getElementById('historyList');
    if (!state.history.length) {
      hEl.innerHTML = `<p class="muted-text">No pole sessions logged yet — try the 5-Min Gateway Toy to light up your Pole Armor!</p>`;
    } else {
      hEl.innerHTML = state.history
        .slice(0, 12)
        .map((h) => {
          const dt = new Date(h.timestamp).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
          const icons = (h.pillars || []).map((p) => DATA.PILLARS[p]?.icon || '').join(' ');
          return `<div class="history-item">
            <div>
              <strong>${escapeHtml(h.title)}</strong>
              <div class="muted-inline">${dt} · ${DATA.MODES[h.mode]?.label || h.mode} · ${h.moveCount} cards${h.earlyStop ? ' · 🧠 Smart Stop' : ''}</div>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              <span>${icons}</span>
              <span class="pill" style="background:var(--accent-soft);color:var(--accent)">+${h.xp} XP</span>
            </div>
          </div>`;
        })
        .join('');
    }
  }

  /* ------------------------------------------------------------------------
     PICKER MODAL
     ------------------------------------------------------------------------ */
  function openPicker(ctx) {
    pickerContext = ctx;
    document.getElementById('pickerTitle').textContent =
      ctx.mode === 'swap' ? 'Choose Replacement Pole Card' : 'Add a Pole Card to Deck';
    document.getElementById('pickerSearch').value = '';
    document.getElementById('pickerShowAll').checked = false;
    document.getElementById('pickerModal').classList.remove('hidden');
    renderPicker();
  }

  function renderPicker() {
    const q = (document.getElementById('pickerSearch').value || '').trim().toLowerCase();
    const showAll = document.getElementById('pickerShowAll').checked;
    const pool = getCompatiblePool({ ignoreMode: showAll, ignoreLevel: showAll, ignoreJoints: showAll }).filter((d) => {
      if (!q) return true;
      return d.name.toLowerCase().includes(q) || d.cues.toLowerCase().includes(q);
    });

    const el = document.getElementById('pickerList');
    if (!pool.length) {
      el.innerHTML = `<p class="muted-text" style="text-align:center;padding:16px;">No matches. Try checking "Show all".</p>`;
      return;
    }
    el.innerHTML = pool
      .map((d) => {
        const p = DATA.PILLARS[d.pillar];
        return `<button class="picker-item" data-pick-drill="${d.id}">
          <div>
            <div class="picker-item-title">${p.icon} ${escapeHtml(d.name)}</div>
            <div class="picker-item-sub">${p.name} · ${formatDose(createCard(d), d)}</div>
          </div>
          <span class="pill pill-sage">${pickerContext?.mode === 'swap' ? 'Swap' : 'Add'}</span>
        </button>`;
      })
      .join('');
  }

  function closePicker() {
    document.getElementById('pickerModal').classList.add('hidden');
    pickerContext = null;
  }

  function switchTab(id) {
    document.querySelectorAll('.nav-tab').forEach((b) => {
      const a = b.dataset.tab === id;
      b.classList.toggle('active', a);
      b.setAttribute('aria-selected', String(a));
    });
    document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === `view-${id}`));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ------------------------------------------------------------------------
     EVENT WIRING
     ------------------------------------------------------------------------ */
  function bindEvents() {
    document.querySelectorAll('.nav-tab').forEach((b) => b.addEventListener('click', () => switchTab(b.dataset.tab)));

    document.getElementById('btnThemeToggle').addEventListener('click', () => {
      state.theme = state.theme === 'velvet' ? 'studio' : 'velvet';
      saveState();
      applyThemeAudio();
    });
    document.getElementById('btnSoundToggle').addEventListener('click', () => {
      state.soundEnabled = !state.soundEnabled;
      saveState();
      applyThemeAudio();
      if (state.soundEnabled) AUDIO.cardSwap();
    });

    document.getElementById('modeSelector').addEventListener('click', (e) => {
      const b = e.target.closest('[data-mode]');
      if (!b) return;
      state.mode = b.dataset.mode;
      dealFreshDeck({ keepLocked: false, silent: true });
      AUDIO.cardSwap();
      showToast(`Mode: ${DATA.MODES[state.mode].label}`);
    });

    document.getElementById('levelSelector').addEventListener('click', (e) => {
      const b = e.target.closest('[data-level]');
      if (!b) return;
      state.level = b.dataset.level;
      document.getElementById('spinLevelSelect').value = state.level;
      dealFreshDeck({ keepLocked: false, silent: true });
      AUDIO.cardSwap();
    });

    document.getElementById('durationSelector').addEventListener('click', (e) => {
      const b = e.target.closest('[data-duration]');
      if (!b) return;
      state.duration = Number(b.dataset.duration);
      dealFreshDeck({ keepLocked: true, silent: true });
      AUDIO.cardSwap();
    });

    document.getElementById('focusPillarSelect').addEventListener('change', (e) => {
      state.focusPillar = e.target.value;
      dealFreshDeck({ keepLocked: false });
    });

    document.getElementById('jointChips').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-joint]');
      if (!chip) return;
      const j = chip.dataset.joint;
      state.flaggedJoints = state.flaggedJoints.includes(j)
        ? state.flaggedJoints.filter((x) => x !== j)
        : [...state.flaggedJoints, j];
      saveState();
      AUDIO.cardSwap();
      renderDeckView();
    });
    document.getElementById('btnClearJoints').addEventListener('click', () => {
      state.flaggedJoints = [];
      saveState();
      renderDeckView();
    });

    const toggleDrawer = (drawerId, btnId, otherDrawerId, otherBtnId, labelOpen, labelClosed) => {
      const drawer = document.getElementById(drawerId);
      const btn = document.getElementById(btnId);
      const otherDrawer = document.getElementById(otherDrawerId);
      const otherBtn = document.getElementById(otherBtnId);
      const willOpen = drawer.classList.contains('hidden');
      drawer.classList.toggle('hidden', !willOpen);
      btn.setAttribute('aria-expanded', String(willOpen));
      btn.textContent = willOpen ? labelOpen : labelClosed;
      if (willOpen && otherDrawer && !otherDrawer.classList.contains('hidden')) {
        otherDrawer.classList.add('hidden');
        otherBtn.setAttribute('aria-expanded', 'false');
        otherBtn.textContent = otherBtn.id === 'btnToggleCustomize' ? '⚙ Customize ▾' : '📋 Presets ▾';
      }
    };

    document.getElementById('btnToggleCustomize').addEventListener('click', () => {
      toggleDrawer('customizeDrawer', 'btnToggleCustomize', 'presetsDrawer', 'btnTogglePresets', '⚙ Customize ▴', '⚙ Customize ▾');
    });
    document.getElementById('btnTogglePresets').addEventListener('click', () => {
      toggleDrawer('presetsDrawer', 'btnTogglePresets', 'customizeDrawer', 'btnToggleCustomize', '📋 Presets ▴', '📋 Presets ▾');
    });

    document.getElementById('btnRollDeck').addEventListener('click', () => dealFreshDeck({ keepLocked: true }));
    document.getElementById('btnRollDeckDrawer').addEventListener('click', () => {
      dealFreshDeck({ keepLocked: true });
      document.getElementById('customizeDrawer').classList.add('hidden');
      const btn = document.getElementById('btnToggleCustomize');
      btn.textContent = '⚙ Customize ▾';
      btn.setAttribute('aria-expanded', 'false');
    });
    document.getElementById('btnAddCard').addEventListener('click', () => openPicker({ mode: 'add' }));
    document.getElementById('btnQuickComplete').addEventListener('click', () => completeSession({ earlyStop: false }));
    document.getElementById('btnStartSession').addEventListener('click', openRunner);

    document.getElementById('quickMenusStrip').addEventListener('click', (e) => {
      const tile = e.target.closest('[data-menu-id]');
      if (tile) {
        loadMenu(tile.dataset.menuId);
        document.getElementById('presetsDrawer').classList.add('hidden');
        const btn = document.getElementById('btnTogglePresets');
        btn.textContent = '📋 Presets ▾';
        btn.setAttribute('aria-expanded', 'false');
      }
    });

    document.getElementById('activeDeckGrid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const act = btn.dataset.action;
      const id = btn.dataset.uid;
      const card = state.deck.find((c) => c.uid === id);
      if (!card) return;
      if (act === 'swap') swapCard(id);
      else if (act === 'pick') openPicker({ mode: 'swap', cardUid: id });
      else if (act === 'lock') { card.locked = !card.locked; saveState(); renderDeckView(); }
      else if (act === 'remove') { state.deck = state.deck.filter((c) => c.uid !== id); saveState(); renderDeckView(); }
      else if (act === 'plus') { card.sets = Math.min(5, (card.sets || 2) + 1); saveState(); renderDeckView(); }
      else if (act === 'minus') { card.sets = Math.max(1, (card.sets || 2) - 1); saveState(); renderDeckView(); }
    });

    // Combo Spinner events
    document.getElementById('btnSpinCombo').addEventListener('click', () => spinCombo(false));
    document.getElementById('btnSpinUnlocked').addEventListener('click', () => spinCombo(true));
    document.getElementById('spinCatToggles').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-spin-cat]');
      if (!btn) return;
      const cid = btn.dataset.spinCat;
      if (state.spinnerCats.includes(cid)) {
        if (state.spinnerCats.length > 1) state.spinnerCats = state.spinnerCats.filter((x) => x !== cid);
      } else {
        state.spinnerCats.push(cid);
      }
      saveState();
      spinCombo(true);
    });
    document.getElementById('comboSlotsGrid').addEventListener('click', (e) => {
      const rr = e.target.closest('[data-slot-reroll]');
      if (rr) { rerollComboSlot(rr.dataset.slotReroll); return; }
      const lk = e.target.closest('[data-slot-lock]');
      if (lk) {
        const s = state.comboSlots.find((x) => x.id === lk.dataset.slotLock);
        if (s) { s.locked = !s.locked; saveState(); renderSpinnerView(); }
      }
    });
    document.getElementById('btnSendComboToDeck').addEventListener('click', () => {
      state.deck = [];
      state.comboSlots.forEach((s) => addSyllabusMoveToDeck(s.moveName, s.catId, s.note, true));
      state.deckTitle = `🎲 Custom ${state.comboSlots.length}-Move Pole Combo`;
      state.deckSubtitle = 'Run at half speed with soft elbows & packed shoulder blades.';
      unlockBadge('combo_spinner');
      saveState();
      renderAll();
      switchTab('deck');
      showToast('✨ Combo loaded into your Pole Deck!');
    });

    // Syllabus events
    document.getElementById('syllabusSearch').addEventListener('input', renderSyllabusView);
    document.getElementById('syllabusLevelFilter').addEventListener('click', (e) => {
      const b = e.target.closest('[data-syl-level]');
      if (!b) return;
      activeSyllabusFilter = b.dataset.sylLevel;
      renderSyllabusView();
    });
    document.getElementById('syllabusGrid').addEventListener('click', (e) => {
      const earn = e.target.closest('[data-syl-earn]');
      if (earn) {
        const mv = earn.dataset.sylEarn;
        state.earnedMoves = state.earnedMoves.includes(mv)
          ? state.earnedMoves.filter((x) => x !== mv)
          : [...state.earnedMoves, mv];
        if (state.earnedMoves.length >= 3) unlockBadge('earned_first');
        saveState();
        AUDIO.tick(false);
        renderAll();
        return;
      }
      const add = e.target.closest('[data-syl-add]');
      if (add) {
        addSyllabusMoveToDeck(add.dataset.sylAdd, add.dataset.sylCat, add.dataset.sylNote);
      }
    });

    // Runner modal
    document.getElementById('btnRunnerClose').addEventListener('click', closeRunner);
    document.getElementById('btnPacerPlay').addEventListener('click', togglePacer);
    document.getElementById('btnPacerReset').addEventListener('click', resetPacerVisual);
    document.getElementById('btnPacerSound').addEventListener('click', () => {
      state.soundEnabled = !state.soundEnabled;
      saveState();
      applyThemeAudio();
      document.getElementById('btnPacerSound').textContent = state.soundEnabled ? '🔔 Chimes On' : '🔕 Muted';
    });
    document.getElementById('btnRunnerNext').addEventListener('click', advanceRunner);
    document.getElementById('btnRunnerPrev').addEventListener('click', retreatRunner);
    document.getElementById('btnBankEarly').addEventListener('click', () => completeSession({ earlyStop: true }));
    document.getElementById('btnRunnerSwap').addEventListener('click', () => {
      const c = state.deck[runner.cardIndex];
      if (c) swapCard(c.uid);
    });

    // Picker modal
    document.getElementById('btnPickerClose').addEventListener('click', closePicker);
    document.getElementById('pickerSearch').addEventListener('input', renderPicker);
    document.getElementById('pickerShowAll').addEventListener('change', renderPicker);
    document.getElementById('pickerList').addEventListener('click', (e) => {
      const item = e.target.closest('[data-pick-drill]');
      if (!item || !pickerContext) return;
      const d = getDrillById(item.dataset.pickDrill);
      if (!d) return;
      if (pickerContext.mode === 'swap') {
        const idx = state.deck.findIndex((c) => c.uid === pickerContext.cardUid);
        if (idx !== -1) {
          const lk = state.deck[idx].locked;
          state.deck[idx] = createCard(d);
          state.deck[idx].locked = lk;
        }
      } else {
        state.deck.push(createCard(d));
      }
      saveState();
      AUDIO.cardSwap();
      closePicker();
      renderAll();
      showToast(`Card ready: ${d.name}`);
    });

    // Complete modal
    document.getElementById('btnCloseComplete').addEventListener('click', () => {
      document.getElementById('completeModal').classList.add('hidden');
    });

    // Armor events
    document.getElementById('btnFloorMinus').addEventListener('click', () => {
      state.weeklyFloor = Math.max(1, state.weeklyFloor - 1);
      saveState();
      renderAll();
    });
    document.getElementById('btnFloorPlus').addEventListener('click', () => {
      state.weeklyFloor = Math.min(7, state.weeklyFloor + 1);
      saveState();
      renderAll();
    });
    document.getElementById('armorRingsGrid').addEventListener('click', (e) => {
      const card = e.target.closest('[data-roll-pillar]');
      if (!card) return;
      state.focusPillar = card.dataset.rollPillar;
      dealFreshDeck({ keepLocked: false });
      switchTab('deck');
    });

    document.getElementById('btnExportData').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pole-flow-quest-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Backup JSON downloaded!');
    });
    document.getElementById('inputImportData').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          state = Object.assign(clone(DEFAULT_STATE), JSON.parse(r.result));
          saveState();
          renderAll();
          showToast('Backup restored!');
        } catch (err) {
          showToast('Could not read backup file.');
        }
      };
      r.readAsText(file);
    });

    // Custom move modal
    document.getElementById('btnOpenCustomMove').addEventListener('click', () => {
      document.getElementById('customMoveModal').classList.remove('hidden');
    });
    document.getElementById('btnCustomClose').addEventListener('click', () => {
      document.getElementById('customMoveModal').classList.add('hidden');
    });
    document.getElementById('customMoveForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('cmName').value.trim();
      if (!name) return;
      const pacer = document.getElementById('cmPacer').value;
      const d = {
        id: 'custom_pole_' + Date.now().toString(36),
        name,
        pillar: document.getElementById('cmPillar').value,
        modes: ['static', 'spin', 'floor'],
        levels: ['beginner', 'intermediate', 'advanced'],
        jointLoad: [],
        sets: 2,
        reps: 6,
        holdSec: pacer === 'flow' ? 45 : 20,
        pacerMode: pacer,
        tempo: { up: 2, hold: 1, down: 3, labels: ['Move Smooth', 'Control', '3s Lower'] },
        cues: document.getElementById('cmCues').value.trim() || 'Soft elbows, pack shoulder blades down, transfer weight over 2 seconds.',
        breathCue: 'Smooth 360° rib breath — muscle owns every shape.',
        safetyNote: 'Custom pole card.',
        source: 'Custom Drill'
      };
      state.customDrills.push(d);
      state.deck.push(createCard(d));
      saveState();
      e.target.reset();
      document.getElementById('customMoveModal').classList.add('hidden');
      renderAll();
      showToast(`✨ Added "${name}" to Pole Deck!`);
    });

    document.querySelectorAll('.modal-backdrop').forEach((bd) => {
      bd.addEventListener('click', (e) => {
        if (e.target !== bd) return;
        if (bd.id === 'runnerModal') closeRunner();
        else if (bd.id === 'pickerModal') closePicker();
        else bd.classList.add('hidden');
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (runner.open) closeRunner();
        closePicker();
        document.getElementById('completeModal').classList.add('hidden');
        document.getElementById('customMoveModal').classList.add('hidden');
      }
    });
  }

  function init() {
    bindEvents();
    if (!state.deck.length) dealFreshDeck({ keepLocked: false, silent: true });
    else renderAll();
  }

  init();
})();
