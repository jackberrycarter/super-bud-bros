// Super Bud Bros. — Authentic NES Platformer Engine
// 426x240 widescreen NES pixel art, Mario physics, 2P simultaneous co-op,
// Smoke-Bubble respawn, friendly head-bounce, PS5/Xbox Gamepads, secrets & Buzzkill boss!

(() => {
  const W = 426;
  const H = 240;
  const TILE = 16;
  const GRAVITY = 0.29;
  const MAX_FALL = 5.4;

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  // ---- HUD & DOM ----
  const elP1Lives = document.getElementById('hud-p1-lives');
  const elP1State = document.getElementById('hud-p1-state');
  const elP1Score = document.getElementById('hud-p1-score');
  const elNugs = document.getElementById('hud-nugs');
  const elWorld = document.getElementById('hud-world');
  const elTime = document.getElementById('hud-time');
  const elP2Block = document.getElementById('hud-p2-block');
  const elP2Lives = document.getElementById('hud-p2-lives');
  const elP2State = document.getElementById('hud-p2-state');
  const elPadStatus = document.getElementById('pad-status');
  const elOverlay = document.getElementById('screen-overlay');
  const elStageWrap = document.getElementById('stage-wrap');
  const elBtnMute = document.getElementById('btn-mute');
  const elBtnCrt = document.getElementById('btn-crt');
  const elBtnPause = document.getElementById('btn-pause');
  const elBtnControls = document.getElementById('btn-controls');

  // ---- High Scores ----
  const HS_KEY = 'super_bud_bros_scores_v1';
  function loadScores() {
    try {
      const r = JSON.parse(localStorage.getItem(HS_KEY));
      if (Array.isArray(r) && r.length) return r.slice(0, 6);
    } catch {}
    return [
      { initials: 'DAD', score: 42000, nugs: 120 },
      { initials: 'BLZ', score: 28400, nugs: 84 },
      { initials: 'HZE', score: 19600, nugs: 62 },
      { initials: 'JST', score: 14200, nugs: 48 },
      { initials: 'NUG', score: 8420, nugs: 30 },
    ];
  }
  function saveScore(entry) {
    const list = loadScores();
    list.push(entry);
    list.sort((a, b) => b.score - a.score);
    try { localStorage.setItem(HS_KEY, JSON.stringify(list.slice(0, 6))); } catch {}
  }

  // ---- State ----
  const state = {
    screen: 'title', // title | intro | playing | paused | stage_clear | gameover | victory
    playersCount: 1,
    soloHero: 1, // 1 = Blaze, 2 = Haze
    startStage: 1,
    stashCheat: false, // 420 or Konami -> 30 lives + Fire Bud!
    crtOn: false,
    controlsOpen: false,
    menuIdx: 0,

    stageId: 1,
    stage: null,
    mainStageBackup: null, // saved while inside secret bonus room!
    camX: 0,
    tick: 0,
    timer: 400,
    timerTick: 0,
    introTimer: 0,
    clearTimer: 0,
    checkpointReached: false,
    flagSlide: null,
    bridgeCollapse: null,
    totalNugs: 0,
    score: 0,
    initials: ['D', 'A', 'D'],
    initialsPos: 0,
    scoreSaved: false,

    players: [],
    enemies: [],
    items: [],
    fireballs: [],
    enemyShots: [],
    particles: [],
    popups: [],
    bumps: [], // active tile bump animations
    vines: [], // growing secret hemp-stalks
  };

  // ---- Input (Keyboard + PS5/Xbox Gamepads) ----
  const keysDown = new Set();
  const keysJust = new Set();
  const padPrevB = [[], []];
  const padPrevD = [{ u: false, d: false, l: false, r: false }, { u: false, d: false, l: false, r: false }];

  // Secret codes on Title Screen: "420" OR Konami Code!
  let codeBuf = [];
  const KONAMI = ['U', 'U', 'D', 'D', 'L', 'R', 'L', 'R', 'B', 'A'];
  let konamiBuf = [];

  function activateSecret() {
    if (state.stashCheat) return;
    state.stashCheat = true;
    NESAudio.init();
    NESAudio.sfxSecret();
    renderOverlay();
  }

  function feedSecret(code) {
    if (state.screen !== 'title') return;
    if (code === 'Digit4' || code === 'Numpad4') codeBuf.push('4');
    else if (code === 'Digit2' || code === 'Numpad2') codeBuf.push('2');
    else if (code === 'Digit0' || code === 'Numpad0') codeBuf.push('0');
    if (codeBuf.length > 3) codeBuf.shift();
    if (codeBuf.join('') === '420') { activateSecret(); codeBuf = []; }

    const map = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R', KeyB: 'B', KeyA: 'A' };
    if (map[code]) {
      konamiBuf.push(map[code]);
      if (konamiBuf.length > 10) konamiBuf.shift();
      if (konamiBuf.length === 10 && KONAMI.every((v, i) => konamiBuf[i] === v)) {
        activateSecret();
        konamiBuf = [];
      }
    }
  }

  window.addEventListener('keydown', (e) => {
    const c = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(c)) {
      if (state.screen !== 'gameover' && state.screen !== 'victory') e.preventDefault();
    }
    if (!keysDown.has(c)) {
      keysJust.add(c);
      NESAudio.init();
      feedSecret(c);
      handleMenuKey(c);
    }
    keysDown.add(c);
  });
  window.addEventListener('keyup', (e) => keysDown.delete(e.code));

  function pollPads() {
    const raw = navigator.getGamepads ? navigator.getGamepads() : [];
    const pads = [];
    for (let i = 0; i < raw.length; i++) if (raw[i] && raw[i].connected) pads.push(raw[i]);
    if (pads.length >= 2) { elPadStatus.textContent = '2 GAMEPADS READY'; elPadStatus.classList.add('ready'); }
    else if (pads.length === 1) { elPadStatus.textContent = 'GAMEPAD READY'; elPadStatus.classList.add('ready'); }
    else { elPadStatus.textContent = 'KEYBOARD + GAMEPAD'; elPadStatus.classList.remove('ready'); }

    pads.slice(0, 2).forEach((pad, idx) => {
      const pb = padPrevB[idx], pd = padPrevD[idx];
      const bp = (n) => !!(pad.buttons[n] && pad.buttons[n].pressed);
      const bj = (n) => bp(n) && !pb[n];
      const ax = pad.axes[0] || 0, ay = pad.axes[1] || 0;
      const dU = bp(12) || ay < -0.5, dD = bp(13) || ay > 0.5, dL = bp(14) || ax < -0.5, dR = bp(15) || ax > 0.5;
      if (idx === 0) {
        if (dU && !pd.u) { NESAudio.init(); feedSecret('ArrowUp'); handleMenuKey('ArrowUp'); }
        if (dD && !pd.d) { NESAudio.init(); feedSecret('ArrowDown'); handleMenuKey('ArrowDown'); }
        if (dL && !pd.l) { NESAudio.init(); feedSecret('ArrowLeft'); handleMenuKey('ArrowLeft'); }
        if (dR && !pd.r) { NESAudio.init(); feedSecret('ArrowRight'); handleMenuKey('ArrowRight'); }
        if (bj(1)) { NESAudio.init(); feedSecret('KeyB'); }
        if (bj(0)) {
          NESAudio.init();
          if (state.screen === 'title' && konamiBuf.length >= 9 && konamiBuf[konamiBuf.length - 1] === 'B') feedSecret('KeyA');
          else handleMenuKey('Enter');
        }
        if (bj(9)) { NESAudio.init(); handleMenuKey('Escape'); }
      }
      pad._just = [];
      for (let i = 0; i < pad.buttons.length; i++) { pad._just[i] = bj(i); pb[i] = bp(i); }
      pd.u = dU; pd.d = dD; pd.l = dL; pd.r = dR;
    });
    return pads;
  }

  function readInput(slotIdx, pads) {
    const inp = { left: false, right: false, up: false, down: false, jump: false, jumpJust: false, run: false, fireJust: false };
    const is2P = state.playersCount === 2;
    if (slotIdx === 0) {
      inp.left = keysDown.has('KeyA') || (!is2P && keysDown.has('ArrowLeft'));
      inp.right = keysDown.has('KeyD') || (!is2P && keysDown.has('ArrowRight'));
      inp.up = keysDown.has('KeyW') || (!is2P && keysDown.has('ArrowUp'));
      inp.down = keysDown.has('KeyS') || (!is2P && keysDown.has('ArrowDown'));
      inp.jump = keysDown.has('Space') || keysDown.has('KeyX') || keysDown.has('KeyK') || (!is2P && keysDown.has('ArrowUp'));
      inp.jumpJust = keysJust.has('Space') || keysJust.has('KeyX') || keysJust.has('KeyK') || (!is2P && keysJust.has('ArrowUp'));
      inp.run = keysDown.has('ShiftLeft') || keysDown.has('KeyZ') || keysDown.has('KeyJ') || keysDown.has('KeyF');
      inp.fireJust = keysJust.has('KeyZ') || keysJust.has('KeyJ') || keysJust.has('KeyF') || keysJust.has('ShiftLeft');
    } else {
      inp.left = keysDown.has('ArrowLeft') || keysDown.has('KeyJ');
      inp.right = keysDown.has('ArrowRight') || keysDown.has('KeyL');
      inp.up = keysDown.has('ArrowUp') || keysDown.has('KeyI');
      inp.down = keysDown.has('ArrowDown') || keysDown.has('KeyK');
      inp.jump = keysDown.has('Numpad2') || keysDown.has('Period') || keysDown.has('KeyO') || keysDown.has('ArrowUp');
      inp.jumpJust = keysJust.has('Numpad2') || keysJust.has('Period') || keysJust.has('KeyO') || keysJust.has('ArrowUp');
      inp.run = keysDown.has('Numpad1') || keysDown.has('Slash') || keysDown.has('ShiftRight') || keysDown.has('KeyU');
      inp.fireJust = keysJust.has('Numpad1') || keysJust.has('Slash') || keysJust.has('ShiftRight') || keysJust.has('KeyU');
    }
    const pad = pads[slotIdx];
    if (pad) {
      const b = (n) => !!(pad.buttons[n] && pad.buttons[n].pressed);
      const bj = (n) => !!(pad._just && pad._just[n]);
      const ax = pad.axes[0] || 0, ay = pad.axes[1] || 0;
      if (b(14) || ax < -0.35) inp.left = true;
      if (b(15) || ax > 0.35) inp.right = true;
      if (b(12) || ay < -0.45) inp.up = true;
      if (b(13) || ay > 0.45) inp.down = true;
      if (b(0)) inp.jump = true;
      if (bj(0)) inp.jumpJust = true;
      if (b(2) || b(1) || b(5) || b(7)) inp.run = true;
      if (bj(2) || bj(1) || bj(5) || bj(7)) inp.fireJust = true;
    }
    return inp;
  }

  // ---- Menu Keys ----
  function handleMenuKey(c) {
    if (state.controlsOpen) {
      if (c === 'Escape' || c === 'Enter') { state.controlsOpen = false; renderOverlay(); }
      return;
    }
    if (state.screen === 'playing' && (c === 'Escape' || c === 'KeyP')) {
      state.screen = 'paused'; renderOverlay(); return;
    }
    if (state.screen === 'paused' && (c === 'Escape' || c === 'KeyP' || c === 'Enter')) {
      state.screen = 'playing'; renderOverlay(); return;
    }
    if (state.screen === 'title') {
      if (c === 'ArrowUp' || c === 'KeyW') { state.menuIdx = (state.menuIdx + 4) % 5; NESAudio.sfxBump(); renderOverlay(); }
      else if (c === 'ArrowDown' || c === 'KeyS') { state.menuIdx = (state.menuIdx + 1) % 5; NESAudio.sfxBump(); renderOverlay(); }
      else if (c === 'ArrowLeft' || c === 'ArrowRight' || c === 'KeyA' || c === 'KeyD') {
        const dir = (c === 'ArrowRight' || c === 'KeyD') ? 1 : -1;
        if (state.menuIdx === 1) { state.playersCount = state.playersCount === 1 ? 2 : 1; NESAudio.sfxBump(); renderOverlay(); }
        else if (state.menuIdx === 2) { state.soloHero = state.soloHero === 1 ? 2 : 1; NESAudio.sfxBump(); renderOverlay(); }
        else if (state.menuIdx === 3) { state.startStage = ((state.startStage - 1 + dir + 4) % 4) + 1; NESAudio.sfxBump(); renderOverlay(); }
      } else if (c === 'Enter' || c === 'Space') {
        if (state.menuIdx === 0) startNewGame();
        else if (state.menuIdx === 1) { state.playersCount = state.playersCount === 1 ? 2 : 1; NESAudio.sfxBump(); renderOverlay(); }
        else if (state.menuIdx === 2) { state.soloHero = state.soloHero === 1 ? 2 : 1; NESAudio.sfxBump(); renderOverlay(); }
        else if (state.menuIdx === 3) { state.startStage = (state.startStage % 4) + 1; NESAudio.sfxBump(); renderOverlay(); }
        else if (state.menuIdx === 4) { state.controlsOpen = true; renderOverlay(); }
      }
      return;
    }
    if (state.screen === 'gameover' || state.screen === 'victory') {
      if (!state.scoreSaved) {
        if (c === 'ArrowUp' || c === 'KeyW') cycleInitial(1);
        else if (c === 'ArrowDown' || c === 'KeyS') cycleInitial(-1);
        else if (c === 'ArrowRight' || c === 'KeyD') { state.initialsPos = Math.min(2, state.initialsPos + 1); renderOverlay(); }
        else if (c === 'ArrowLeft' || c === 'KeyA') { state.initialsPos = Math.max(0, state.initialsPos - 1); renderOverlay(); }
        else if (c === 'Enter') confirmInitials();
        else if (c.startsWith('Key') && c.length === 4) {
          state.initials[state.initialsPos] = c[3];
          if (state.initialsPos < 2) state.initialsPos++;
          renderOverlay();
        }
      } else if (c === 'Enter' || c === 'Space') {
        goToTitle();
      }
    }
  }

  function cycleInitial(d) {
    const a = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    state.initials[state.initialsPos] = a[(a.indexOf(state.initials[state.initialsPos]) + d + a.length) % a.length];
    NESAudio.sfxBump();
    renderOverlay();
  }
  function confirmInitials() {
    if (state.scoreSaved) return;
    saveScore({ initials: state.initials.join(''), score: state.score, nugs: state.totalNugs });
    state.scoreSaved = true;
    NESAudio.sfx1Up();
    renderOverlay();
  }

  // ---- Player Factory & Level Setup ----
  function makeBro(heroId, slotIdx, x, y) {
    return {
      heroId, // 1=Blaze, 2=Haze
      slotIdx,
      name: heroId === 1 ? 'BLAZE' : 'HAZE',
      x, y, vx: 0, vy: 0,
      facing: 1,
      power: state.stashCheat ? 2 : 0, // 0=Small, 1=Super, 2=Fire
      lives: state.stashCheat ? 30 : 3,
      onGround: false,
      coyote: 0,
      jumpBuf: 0,
      jumpHold: 0,
      crouching: false,
      skidding: false,
      climbing: false,
      inBubble: false,
      bubbleTimer: 0,
      alive: true,
      deadTimer: 0,
      invuln: 60,
      starTimer: 0,
      fireCd: 0,
      stompCombo: 0,
      anim: 0,
    };
  }

  function startNewGame() {
    NESAudio.init();
    state.stageId = state.startStage;
    state.score = 0;
    state.totalNugs = 0;
    state.scoreSaved = false;
    state.initialsPos = 0;
    state.checkpointReached = false;
    if (state.playersCount === 2) {
      state.players = [makeBro(1, 0, 40, 180), makeBro(2, 1, 20, 180)];
    } else {
      state.players = [makeBro(state.soloHero, 0, 40, 180)];
    }
    loadStage(state.stageId, true, false);
  }

  function loadStage(id, showIntro = true, useCheckpoint = false) {
    state.stageId = id;
    state.stage = Levels.getStage(id);
    state.mainStageBackup = null;
    if (!useCheckpoint) state.checkpointReached = false;
    state.timer = 400;
    state.timerTick = 0;
    state.flagSlide = null;
    state.bridgeCollapse = null;
    state.items = [];
    state.fireballs = [];
    state.enemyShots = [];
    state.particles = [];
    state.popups = [];
    state.bumps = [];
    state.vines = [];

    const sx = useCheckpoint && state.checkpointReached && state.stage.checkpointX
      ? state.stage.checkpointX
      : state.stage.spawnX;
    const sy = state.stage.spawnY;

    state.camX = Math.max(0, sx - 90);
    state.players.forEach((p, idx) => {
      if (p.lives > 0) {
        p.alive = true;
        p.inBubble = false;
        p.deadTimer = 0;
        p.climbing = false;
        p.x = sx - idx * 20;
        p.y = sy;
        p.vx = 0; p.vy = 0;
        p.facing = 1;
        p.invuln = 60;
        p.starTimer = 0;
      }
    });

    spawnStageEnemies(state.stage);

    if (showIntro) {
      state.screen = 'intro';
      state.introTimer = 105;
      NESAudio.stopMusic();
    } else {
      state.screen = 'playing';
      NESAudio.playMusic(state.stage.music);
    }
    updateHud();
    renderOverlay();
  }

  function spawnStageEnemies(st) {
    state.enemies = st.enemies.map((e, idx) => ({
      id: idx + 1,
      type: e.type,
      x: e.x,
      y: e.y,
      vx: e.type === 'plant' ? 0 : -0.78,
      vy: 0,
      facing: -1,
      state: 'walk', // walk | flat | shell_still | shell_spin | dead
      timer: 0,
      pipeTop: e.pipeTop || e.y,
      phase: Math.random() * 6,
      throwTimer: 70 + Math.floor(Math.random() * 50),
      active: false,
    }));
  }

  function goToTitle() {
    state.screen = 'title';
    state.stage = Levels.getStage(1);
    state.camX = 0;
    NESAudio.playMusic('title');
    renderOverlay();
  }

  // ---- Tile Helpers ----
  function tileAt(c, r) {
    const st = state.stage;
    if (!st || r < 0 || r >= Levels.ROWS || c < 0 || c >= st.cols) return '.';
    return st.grid[r][c];
  }
  function isSolid(ch) {
    return ch === 'G' || ch === 'B' || ch === '?' || ch === 'H' || ch === 'U' ||
           ch === '[' || ch === ']' || ch === '{' || ch === '}' || ch === '=';
  }
  function isOneWay(ch) {
    return ch === 'T';
  }

  function addPopup(x, y, text, color = '#ffffff') {
    state.popups.push({ x, y, text, color, life: 44 });
  }

  function addDust(x, y, color = '#ffffff', count = 4) {
    for (let i = 0; i < count; i++) {
      state.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 1.8,
        vy: -0.4 - Math.random() * 1.2,
        size: 3, color, life: 16 + Math.floor(Math.random() * 8), gravity: 0,
      });
    }
  }

  function addBrickDebris(cx, cy, theme) {
    const col = theme === 'underground' ? '#26789c' : '#c84c1c';
    [[-1.8, -4.6], [1.8, -4.6], [-1.2, -3.0], [1.2, -3.0]].forEach(([vx, vy]) => {
      state.particles.push({ x: cx, y: cy, vx, vy, size: 6, color: col, life: 45, gravity: 0.25 });
    });
  }

  function collectNug(x, y) {
    state.totalNugs++;
    state.score += 200;
    NESAudio.sfxNug();
    addDust(x, y, '#fff394', 5);
    if (state.totalNugs % 100 === 0) {
      state.players.forEach(p => { if (p.lives > 0) p.lives++; });
      NESAudio.sfx1Up();
      addPopup(x, y - 10, '1-UP!', '#5ef25e');
    }
  }

  // ---- Block Bumping from Below (Authentic Mario Behavior!) ----
  function bumpBlock(col, row, p) {
    const st = state.stage;
    const ch = tileAt(col, row);
    const key = `${col},${row}`;
    const content = st.blocks[key];

    // Bump enemies standing on top of this block!
    const bx = col * TILE + 8, by = row * TILE;
    for (const e of state.enemies) {
      if (e.state === 'dead' || e.type === 'plant') continue;
      if (Math.abs(e.x - bx) < 16 && Math.abs(e.y - by) < 12) {
        e.state = 'dead';
        e.vy = -3.8;
        e.vx = p.facing * 1.2;
        state.score += 200;
        addPopup(e.x, e.y - 12, '200');
      }
    }

    if (ch === '?' || ch === 'I' || (ch === 'B' && content)) {
      state.bumps.push({ col, row, timer: 10 });
      if (content === 'multi') {
        st._multi = st._multi || {};
        st._multi[key] = (st._multi[key] || 6) - 1;
        collectNug(bx, by - 10);
        addPopup(bx, by - 14, '+NUG', '#a8ff78');
        if (st._multi[key] <= 0) {
          st.grid[row][col] = 'U';
          delete st.blocks[key];
        }
        return;
      }

      st.grid[row][col] = 'U';
      delete st.blocks[key];

      if (!content || content === 'nug') {
        collectNug(bx, by - 10);
        addPopup(bx, by - 14, '200', '#a8ff78');
      } else if (content === 'powerup') {
        const kind = p.power === 0 ? 'brownie' : 'firebud';
        NESAudio.sfxPowerupAppear();
        state.items.push({ kind, x: bx, y: by - 2, targetY: by - 8, vx: kind === 'brownie' ? 1.15 : 0, vy: 0, emerging: true });
      } else if (content === 'star') {
        NESAudio.sfxPowerupAppear();
        state.items.push({ kind: 'star', x: bx, y: by - 2, targetY: by - 8, vx: 1.55, vy: -3.2, emerging: true });
      } else if (content === 'oneup') {
        NESAudio.sfxPowerupAppear();
        state.items.push({ kind: 'oneup', x: bx, y: by - 2, targetY: by - 8, vx: 1.15, vy: 0, emerging: true });
      } else if (content === 'vine') {
        // Sprout climbable Secret Hemp-Stalk up to the sky!
        NESAudio.sfxPowerupAppear();
        state.vines.push({ col, curRow: row - 1, targetRow: 2, tick: 0 });
        addPopup(bx, by - 14, 'HEMP STALK!', '#5ef25e');
      }
      return;
    }

    if (ch === 'B') {
      if (p.power >= 1) {
        // Super/Fire bro smashes empty brick!
        st.grid[row][col] = '.';
        state.score += 50;
        NESAudio.sfxBrickBreak();
        addBrickDebris(bx, by + 8, st.theme);
      } else {
        state.bumps.push({ col, row, timer: 9 });
        NESAudio.sfxBump();
      }
    } else {
      NESAudio.sfxBump();
    }
  }

  // ---- Damage & Bubble Respawn ----
  function hurtBro(p, pitDeath = false) {
    if (!p.alive || p.inBubble) return;
    if (!pitDeath && (p.invuln > 0 || p.starTimer > 0)) return;

    if (!pitDeath && p.power > 0) {
      p.power = p.power === 2 ? 1 : 0;
      p.invuln = 95;
      NESAudio.sfxHurt();
      addDust(p.x, p.y - 12, '#ffd24c', 8);
      return;
    }

    p.alive = false;
    p.power = 0;
    p.lives--;
    p.vy = -5.0;
    p.vx = 0;
    p.deadTimer = 78;
    NESAudio.sfxDie();

    // In 2P Co-Op, if partner is alive and this bro still has lives, bring them back in a Smoke Bubble!
    if (state.players.length === 2) {
      const other = state.players.find(o => o !== p && o.alive && !o.inBubble);
      if (other && p.lives > 0) {
        p.alive = true;
        p.inBubble = true;
        p.bubbleTimer = 95;
        p.x = other.x - 16;
        p.y = Math.max(32, other.y - 38);
        p.deadTimer = 0;
        NESAudio.playMusic(state.stage.music);
      }
    }
  }

  // ---- Warp Pipe Entry (Bonus Nug Vaults & 1-2 Ceiling Warp Zone!) ----
  function tryPipeWarp(p) {
    const st = state.stage;
    if (!st.pipes || !st.pipes.length) return false;
    for (const pipe of st.pipes) {
      const pipeCenterX = (pipe.col + 1) * TILE;
      const pipeTopY = pipe.topRow * TILE;
      if (Math.abs(p.x - pipeCenterX) < 12 && Math.abs(p.y - pipeTopY) < 6) {
        NESAudio.sfxPipe();
        if (pipe.action === 'enter_bonus') {
          state.mainStageBackup = {
            stage: state.stage,
            enemies: state.enemies,
            camX: state.camX,
          };
          state.stage = pipe.bonus;
          state.enemies = [];
          state.items = [];
          state.fireballs = [];
          state.camX = 0;
          state.players.forEach((pl, i) => {
            if (!pl.alive) return;
            pl.x = 40 + i * 18;
            pl.y = 32;
            pl.vx = 0; pl.vy = 0;
          });
          NESAudio.playMusic('underground');
          addPopup(60, 48, 'SECRET NUG VAULT!', '#a8ff78');
          return true;
        }
        if (pipe.action === 'exit_bonus' && state.mainStageBackup) {
          const bk = state.mainStageBackup;
          state.stage = bk.stage;
          state.enemies = bk.enemies;
          state.mainStageBackup = null;
          state.items = [];
          state.fireballs = [];
          const rx = (pipe.returnCol + 1) * TILE;
          const ry = pipe.returnRow * TILE;
          state.camX = Math.max(0, rx - 110);
          state.players.forEach((pl, i) => {
            if (!pl.alive) return;
            pl.x = rx + i * 16;
            pl.y = ry - 2;
            pl.vx = 0; pl.vy = -2.2;
          });
          NESAudio.playMusic(state.stage.music);
          return true;
        }
        if (pipe.action === 'warp_stage') {
          addPopup(p.x, p.y - 24, `WARP TO 1-${pipe.targetStage}!`, '#ffd24c');
          loadStage(pipe.targetStage, true, false);
          return true;
        }
      }
    }
    return false;
  }

  // ---- Main 60Hz Simulation ----
  function step() {
    const pads = pollPads();
    state.tick++;

    if (state.screen === 'intro') {
      state.introTimer--;
      if (state.introTimer <= 0) {
        state.screen = 'playing';
        NESAudio.playMusic(state.stage.music);
        renderOverlay();
      }
      keysJust.clear();
      return;
    }

    if (state.screen === 'stage_clear') {
      state.clearTimer--;
      if (state.clearTimer <= 0) {
        if (state.stageId < 4) loadStage(state.stageId + 1, true, false);
        else {
          state.screen = 'victory';
          NESAudio.sfxVictory();
          renderOverlay();
        }
      }
      keysJust.clear();
      return;
    }

    if (state.screen !== 'playing') {
      keysJust.clear();
      return;
    }

    const st = state.stage;

    // Timer countdown
    if (!state.flagSlide && !state.bridgeCollapse) {
      state.timerTick++;
      if (state.timerTick >= 36) {
        state.timerTick = 0;
        if (state.timer > 0) state.timer--;
        if (state.timer === 0) state.players.forEach(p => { if (p.alive) hurtBro(p, true); });
      }
    }

    // Update growing Secret Hemp-Stalk Vines
    for (let i = state.vines.length - 1; i >= 0; i--) {
      const v = state.vines[i];
      v.tick++;
      if (v.tick % 6 === 0) {
        if (v.curRow >= v.targetRow) {
          st.grid[v.curRow][v.col] = 'V';
          v.curRow--;
        } else {
          state.vines.splice(i, 1);
        }
      }
    }

    // Update bump animations
    for (let i = state.bumps.length - 1; i >= 0; i--) {
      state.bumps[i].timer--;
      if (state.bumps[i].timer <= 0) state.bumps.splice(i, 1);
    }

    // Update Moving Platforms (Stages 1-2 & 1-3)
    for (const mp of st.movingPlatforms) {
      mp.prevX = mp.x; mp.prevY = mp.y;
      mp.x = mp.baseX + Math.sin(state.tick * mp.speed + mp.phase) * mp.moveX;
      mp.y = mp.baseY + Math.sin(state.tick * mp.speed + mp.phase) * mp.moveY;
      mp.dx = mp.x - mp.prevX; mp.dy = mp.y - mp.prevY;
    }

    // Update Flagpole Slide Sequence (Stages 1-1, 1-2, 1-3)
    if (state.flagSlide) {
      const fs = state.flagSlide;
      fs.tick++;
      if (fs.flagY < 180) fs.flagY += 2.2;
      for (const p of state.players) {
        if (!p.alive) continue;
        if (fs.phase === 'slide') {
          p.x = st.flagpoleX - 6;
          if (p.y < 192) p.y += 2.1;
          else fs.phase = 'walk';
        } else if (fs.phase === 'walk') {
          p.facing = 1;
          p.y = 208;
          p.x += 1.4;
          p.anim++;
          if (p.x >= st.shackX + 36) {
            state.flagSlide = null;
            state.screen = 'stage_clear';
            state.clearTimer = 145;
            NESAudio.sfxStageClear();
            renderOverlay();
            break;
          }
        }
      }
      updateHud();
      keysJust.clear();
      return;
    }

    // Update Castle Bridge Collapse Sequence (Stage 1-4!)
    if (state.bridgeCollapse) {
      const bc = state.bridgeCollapse;
      bc.tick++;
      if (bc.tick % 4 === 0 && bc.curCol >= bc.startCol) {
        st.grid[bc.row][bc.curCol] = '.';
        addDust(bc.curCol * TILE + 8, bc.row * TILE, '#ff9f1c', 4);
        bc.curCol--;
      }
      if (st.boss && st.boss.alive) {
        st.boss.falling = true;
        st.boss.vy += 0.25;
        st.boss.y += st.boss.vy;
        if (st.boss.y > H + 36) {
          st.boss.alive = false;
          state.score += 5000;
          addPopup(st.boss.x, 150, 'BUZZKILL TOASTED! +5000', '#ffd24c');
        }
      }
      if (bc.curCol < bc.startCol && (!st.boss || !st.boss.alive)) {
        state.bridgeCollapse = null;
      }
    }

    // ---- Update Players ----
    for (const p of state.players) {
      const inp = readInput(p.slotIdx, pads);

      if (!p.alive) {
        if (p.deadTimer > 0) {
          p.deadTimer--;
          p.vy += 0.22;
          p.y += p.vy;
          if (p.deadTimer === 0) {
            const anyLive = state.players.some(o => o.lives > 0);
            if (!anyLive) {
              state.screen = 'gameover';
              renderOverlay();
              keysJust.clear();
              return;
            }
            if (state.players.length === 1) {
              loadStage(state.stageId, true, state.checkpointReached);
              keysJust.clear();
              return;
            }
          }
        }
        continue;
      }

      // Smoke-Bubble 2P Co-Op Respawn!
      if (p.inBubble) {
        const partner = state.players.find(o => o !== p && o.alive && !o.inBubble);
        if (partner) {
          p.x += (partner.x - 12 - p.x) * 0.08;
          p.y += (Math.max(36, partner.y - 34) - p.y) * 0.08;
          p.bubbleTimer--;
          const touched = Math.hypot(partner.x - p.x, partner.y - p.y) < 22;
          if ((p.bubbleTimer <= 0 && (inp.jumpJust || inp.fireJust)) || touched) {
            p.inBubble = false;
            p.invuln = 90;
            p.vy = -2.2;
            NESAudio.sfxBump();
            addDust(p.x, p.y - 12, '#e2e8f0', 10);
          }
        } else {
          p.inBubble = false;
        }
        continue;
      }

      if (p.invuln > 0) p.invuln--;
      if (p.fireCd > 0) p.fireCd--;
      if (p.starTimer > 0) {
        p.starTimer--;
        if (p.starTimer === 0) NESAudio.playMusic(st.music);
      }

      // Check Climbing Secret Hemp-Stalk Vine!
      const centerCol = Math.floor(p.x / TILE);
      const bodyRow = Math.floor((p.y - 10) / TILE);
      const onVine = tileAt(centerCol, bodyRow) === 'V' || tileAt(centerCol, Math.floor((p.y - 2) / TILE)) === 'V';
      if (onVine && (inp.up || inp.down)) {
        p.climbing = true;
        p.vx = 0; p.vy = 0;
      }
      if (p.climbing) {
        if (!onVine) { p.climbing = false; }
        else {
          p.x = centerCol * TILE + 8;
          if (inp.up) p.y -= 1.8;
          else if (inp.down) p.y += 1.8;
          if (inp.left || inp.right || inp.jumpJust) {
            p.climbing = false;
            if (inp.jumpJust) { p.vy = -5.2; NESAudio.sfxJump(p.power > 0); }
          }
          continue;
        }
      }

      // Check Enterable Warp Pipe (press Down while standing on pipe!)
      if (p.onGround && inp.down && !p.crouching) {
        if (tryPipeWarp(p)) break;
      }

      // Authentic SMB1 horizontal momentum + Blaze vs Haze difference!
      const isHaze = p.heroId === 2;
      const maxSpd = inp.run ? (isHaze ? 2.85 : 2.95) : 1.95;
      const accel = p.onGround ? (isHaze ? 0.13 : 0.17) : 0.11;
      const friction = isHaze ? 0.88 : 0.84;

      p.crouching = p.onGround && inp.down && p.power > 0 && Math.abs(p.vx) < 0.6;
      p.skidding = false;

      if (!p.crouching) {
        if (inp.right) {
          if (p.vx < -0.7 && p.onGround) { p.skidding = true; if (state.tick % 4 === 0) addDust(p.x, p.y, '#e2e8f0', 2); }
          p.vx = Math.min(maxSpd, p.vx + accel);
          p.facing = 1;
        } else if (inp.left) {
          if (p.vx > 0.7 && p.onGround) { p.skidding = true; if (state.tick % 4 === 0) addDust(p.x, p.y, '#e2e8f0', 2); }
          p.vx = Math.max(-maxSpd, p.vx - accel);
          p.facing = -1;
        } else if (p.onGround) {
          p.vx *= friction;
          if (Math.abs(p.vx) < 0.08) p.vx = 0;
        }
      } else {
        p.vx *= 0.78;
      }

      if (Math.abs(p.vx) > 0.25 && p.onGround) p.anim += Math.abs(p.vx) * 0.22;

      // Variable Jump Height + Coyote Time + Jump Buffer!
      if (p.onGround) { p.coyote = 5; p.stompCombo = 0; }
      else if (p.coyote > 0) p.coyote--;
      if (inp.jumpJust) p.jumpBuf = 6;
      else if (p.jumpBuf > 0) p.jumpBuf--;

      if (p.jumpBuf > 0 && p.coyote > 0) {
        const jumpPower = isHaze ? -6.35 : -5.95;
        p.vy = jumpPower - Math.min(0.65, Math.abs(p.vx) * 0.18);
        p.onGround = false;
        p.coyote = 0;
        p.jumpBuf = 0;
        p.jumpHold = 12;
        NESAudio.sfxJump(p.power > 0);
      }
      if (!inp.jump && p.vy < -2.4) {
        // Release jump early for crisp short Mario hop!
        p.vy *= 0.68;
      }

      // Fire Bud Fireballs!
      if (p.power === 2 && inp.fireJust && p.fireCd <= 0 && state.fireballs.length < 4) {
        p.fireCd = 14;
        NESAudio.sfxFireball();
        state.fireballs.push({
          x: p.x + p.facing * 8,
          y: p.y - 14,
          vx: p.facing * 4.2,
          vy: 1.0,
          life: 140,
        });
      }

      // Ride Moving Platform
      if (p.onGround && p.ridingMp) {
        p.x += p.ridingMp.dx || 0;
        p.y += p.ridingMp.dy || 0;
      }

      const hBox = p.power > 0 && !p.crouching ? 22 : 14;
      const halfW = 5.5;

      // Horizontal Move + Solid Tile Collisions
      p.x += p.vx;
      if (p.x < state.camX + 8) { p.x = state.camX + 8; if (p.vx < 0) p.vx = 0; }
      if (p.x > st.cols * TILE - 10) { p.x = st.cols * TILE - 10; }

      const topR = Math.floor((p.y - hBox) / TILE);
      const botR = Math.floor((p.y - 2) / TILE);
      if (p.vx > 0) {
        const rightC = Math.floor((p.x + halfW) / TILE);
        for (let r = topR; r <= botR; r++) {
          if (isSolid(tileAt(rightC, r))) {
            p.x = rightC * TILE - halfW - 0.01;
            p.vx = 0;
            break;
          }
        }
      } else if (p.vx < 0) {
        const leftC = Math.floor((p.x - halfW) / TILE);
        for (let r = topR; r <= botR; r++) {
          if (isSolid(tileAt(leftC, r))) {
            p.x = (leftC + 1) * TILE + halfW + 0.01;
            p.vx = 0;
            break;
          }
        }
      }

      // Vertical Move + Gravity + Block Bumping!
      const prevY = p.y;
      const grav = isHaze && p.vy > 0 && inp.jump ? GRAVITY * 0.86 : GRAVITY;
      p.vy = Math.min(MAX_FALL, p.vy + grav);
      p.y += p.vy;
      p.onGround = false;
      p.ridingMp = null;

      if (p.vy < 0) {
        // Head check (includes Invisible 1-UP blocks 'I'!)
        const headR = Math.floor((p.y - hBox) / TILE);
        const cL = Math.floor((p.x - halfW + 1) / TILE);
        const cR = Math.floor((p.x + halfW - 1) / TILE);
        for (let c = cL; c <= cR; c++) {
          const t = tileAt(c, headR);
          if (isSolid(t) || t === 'I') {
            p.y = (headR + 1) * TILE + hBox + 0.01;
            p.vy = 0.4;
            bumpBlock(c, headR, p);
            break;
          }
        }
      } else if (p.vy >= 0) {
        // Feet check (solid tiles + one-way treetops 'T')
        const footR = Math.floor(p.y / TILE);
        const cL = Math.floor((p.x - halfW + 1) / TILE);
        const cR = Math.floor((p.x + halfW - 1) / TILE);
        for (let c = cL; c <= cR; c++) {
          const t = tileAt(c, footR);
          if (isSolid(t) || (isOneWay(t) && prevY <= footR * TILE + 5)) {
            p.y = footR * TILE;
            p.vy = 0;
            p.onGround = true;
            break;
          }
        }
        // Moving platforms
        if (!p.onGround) {
          for (const mp of st.movingPlatforms) {
            if (p.x + halfW > mp.x && p.x - halfW < mp.x + mp.w && prevY <= mp.y + 5 && p.y >= mp.y) {
              p.y = mp.y;
              p.vy = 0;
              p.onGround = true;
              p.ridingMp = mp;
              break;
            }
          }
        }
      }

      // Lava or Pit Death
      const footTile = tileAt(Math.floor(p.x / TILE), Math.floor((p.y - 2) / TILE));
      if (footTile === 'L' || p.y > H + 20) {
        hurtBro(p, true);
        continue;
      }

      // Collect Floating Frosty Nugs!
      for (const n of st.nugs) {
        if (n.collected) continue;
        if (Math.abs(p.x - n.x) < 12 && Math.abs((p.y - hBox / 2) - n.y) < 14) {
          n.collected = true;
          collectNug(n.x, n.y);
        }
      }

      // Mid-stage Checkpoint
      if (st.checkpointX && !state.checkpointReached && p.x >= st.checkpointX) {
        state.checkpointReached = true;
        NESAudio.sfx1Up();
        addPopup(st.checkpointX, 160, 'CHECKPOINT!', '#ffd24c');
      }

      // Stage 1-1 / 1-2 / 1-3 Flagpole Goal!
      if (st.flagpoleX && !state.flagSlide && p.x >= st.flagpoleX - 8) {
        const heightBonus = Math.max(500, Math.min(5000, Math.round((210 - p.y) * 35 / 100) * 100));
        state.score += heightBonus;
        NESAudio.sfxFlagpole();
        addPopup(st.flagpoleX, p.y - 16, `+${heightBonus}!`, '#ffd24c');
        state.flagSlide = { phase: 'slide', flagY: 48, tick: 0 };
        break;
      }

      // Stage 1-4 Golden Lighter / Axe Switch!
      if (st.axe && !st.axe.hit && Math.hypot(p.x - st.axe.x, (p.y - 10) - st.axe.y) < 16) {
        st.axe.hit = true;
        NESAudio.sfxBossDrop();
        state.bridgeCollapse = {
          startCol: st.bridgeCols.start,
          curCol: st.bridgeCols.end,
          row: st.bridgeCols.row,
          tick: 0,
        };
      }

      // Stage 1-4 Rescue THE GOLDEN JOINT!
      if (st.goldenJoint && !st.goldenJoint.rescued && Math.abs(p.x - st.goldenJoint.x) < 18) {
        st.goldenJoint.rescued = true;
        state.score += 10000;
        state.screen = 'victory';
        NESAudio.sfxVictory();
        renderOverlay();
        keysJust.clear();
        return;
      }
    }

    // 2P Friendly Head-Bounce + Catch-up Smoke Bubble!
    if (state.players.length === 2) {
      const [p1, p2] = state.players;
      if (p1.alive && p2.alive && !p1.inBubble && !p2.inBubble) {
        [[p1, p2], [p2, p1]].forEach(([top, bot]) => {
          if (top.vy > 0 && Math.abs(top.x - bot.x) < 12 && top.y >= bot.y - 20 && top.y <= bot.y - 8) {
            top.vy = -6.2;
            NESAudio.sfxStomp();
          }
        });
        // Catch-up Smoke Bubble if one bro gets stuck at far left
        const lead = p1.x >= p2.x ? p1 : p2;
        const trail = lead === p1 ? p2 : p1;
        if (lead.x - trail.x > 360) {
          trail.inBubble = true;
          trail.bubbleTimer = 30;
        }
      }
    }

    // Smooth Mario Camera Tracking
    let leadX = 0;
    for (const p of state.players) if (p.alive && !p.inBubble && p.x > leadX) leadX = p.x;
    const maxCam = Math.max(0, st.cols * TILE - W);
    const targetCam = Math.max(0, Math.min(maxCam, leadX - W * 0.38));
    if (targetCam > state.camX) state.camX += (targetCam - state.camX) * 0.16;
    else if (st.isBonus) state.camX = 0;

    // ---- Update Power-Up Items (Brownie, Fire Bud, Star, 1-UP Leaf) ----
    for (let i = state.items.length - 1; i >= 0; i--) {
      const it = state.items[i];
      if (it.emerging) {
        it.y -= 0.7;
        if (it.y <= it.targetY) it.emerging = false;
        continue;
      }
      if (it.kind !== 'firebud') {
        it.x += it.vx;
        const c = Math.floor((it.x + Math.sign(it.vx) * 7) / TILE);
        const r = Math.floor((it.y - 6) / TILE);
        if (isSolid(tileAt(c, r))) it.vx = -it.vx;

        it.vy = Math.min(MAX_FALL, it.vy + GRAVITY);
        it.y += it.vy;
        const fr = Math.floor((it.y + 8) / TILE);
        if (isSolid(tileAt(Math.floor(it.x / TILE), fr))) {
          it.y = fr * TILE - 8;
          it.vy = it.kind === 'star' ? -4.4 : 0;
        }
      }
      if (it.y > H + 30) { state.items.splice(i, 1); continue; }

      for (const p of state.players) {
        if (!p.alive || p.inBubble) continue;
        if (Math.abs(p.x - it.x) < 14 && Math.abs((p.y - 10) - it.y) < 16) {
          if (it.kind === 'brownie') {
            p.power = Math.max(1, p.power);
            state.score += 1000;
            NESAudio.sfxPowerup();
            addPopup(it.x, it.y - 12, 'SUPER BRO!', '#ffd24c');
          } else if (it.kind === 'firebud') {
            p.power = 2;
            state.score += 1000;
            NESAudio.sfxPowerup();
            addPopup(it.x, it.y - 12, 'FIRE BUD!', '#ff6a00');
          } else if (it.kind === 'star') {
            p.starTimer = 600;
            state.score += 1000;
            NESAudio.sfxPowerup();
            NESAudio.playMusic('star');
            addPopup(it.x, it.y - 12, 'DAB STAR!', '#fff394');
          } else if (it.kind === 'oneup') {
            p.lives++;
            NESAudio.sfx1Up();
            addPopup(it.x, it.y - 12, '1-UP!', '#5ef25e');
          }
          state.items.splice(i, 1);
          break;
        }
      }
    }

    // ---- Update Bouncing Fire Bud Fireballs ----
    for (let i = state.fireballs.length - 1; i >= 0; i--) {
      const fb = state.fireballs[i];
      fb.life--;
      fb.x += fb.vx;
      fb.vy = Math.min(4.5, fb.vy + 0.28);
      fb.y += fb.vy;

      const fr = Math.floor((fb.y + 4) / TILE);
      if (isSolid(tileAt(Math.floor(fb.x / TILE), fr))) {
        fb.y = fr * TILE - 4;
        fb.vy = -3.6;
      }
      const wc = Math.floor((fb.x + Math.sign(fb.vx) * 4) / TILE);
      if (isSolid(tileAt(wc, Math.floor(fb.y / TILE))) || fb.life <= 0 || fb.y > H) {
        addDust(fb.x, fb.y, '#ff8800', 4);
        state.fireballs.splice(i, 1);
        continue;
      }

      // Hit Enemies
      let hit = false;
      for (const e of state.enemies) {
        if (e.state === 'dead' || e.state === 'flat') continue;
        if (Math.abs(fb.x - e.x) < 12 && Math.abs(fb.y - (e.y - 8)) < 14) {
          e.state = 'dead'; e.vy = -3.4; e.vx = Math.sign(fb.vx) * 1.4;
          state.score += 200;
          NESAudio.sfxKick();
          addPopup(e.x, e.y - 14, '200', '#ff9f1c');
          hit = true; break;
        }
      }
      // Hit Captain Buzzkill!
      if (!hit && st.boss && st.boss.alive && !st.boss.falling) {
        const b = st.boss;
        if (Math.abs(fb.x - b.x) < 18 && Math.abs(fb.y - (b.y - 14)) < 18) {
          b.hp--;
          b.hitFlash = 8;
          NESAudio.sfxKick();
          addDust(fb.x, fb.y, '#ffea00', 6);
          hit = true;
          if (b.hp <= 0) {
            b.falling = true;
            b.vy = -3.2;
            NESAudio.sfxBossDrop();
            state.score += 5000;
            addPopup(b.x, b.y - 26, 'BUZZKILL ROASTED! +5000', '#ffd24c');
          }
        }
      }
      if (hit) state.fireballs.splice(i, 1);
    }

    // ---- Update Enemies (Narcs, Riot Koopas/Shells, Trap-Plants, Ticket Bros) ----
    for (let i = state.enemies.length - 1; i >= 0; i--) {
      const e = state.enemies[i];
      if (!e.active && e.x < state.camX + W + 48) e.active = true;
      if (!e.active) continue;

      if (e.state === 'dead') {
        e.x += e.vx; e.vy += 0.25; e.y += e.vy;
        if (e.y > H + 30) state.enemies.splice(i, 1);
        continue;
      }
      if (e.state === 'flat') {
        e.timer--;
        if (e.timer <= 0) state.enemies.splice(i, 1);
        continue;
      }

      if (e.type === 'plant') {
        // Pop out of pipe unless a bro stands right next to the pipe!
        const nearPipe = state.players.some(p => p.alive && !p.inBubble && Math.abs(p.x - e.x) < 26);
        const cycle = (state.tick + Math.floor(e.phase * 25)) % 150;
        const wantOut = cycle > 55 && cycle < 125 && !nearPipe;
        const targetY = wantOut ? e.pipeTop - 2 : e.pipeTop + 24;
        e.y += Math.sign(targetY - e.y) * Math.min(0.65, Math.abs(targetY - e.y));
      } else if (e.type === 'ticket_bro') {
        e.timer++;
        e.x += Math.sin(e.timer * 0.04) * 0.5;
        e.vy = Math.min(MAX_FALL, e.vy + GRAVITY);
        e.y += e.vy;
        const fr = Math.floor(e.y / TILE);
        const ft = tileAt(Math.floor(e.x / TILE), fr);
        if (isSolid(ft) || isOneWay(ft)) { e.y = fr * TILE; e.vy = 0; if (e.timer % 95 === 0) e.vy = -4.2; }
        e.throwTimer--;
        if (e.throwTimer <= 0 && e.x > state.camX && e.x < state.camX + W) {
          e.throwTimer = 88;
          state.enemyShots.push({ kind: 'ticket', x: e.x - 4, y: e.y - 18, vx: -1.65, vy: -4.4, life: 140 });
        }
      } else {
        // Narc, Riot Koopa, or Spinning Riot Helmet Shell!
        if (e.state !== 'shell_still') {
          e.x += e.vx;
          const wallC = Math.floor((e.x + Math.sign(e.vx) * 7) / TILE);
          if (isSolid(tileAt(wallC, Math.floor((e.y - 6) / TILE)))) {
            e.vx = -e.vx;
            if (e.state === 'shell_spin') NESAudio.sfxBump();
          }
          e.facing = e.vx >= 0 ? 1 : -1;
        }
        e.vy = Math.min(MAX_FALL, e.vy + GRAVITY);
        e.y += e.vy;
        const fr = Math.floor(e.y / TILE);
        const ft = tileAt(Math.floor(e.x / TILE), fr);
        if (isSolid(ft) || (isOneWay(ft) && e.vy >= 0)) {
          e.y = fr * TILE; e.vy = 0;
        }
        if (e.y > H + 30) { state.enemies.splice(i, 1); continue; }

        // Spinning Riot Helmet Shell bowls down other enemies!
        if (e.state === 'shell_spin') {
          for (const other of state.enemies) {
            if (other === e || other.state === 'dead' || other.state === 'flat') continue;
            if (Math.abs(e.x - other.x) < 14 && Math.abs(e.y - other.y) < 16) {
              other.state = 'dead'; other.vy = -3.8; other.vx = Math.sign(e.vx) * 1.5;
              state.score += 400;
              NESAudio.sfxKick();
              addPopup(other.x, other.y - 14, '400!', '#ffd24c');
            }
          }
        }
      }

      // Player vs Enemy Collision
      for (const p of state.players) {
        if (!p.alive || p.inBubble) continue;
        const eh = e.type === 'koopa' && e.state === 'walk' ? 20 : 14;
        if (Math.abs(p.x - e.x) < 12 && p.y > e.y - eh && p.y - (p.power > 0 ? 22 : 14) < e.y) {
          if (p.starTimer > 0) {
            e.state = 'dead'; e.vy = -4.2; e.vx = p.facing * 2.0;
            state.score += 400; NESAudio.sfxKick();
            addPopup(e.x, e.y - 14, '400!', '#fff394');
            continue;
          }
          // Kick stationary Riot Helmet Shell!
          if (e.state === 'shell_still') {
            e.state = 'shell_spin';
            e.vx = p.x < e.x ? 4.4 : -4.4;
            e.x += Math.sign(e.vx) * 8;
            NESAudio.sfxKick();
            state.score += 400;
            addPopup(e.x, e.y - 14, 'KICK!', '#5ef25e');
            continue;
          }
          // Classic Stomp check!
          const stomping = p.vy > 0 && p.y - p.vy <= e.y - eh * 0.35 && e.type !== 'plant';
          if (stomping) {
            p.vy = -4.6;
            p.stompCombo++;
            const pts = [100, 200, 400, 800, 1000][Math.min(4, p.stompCombo - 1)];
            state.score += pts;
            NESAudio.sfxStomp();
            addPopup(e.x, e.y - 16, `${pts}`, '#ffffff');
            if (e.type === 'koopa' && e.state === 'walk') {
              e.state = 'shell_still'; e.vx = 0;
            } else if (e.state === 'shell_spin') {
              e.state = 'shell_still'; e.vx = 0;
            } else {
              e.state = 'flat'; e.timer = 26; e.vx = 0;
            }
          } else {
            hurtBro(p);
          }
        }
      }
    }

    // ---- Update Castle Firebars & Captain Buzzkill (Stage 1-4) ----
    for (const fb of st.firebars) {
      fb.angle += fb.speed;
      for (let k = 1; k <= fb.orbs; k++) {
        const ox = fb.x + Math.cos(fb.angle) * (k * 9);
        const oy = fb.y + Math.sin(fb.angle) * (k * 9);
        for (const p of state.players) {
          if (!p.alive || p.inBubble) continue;
          if (Math.hypot(p.x - ox, (p.y - 10) - oy) < 9) hurtBro(p);
        }
      }
    }

    if (st.boss && st.boss.alive) {
      const b = st.boss;
      if (b.hitFlash > 0) b.hitFlash--;
      if (b.falling) {
        b.vy += 0.26; b.y += b.vy;
        if (b.y > H + 40) b.alive = false;
      } else if (state.camX + W > b.x - 140) {
        b.x += b.vx;
        if (b.x < b.minX) { b.x = b.minX; b.vx = 0.72; }
        if (b.x > b.maxX) { b.x = b.maxX; b.vx = -0.72; }
        b.jumpTimer--;
        if (b.jumpTimer <= 0 && b.vy === 0) { b.vy = -4.6; b.jumpTimer = 105; }
        b.vy = Math.min(MAX_FALL, b.vy + 0.22);
        b.y += b.vy;
        if (b.y > 11 * TILE) { b.y = 11 * TILE; b.vy = 0; }
        b.fireTimer--;
        if (b.fireTimer <= 0) {
          b.fireTimer = 78;
          // Hurl "NO FUN" red-tape blast & arcing handcuffs!
          state.enemyShots.push({ kind: 'redtape', x: b.x - 16, y: b.y - 18, vx: -2.4, vy: 0, life: 160 });
          if (Math.random() < 0.55) {
            state.enemyShots.push({ kind: 'ticket', x: b.x - 12, y: b.y - 26, vx: -1.8, vy: -4.2, life: 140 });
          }
        }
        for (const p of state.players) {
          if (!p.alive || p.inBubble) continue;
          if (Math.abs(p.x - b.x) < 18 && p.y > b.y - 30 && p.y - 16 < b.y) hurtBro(p);
        }
      }
    }

    // Enemy Projectiles (Parking Tickets & Buzzkill Red-Tape Blasts)
    for (let i = state.enemyShots.length - 1; i >= 0; i--) {
      const s = state.enemyShots[i];
      s.life--;
      s.x += s.vx;
      if (s.kind === 'ticket') s.vy += 0.16;
      s.y += s.vy;
      if (s.life <= 0 || s.y > H + 16 || s.x < state.camX - 24) {
        state.enemyShots.splice(i, 1); continue;
      }
      for (const p of state.players) {
        if (!p.alive || p.inBubble) continue;
        if (Math.abs(p.x - s.x) < 9 && Math.abs((p.y - 10) - s.y) < 12) {
          hurtBro(p);
          state.enemyShots.splice(i, 1);
          break;
        }
      }
    }

    // Particles & Popups
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx; pt.vy += pt.gravity; pt.y += pt.vy; pt.life--;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pp = state.popups[i];
      pp.y -= 0.45; pp.life--;
      if (pp.life <= 0) state.popups.splice(i, 1);
    }

    updateHud();
    keysJust.clear();
  }

  // ---- Pixel-Perfect NES Renderer ----
  function render() {
    const st = state.stage || Levels.getStage(1);
    const bgCam = state.screen === 'title' ? state.tick * 0.55 : state.camX;
    Sprites.drawBackground(ctx, st.theme, bgCam, state.tick);

    const cam = Math.round(state.screen === 'title' ? 0 : state.camX);
    ctx.save();
    ctx.translate(-cam, 0);

    // 1. Tiles (only visible columns!)
    const cStart = Math.max(0, Math.floor(cam / TILE) - 1);
    const cEnd = Math.min(st.cols - 1, Math.ceil((cam + W) / TILE) + 1);
    const qFrame = Sprites.T_QBLOCK[Math.floor(state.tick / 12) % 3];
    const groundTile = st.theme === 'underground' ? Sprites.T_GROUND_UG : st.theme === 'castle' ? Sprites.T_GROUND_CA : Sprites.T_GROUND_OW;
    const brickTile = st.theme === 'underground' ? Sprites.T_BRICK_UG : Sprites.T_BRICK_OW;

    for (let r = 0; r < Levels.ROWS; r++) {
      for (let c = cStart; c <= cEnd; c++) {
        const ch = st.grid[r][c];
        if (ch === '.' || ch === 'I') continue;
        let by = r * TILE;
        const bump = state.bumps.find(b => b.col === c && b.row === r);
        if (bump) by -= Math.round(Math.sin((bump.timer / 10) * Math.PI) * 5);

        const bx = c * TILE;
        const above = r > 0 ? st.grid[r - 1][c] : '.';
        if (ch === 'G') {
          const gt = (st.theme === 'overworld' || st.theme === 'treetops') && above === 'G' ? Sprites.T_GROUND_OW_DEEP : groundTile;
          ctx.drawImage(gt, bx, by);
        }
        else if (ch === 'B') ctx.drawImage(brickTile, bx, by);
        else if (ch === '?') ctx.drawImage(qFrame, bx, by);
        else if (ch === 'U') ctx.drawImage(Sprites.T_USED, bx, by);
        else if (ch === 'H') ctx.drawImage(Sprites.T_HARD, bx, by);
        else if (ch === '[') ctx.drawImage(Sprites.T_PIPE_TL, bx, by);
        else if (ch === ']') ctx.drawImage(Sprites.T_PIPE_TR, bx, by);
        else if (ch === '{') ctx.drawImage(Sprites.T_PIPE_BL, bx, by);
        else if (ch === '}') ctx.drawImage(Sprites.T_PIPE_BR, bx, by);
        else if (ch === 'T') ctx.drawImage(Sprites.T_TREE_TOP, bx, by);
        else if (ch === 'V') ctx.drawImage(Sprites.T_VINE, bx, by);
        else if (ch === '=') ctx.drawImage(Sprites.T_BRIDGE, bx, by);
        else if (ch === 'L') Sprites.drawLava(ctx, bx, by, TILE, TILE, state.tick, above !== 'L');
      }
    }

    // Pipe Labels (SECRET / WARP 1-3 / WARP 1-4)
    if (st.warpZoneBannerX) {
      ctx.fillStyle = '#ffd24c';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'left';
      ctx.fillText('WELCOME TO WARP ZONE!', st.warpZoneBannerX, 46);
    }
    for (const pipe of (st.pipes || [])) {
      if (pipe.label) {
        ctx.fillStyle = '#a8ff78';
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(pipe.label, (pipe.col + 1) * TILE, pipe.topRow * TILE - 5);
      }
    }

    // 2. Moving Platforms
    for (const mp of st.movingPlatforms) {
      ctx.fillStyle = '#120c0a';
      ctx.fillRect(Math.round(mp.x) - 1, Math.round(mp.y) - 1, mp.w + 2, 10);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(Math.round(mp.x), Math.round(mp.y), mp.w, 8);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(Math.round(mp.x), Math.round(mp.y), mp.w, 2);
    }

    // 3. Checkpoint, Flagpole & Dispensary Shack
    if (st.checkpointX) Sprites.drawCheckpoint(ctx, st.checkpointX, st.id === 3 ? 192 : st.id === 4 ? 192 : 208, state.checkpointReached, state.tick);
    if (st.flagpoleX) {
      Sprites.drawFlagpole(ctx, st.flagpoleX, 208, state.flagSlide ? state.flagSlide.flagY : 48, state.tick);
      Sprites.drawDispensaryShack(ctx, st.shackX, 208);
    }

    // 4. Stage 1-4 Golden Lighter Switch & THE GOLDEN JOINT!
    if (st.axe && !st.axe.hit) {
      const bob = Math.sin(state.tick * 0.14) * 2;
      ctx.drawImage(Sprites.S_AXE, Math.round(st.axe.x - 8), Math.round(st.axe.y - 8 + bob));
    }
    if (st.goldenJoint) {
      const gjImg = Sprites.GOLDEN_JOINT[Math.floor(state.tick / 14) % 2];
      const bob = Math.sin(state.tick * 0.1) * 2.5;
      // Golden glow aura behind The Golden Joint!
      ctx.fillStyle = `rgba(255, 210, 76, ${0.22 + 0.12 * Math.sin(state.tick * 0.12)})`;
      ctx.beginPath();
      ctx.arc(st.goldenJoint.x + 12, st.goldenJoint.y + 12 + bob, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(gjImg, Math.round(st.goldenJoint.x), Math.round(st.goldenJoint.y + bob));
    }

    // 5. GORGEOUS SPARKLING FROSTY NUGS!
    const nugImg = Sprites.NUG_FRAMES[Math.floor(state.tick / 8) % 4];
    for (const n of st.nugs) {
      if (n.collected || n.x < cam - 20 || n.x > cam + W + 20) continue;
      const bob = Math.sin(state.tick * 0.08 + n.x * 0.04) * 1.6;
      ctx.drawImage(nugImg, Math.round(n.x - 8), Math.round(n.y - 8 + bob));
    }

    // 6. Power-Up Items
    for (const it of state.items) {
      let img = Sprites.S_BROWNIE;
      if (it.kind === 'firebud') img = Sprites.S_FIREBUD[Math.floor(state.tick / 10) % 2];
      else if (it.kind === 'star') img = Sprites.S_STAR[Math.floor(state.tick / 6) % 2];
      else if (it.kind === 'oneup') img = Sprites.S_ONEUP;
      ctx.drawImage(img, Math.round(it.x - 8), Math.round(it.y - 8));
    }

    // 7. Enemies
    for (const e of state.enemies) {
      if (!e.active || e.x < cam - 32 || e.x > cam + W + 32) continue;
      const f = Math.floor(state.tick / 9) % 2;
      if (e.type === 'narc') {
        const img = e.state === 'flat' ? Sprites.NARC_FLAT : Sprites.NARC[f];
        ctx.drawImage(img, Math.round(e.x - 8), Math.round(e.y - 16));
      } else if (e.type === 'koopa') {
        if (e.state === 'shell_still' || e.state === 'shell_spin') {
          const si = e.state === 'shell_spin' ? Sprites.SHELL[Math.floor(state.tick / 4) % 2] : Sprites.SHELL[0];
          ctx.drawImage(si, Math.round(e.x - 8), Math.round(e.y - 14));
        } else {
          const ki = Sprites.KOOPA[f][e.facing >= 0 ? 'R' : 'L'];
          ctx.drawImage(ki, Math.round(e.x - 8), Math.round(e.y - 24));
        }
      } else if (e.type === 'plant') {
        ctx.drawImage(Sprites.PLANT[f], Math.round(e.x - 8), Math.round(e.y - 22));
      } else if (e.type === 'ticket_bro') {
        ctx.drawImage(Sprites.TICKET_BRO[e.facing >= 0 ? 'R' : 'L'], Math.round(e.x - 8), Math.round(e.y - 24));
      }
    }

    // 8. Castle Firebars & Captain Buzzkill!
    for (const fb of st.firebars) {
      for (let k = 1; k <= fb.orbs; k++) {
        const ox = Math.round(fb.x + Math.cos(fb.angle) * (k * 9));
        const oy = Math.round(fb.y + Math.sin(fb.angle) * (k * 9));
        ctx.fillStyle = '#ff2438';
        ctx.beginPath(); ctx.arc(ox, oy, 4.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffea00';
        ctx.beginPath(); ctx.arc(ox, oy, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (st.boss && st.boss.alive) {
      const b = st.boss;
      const bi = Sprites.BUZZKILL[Math.floor(state.tick / 14) % 2].L;
      ctx.save();
      if (b.hitFlash > 0 && Math.floor(state.tick / 2) % 2 === 0) ctx.globalAlpha = 0.45;
      ctx.drawImage(bi, Math.round(b.x - 16), Math.round(b.y - 31));
      ctx.restore();
    }

    // 9. Players (Blaze & Haze!)
    if (state.screen !== 'title') {
      for (const p of state.players) {
        if (!p.alive && p.deadTimer <= 0) continue;
        const set = Sprites.BROS[p.heroId][p.power === 2 ? 'fire' : 'normal'][p.power > 0 ? 'big' : 'small'];
        let pose = 'idle';
        if (!p.onGround) pose = 'jump';
        else if (p.crouching && set.crouch) pose = 'crouch';
        else if (p.skidding) pose = 'skid';
        else if (Math.abs(p.vx) > 0.25) pose = Math.floor(p.anim) % 2 === 0 ? 'run1' : 'run2';

        const spr = set[pose][p.facing >= 0 ? 'R' : 'L'];
        ctx.save();
        if (p.invuln > 0 && Math.floor(state.tick / 4) % 2 === 0) ctx.globalAlpha = 0.55;
        if (p.starTimer > 0) {
          ctx.filter = `hue-rotate(${(state.tick * 28) % 360}deg) saturate(2)`;
        }
        ctx.drawImage(spr, Math.round(p.x - 8), Math.round(p.y - spr.height));
        ctx.restore();

        // Smoke Bubble aura in 2P Co-Op
        if (p.inBubble) {
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.9)';
          ctx.fillStyle = 'rgba(203, 213, 225, 0.28)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(Math.round(p.x), Math.round(p.y - 10), 15, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
    }

    // 10. Fireballs & Enemy Shots
    for (const fb of state.fireballs) {
      ctx.fillStyle = '#ff3b24';
      ctx.beginPath(); ctx.arc(Math.round(fb.x), Math.round(fb.y), 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff394';
      ctx.beginPath(); ctx.arc(Math.round(fb.x), Math.round(fb.y), 2.1, 0, Math.PI * 2); ctx.fill();
    }
    for (const s of state.enemyShots) {
      if (s.kind === 'ticket') {
        ctx.drawImage(Sprites.S_TICKET, Math.round(s.x - 5), Math.round(s.y - 5));
      } else {
        // Buzzkill's "NO FUN" red-tape energy blast!
        ctx.fillStyle = '#ff2438';
        ctx.fillRect(Math.round(s.x - 8), Math.round(s.y - 4), 16, 8);
        ctx.fillStyle = '#ffea00';
        ctx.fillRect(Math.round(s.x - 6), Math.round(s.y - 2), 12, 4);
      }
    }

    // 11. Particles & Score Popups
    for (const pt of state.particles) {
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x - pt.size / 2), Math.round(pt.y - pt.size / 2), pt.size, pt.size);
    }
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    for (const pp of state.popups) {
      ctx.fillStyle = '#000';
      ctx.fillText(pp.text, Math.round(pp.x) + 1, Math.round(pp.y) + 1);
      ctx.fillStyle = pp.color;
      ctx.fillText(pp.text, Math.round(pp.x), Math.round(pp.y));
    }

    ctx.restore();
  }

  // ---- Large Readable HUD ----
  function updateHud() {
    const pwrLabel = (p) => p.power === 2 ? 'FIRE BUD' : p.power === 1 ? 'SUPER' : 'CHILL';
    const p1 = state.players[0];
    if (p1) {
      elP1Lives.textContent = `${p1.name} x${Math.max(0, p1.lives)}`;
      elP1State.textContent = pwrLabel(p1);
      elP1State.className = `state-pill pwr-${p1.power}`;
    }
    const p2 = state.players[1];
    if (p2) {
      elP2Block.classList.remove('hidden');
      elP2Lives.textContent = `${p2.name} x${Math.max(0, p2.lives)}`;
      elP2State.textContent = pwrLabel(p2);
      elP2State.className = `state-pill pwr-${p2.power}`;
    } else {
      elP2Block.classList.add('hidden');
    }
    elP1Score.textContent = String(state.score).padStart(6, '0');
    elNugs.textContent = `x${String(state.totalNugs).padStart(2, '0')}`;
    elWorld.textContent = state.stage ? `WORLD ${state.stage.code}` : 'WORLD 1-1';
    elTime.textContent = String(state.timer).padStart(3, '0');
  }

  // ---- Overlays (Title, Stage Intro, Pause, Controls, Victory / Game Over) ----
  function renderOverlay() {
    if (state.controlsOpen) {
      elOverlay.className = 'overlay visible';
      elOverlay.innerHTML = `
        <div class="panel controls-panel">
          <h2>CONTROLS &amp; POWER-UPS</h2>
          <div class="ctrl-grid">
            <div class="ctrl-col">
              <h3>PLAYER 1 — BLAZE</h3>
              <p><strong>Move / Duck / Warp Pipe:</strong> A D S or Arrow Keys</p>
              <p><strong>Jump (Hold for High Jump):</strong> Space / X / K / Up</p>
              <p><strong>Sprint &amp; Fire Bud Shot:</strong> Shift / Z / J / F</p>
              <p><strong>Climb Hemp-Stalk:</strong> Up / Down on Vine</p>
            </div>
            <div class="ctrl-col">
              <h3>PS5 / XBOX GAMEPAD &amp; 2P CO-OP</h3>
              <p><strong>Move &amp; Pipes:</strong> Left Stick or D-Pad</p>
              <p><strong>Jump:</strong> Cross / A &nbsp;·&nbsp; <strong>Sprint / Fireball:</strong> Square / X / R1</p>
              <p><strong>2P Keyboard (Haze):</strong> Arrows + Numpad 1/2 (or IJKL + U/O)</p>
              <p><strong>Co-Op Perks:</strong> Bounce off your bro's hat &amp; Smoke-Bubble respawn!</p>
            </div>
          </div>
          <div class="pwr-legend">
            <span><strong>MAGIC BROWNIE:</strong> Grow Super &amp; smash bricks</span>
            <span><strong>FIRE BUD:</strong> Bouncing fireballs</span>
            <span><strong>DAB STAR:</strong> Rainbow invincibility</span>
            <span><strong>100 NUGS:</strong> Extra 1-UP Leaf!</span>
          </div>
          <button class="big-btn primary" id="ov-close">BACK TO GAME</button>
        </div>`;
      document.getElementById('ov-close').onclick = () => { state.controlsOpen = false; renderOverlay(); };
      return;
    }

    if (state.screen === 'playing') {
      elOverlay.className = 'overlay';
      elOverlay.innerHTML = '';
      return;
    }

    elOverlay.className = 'overlay visible';

    if (state.screen === 'title') {
      const stages = ['1-1 · SUNNY GREEN VALLEY', '1-2 · GROW-ROOM CAVES', '1-3 · CLOUD NINE TREETOPS', "1-4 · BUZZKILL'S FORTRESS"];
      const scores = loadScores().slice(0, 5);
      elOverlay.innerHTML = `
        <div class="title-card">
          <div class="title-left">
            <div class="nes-tag">8-BIT NES DELUXE PLATFORMER</div>
            <h1 class="nes-logo">SUPER BUD BROS.</h1>
            <div class="quest-line">RESCUE THE GOLDEN JOINT FROM CAPTAIN BUZZKILL!</div>
            ${state.stashCheat ? `<div class="cheat-banner">★ 420 SUPER STASH ACTIVE — 30 LIVES + FIRE BUD! ★</div>` : ''}
            <div class="menu-list">
              <button class="menu-btn ${state.menuIdx === 0 ? 'selected' : ''}" data-a="start">▶ START ADVENTURE</button>
              <button class="menu-btn ${state.menuIdx === 1 ? 'selected' : ''}" data-a="players">PLAYERS: <span>${state.playersCount === 1 ? '1P SOLO' : '2P CO-OP (BLAZE & HAZE)'}</span></button>
              <button class="menu-btn ${state.menuIdx === 2 ? 'selected' : ''}" data-a="hero">SOLO BRO: <span>${state.soloHero === 1 ? 'BLAZE (CLASSIC)' : 'HAZE (HIGH JUMP)'}</span></button>
              <button class="menu-btn ${state.menuIdx === 3 ? 'selected' : ''}" data-a="stage">STAGE SELECT: <span>${stages[state.startStage - 1]}</span></button>
              <button class="menu-btn ${state.menuIdx === 4 ? 'selected' : ''}" data-a="controls">CONTROLS &amp; POWER-UPS</button>
            </div>
            <div class="title-foot">© 2026 SUPER BUD BROS. · BY DAD · KEYBOARD &amp; PS5/XBOX GAMEPAD READY</div>
          </div>
          <div class="title-right">
            <h3>TOP STONER BROS</h3>
            <div class="hs-list">
              ${scores.map((s, i) => `
                <div class="hs-row">
                  <span class="hs-i">${i + 1}.</span>
                  <span class="hs-n">${s.initials}</span>
                  <span class="hs-s">${String(s.score).padStart(6, '0')}</span>
                </div>`).join('')}
            </div>
            <div class="secret-tip">TIP: TYPE A CERTAIN 3-DIGIT NUMBER ON THIS SCREEN...</div>
          </div>
        </div>`;

      elOverlay.querySelectorAll('.menu-btn').forEach(b => {
        b.onclick = () => {
          NESAudio.init();
          const a = b.dataset.a;
          if (a === 'start') startNewGame();
          else if (a === 'players') { state.playersCount = state.playersCount === 1 ? 2 : 1; state.menuIdx = 1; NESAudio.sfxBump(); renderOverlay(); }
          else if (a === 'hero') { state.soloHero = state.soloHero === 1 ? 2 : 1; state.menuIdx = 2; NESAudio.sfxBump(); renderOverlay(); }
          else if (a === 'stage') { state.startStage = (state.startStage % 4) + 1; state.menuIdx = 3; NESAudio.sfxBump(); renderOverlay(); }
          else if (a === 'controls') { state.controlsOpen = true; renderOverlay(); }
        };
      });
      return;
    }

    if (state.screen === 'intro') {
      elOverlay.innerHTML = `
        <div class="panel banner-panel">
          <div class="kicker">WORLD ${state.stage.code}</div>
          <h2>${state.stage.name}</h2>
          <p class="sub-line">${state.players.map(p => `${p.name} x${p.lives}`).join('  ·  ')}</p>
        </div>`;
      return;
    }

    if (state.screen === 'paused') {
      elOverlay.innerHTML = `
        <div class="panel small-panel">
          <h2>PAUSED</h2>
          <div class="btn-row">
            <button class="big-btn primary" id="ov-res">RESUME</button>
            <button class="big-btn" id="ov-rst">RESTART STAGE</button>
            <button class="big-btn" id="ov-ttl">TITLE SCREEN</button>
          </div>
        </div>`;
      document.getElementById('ov-res').onclick = () => { state.screen = 'playing'; renderOverlay(); };
      document.getElementById('ov-rst').onclick = () => loadStage(state.stageId, true, false);
      document.getElementById('ov-ttl').onclick = goToTitle;
      return;
    }

    if (state.screen === 'stage_clear') {
      elOverlay.innerHTML = `
        <div class="panel banner-panel">
          <div class="kicker">CHILL-OUT SHACK REACHED!</div>
          <h2>WORLD ${state.stage.code} CLEAR!</h2>
          <p class="sub-line">NEXT UP: WORLD 1-${state.stageId + 1}...</p>
        </div>`;
      return;
    }

    if (state.screen === 'gameover' || state.screen === 'victory') {
      const won = state.screen === 'victory';
      const heroNames = state.players.map(p => p.name).join(' & ');
      elOverlay.innerHTML = `
        <div class="panel end-panel">
          <div class="kicker">${won ? `THANK YOU ${heroNames}!` : 'OUT OF LIVES'}</div>
          <h2 class="${won ? 'win-h' : 'lose-h'}">${won ? 'THE GOLDEN JOINT IS SAVED!' : 'GAME OVER'}</h2>
          <p class="sub-line">${won ? 'CAPTAIN BUZZKILL IS TOASTED — TIME TO SPARK UP!' : 'CAPTAIN BUZZKILL STILL HAS THE STASH!'}</p>
          <div class="stats-row">
            <div class="stat-box"><span>SCORE</span><strong>${state.score.toLocaleString()}</strong></div>
            <div class="stat-box"><span>NUGS</span><strong>${state.totalNugs}</strong></div>
            <div class="stat-box"><span>WORLD</span><strong>${state.stage ? state.stage.code : '1-1'}</strong></div>
          </div>
          ${!state.scoreSaved ? `
            <div class="init-wrap">
              <p>ENTER YOUR 3-LETTER ARCADE INITIALS:</p>
              <div class="init-slots">
                ${state.initials.map((ch, i) => `<button class="init-c ${i === state.initialsPos ? 'active' : ''}" data-i="${i}">${ch}</button>`).join('')}
              </div>
              <div class="btn-row">
                <button class="big-btn" id="ov-up">▲ LETTER</button>
                <button class="big-btn" id="ov-dn">▼ LETTER</button>
                <button class="big-btn primary" id="ov-sv">SAVE HIGH SCORE</button>
              </div>
            </div>
          ` : `
            <p class="saved-ok">★ HIGH SCORE SAVED AS ${state.initials.join('')}! ★</p>
            <div class="btn-row">
              <button class="big-btn primary" id="ov-ag">PLAY AGAIN</button>
              <button class="big-btn" id="ov-tt">TITLE SCREEN</button>
            </div>
          `}
        </div>`;
      if (!state.scoreSaved) {
        elOverlay.querySelectorAll('.init-c').forEach(b => { b.onclick = () => { state.initialsPos = Number(b.dataset.i); renderOverlay(); }; });
        document.getElementById('ov-up').onclick = () => cycleInitial(1);
        document.getElementById('ov-dn').onclick = () => cycleInitial(-1);
        document.getElementById('ov-sv').onclick = confirmInitials;
      } else {
        document.getElementById('ov-ag').onclick = startNewGame;
        document.getElementById('ov-tt').onclick = goToTitle;
      }
    }
  }

  // ---- Bottom Bar Buttons ----
  elBtnMute.onclick = () => {
    NESAudio.init();
    const m = NESAudio.toggleMute();
    elBtnMute.textContent = m ? 'SOUND: OFF' : 'SOUND: ON';
    elBtnMute.classList.toggle('off', m);
  };
  elBtnCrt.onclick = () => {
    state.crtOn = !state.crtOn;
    elStageWrap.classList.toggle('crt-on', state.crtOn);
    elBtnCrt.textContent = state.crtOn ? 'CRT: ON' : 'CRT: OFF';
  };
  elBtnPause.onclick = () => {
    if (state.screen === 'playing') { state.screen = 'paused'; renderOverlay(); }
    else if (state.screen === 'paused') { state.screen = 'playing'; renderOverlay(); }
  };
  elBtnControls.onclick = () => { state.controlsOpen = !state.controlsOpen; renderOverlay(); };

  // ---- Demo / Playtest Hooks (?demo=stage1|stage2|stage3|stage4|boss|bonus) ----
  function checkDemoHook() {
    const params = new URLSearchParams(window.location.search);
    const demo = params.get('demo');
    if (!demo) return;
    state.playersCount = params.get('coop') === '2' ? 2 : 1;

    if (demo === 'stage1') {
      state.startStage = 1; startNewGame(); loadStage(1, false, false);
      const p1 = state.players[0];
      p1.invuln = 0; p1.power = 1; p1.x = 18 * TILE; p1.y = 208;
      if (state.players[1]) { state.players[1].invuln = 0; state.players[1].power = 1; state.players[1].x = 15 * TILE; state.players[1].y = 208; }
      state.camX = 10 * TILE;
      state.score = 4200; state.totalNugs = 18;
      // Pop a Magic Brownie out on screen so the screenshot shows the full NES magic!
      state.items.push({ kind: 'brownie', x: 20 * TILE + 8, y: 8 * TILE + 8, vx: 0.8, vy: 0, emerging: false });
      for (let k = 0; k < 14; k++) step();
    } else if (demo === 'stage2') {
      state.startStage = 2; startNewGame(); loadStage(2, false, false);
      const p1 = state.players[0];
      p1.invuln = 0; p1.power = 2; p1.x = 20 * TILE; p1.y = 208;
      if (state.players[1]) { state.players[1].invuln = 0; state.players[1].power = 1; state.players[1].x = 17 * TILE; state.players[1].y = 208; }
      state.camX = 11 * TILE; state.score = 9400; state.totalNugs = 42;
      for (let k = 0; k < 12; k++) step();
    } else if (demo === 'stage3') {
      state.startStage = 3; startNewGame(); loadStage(3, false, false);
      const p1 = state.players[0];
      p1.invuln = 0; p1.power = 2; p1.x = 44 * TILE; p1.y = 11 * TILE;
      state.camX = 36 * TILE; state.score = 16800; state.totalNugs = 71;
      // Grow the secret hemp-stalk vine into frame!
      for (let r = 6; r >= 2; r--) state.stage.grid[r][47] = 'V';
      for (let k = 0; k < 10; k++) step();
    } else if (demo === 'boss') {
      state.startStage = 4; state.playersCount = 2; startNewGame(); loadStage(4, false, false);
      const p1 = state.players[0], p2 = state.players[1];
      p1.invuln = 0; p1.power = 2; p1.x = 130 * TILE; p1.y = 11 * TILE;
      p2.invuln = 0; p2.power = 1; p2.x = 127 * TILE; p2.y = 11 * TILE;
      state.camX = 125 * TILE; state.score = 28600; state.totalNugs = 96;
      state.fireballs.push({ x: 133 * TILE, y: 10 * TILE, vx: 3.5, vy: -1.2, life: 90 });
      state.enemyShots.push({ kind: 'redtape', x: 136 * TILE, y: 9 * TILE + 6, vx: -2.0, vy: 0, life: 90 });
      for (let k = 0; k < 8; k++) step();
    } else if (demo === 'bonus') {
      state.startStage = 1; startNewGame(); loadStage(1, false, false);
      const p1 = state.players[0];
      p1.invuln = 0; p1.power = 1; p1.x = 57 * TILE; p1.y = 9 * TILE;
      tryPipeWarp(p1);
      state.players[0].x = 7 * TILE; state.players[0].y = 10 * TILE;
      state.score = 6420; state.totalNugs = 33;
      for (let k = 0; k < 10; k++) step();
    }
  }

  window.__BUD = {
    getState: () => ({
      screen: state.screen,
      stageId: state.stageId,
      stashCheat: state.stashCheat,
      score: state.score,
      totalNugs: state.totalNugs,
      players: state.players.map(p => ({ name: p.name, x: Math.round(p.x), y: Math.round(p.y), lives: p.lives, power: p.power })),
      bossAlive: !!(state.stage && state.stage.boss && state.stage.boss.alive),
    }),
    startNewGame,
    loadStage,
  };

  // ---- Fixed 60Hz Game Loop ----
  let last = performance.now(), acc = 0;
  const STEP_MS = 1000 / 60;
  function loop(now) {
    const dt = Math.min(100, now - last);
    last = now;
    acc += dt;
    while (acc >= STEP_MS) { step(); acc -= STEP_MS; }
    render();
    requestAnimationFrame(loop);
  }

  state.stage = Levels.getStage(1);
  renderOverlay();
  checkDemoHook();
  updateHud();
  requestAnimationFrame(loop);
})();
