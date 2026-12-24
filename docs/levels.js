// Super Bud Bros. — 4 Hand-Crafted NES Stages, Classic Secrets & Captain Buzzkill Boss
// Tile size: 16x16. Grid height: 15 rows (240px). Ground rows: 13 & 14 (floor y = 208).

window.Levels = (() => {
  const ROWS = 15;

  function makeGrid(cols) {
    return Array.from({ length: ROWS }, () => Array(cols).fill('.'));
  }

  function fillRect(g, c0, r0, w, h, ch) {
    for (let r = r0; r < r0 + h; r++) {
      if (r < 0 || r >= ROWS) continue;
      for (let c = c0; c < c0 + w; c++) {
        if (c < 0 || c >= g[0].length) continue;
        g[r][c] = ch;
      }
    }
  }

  function addPipe(g, col, topRow, bottomRow = 12) {
    if (topRow < 0 || topRow >= ROWS) return;
    g[topRow][col] = '[';
    g[topRow][col + 1] = ']';
    for (let r = topRow + 1; r <= bottomRow; r++) {
      g[r][col] = '{';
      g[r][col + 1] = '}';
    }
  }

  function addStairsUp(g, startCol, height, floorRow = 12) {
    for (let step = 0; step < height; step++) {
      fillRect(g, startCol + step, floorRow - step, 1, step + 1, 'H');
    }
  }

  function addStairsDown(g, startCol, height, floorRow = 12) {
    for (let step = 0; step < height; step++) {
      fillRect(g, startCol + step, floorRow - (height - 1 - step), 1, height - step, 'H');
    }
  }

  function addNugArc(nugs, c0, r0, count, arc = false) {
    for (let i = 0; i < count; i++) {
      const yOff = arc ? Math.round(Math.sin((i / Math.max(1, count - 1)) * Math.PI) * -22) : 0;
      nugs.push({ x: (c0 + i) * 16 + 8, y: r0 * 16 + 8 + yOff, collected: false });
    }
  }

  // Reusable Secret Underground Nug Bonus Room (triggered by pressing Down on marked warp pipes!)
  function buildBonusRoom(returnCol, returnRow, nextTheme) {
    const cols = 28;
    const g = makeGrid(cols);
    fillRect(g, 0, 13, cols, 2, 'G');
    fillRect(g, 0, 0, 1, 13, 'B');
    fillRect(g, 27, 0, 1, 13, 'B');
    fillRect(g, 4, 1, 17, 1, 'B');
    fillRect(g, 5, 10, 14, 3, 'B');
    addPipe(g, 23, 10, 12);

    const nugs = [];
    addNugArc(nugs, 6, 5, 11, false);
    addNugArc(nugs, 6, 7, 11, false);
    addNugArc(nugs, 7, 3, 9, false);

    return {
      isBonus: true,
      code: 'BONUS',
      name: 'SECRET NUG VAULT',
      theme: 'underground',
      cols,
      grid: g,
      blocks: { '12,6': 'powerup' },
      nugs,
      pipes: [
        { col: 23, topRow: 10, action: 'exit_bonus', returnCol, returnRow, returnTheme: nextTheme },
      ],
      enemies: [],
      firebars: [],
      movingPlatforms: [],
      spawnX: 40,
      spawnY: 36,
    };
  }

  // =========================================================================
  // STAGE 1-1: SUNNY GREEN VALLEY (Classic SMB 1-1 Flow + Secrets!)
  // =========================================================================
  function buildStage1() {
    const cols = 198;
    const g = makeGrid(cols);
    const blocks = {};
    const nugs = [];
    const enemies = [];
    const pipes = [];

    // Ground with classic jump pits
    fillRect(g, 0, 13, 69, 2, 'G');
    fillRect(g, 72, 13, 16, 2, 'G');
    fillRect(g, 91, 13, 62, 2, 'G');
    fillRect(g, 156, 13, 42, 2, 'G');

    // Iconic opening ? blocks & bricks (cols 15..25)
    g[9][15] = '?'; blocks['15,9'] = 'nug';
    g[9][19] = 'B';
    g[9][20] = '?'; blocks['20,9'] = 'powerup'; // Magic Brownie!
    g[9][21] = 'B';
    g[9][22] = '?'; blocks['22,9'] = 'nug';
    g[9][23] = 'B';
    g[5][21] = '?'; blocks['21,5'] = 'nug';
    addNugArc(nugs, 18, 7, 5, true);

    // Classic 4 ascending glossy green bong-warp pipes!
    addPipe(g, 28, 11);
    addPipe(g, 38, 10);
    addPipe(g, 46, 9);
    addPipe(g, 56, 9);
    // Pipe 4 at col 56 warps into Secret Underground Nug Vault!
    pipes.push({ col: 56, topRow: 9, action: 'enter_bonus', bonus: buildBonusRoom(148, 9, 'overworld'), label: 'SECRET' });

    // Hidden Invisible 1-UP Leaf block right before the first pit!
    g[8][64] = 'I'; blocks['64,8'] = 'oneup';
    addNugArc(nugs, 69, 9, 3, true);

    // Mid-valley brick bridge + Fire Bud + Dab Star
    g[9][77] = 'B';
    g[9][78] = '?'; blocks['78,9'] = 'powerup'; // Fire Bud if already Super!
    g[9][79] = 'B';
    fillRect(g, 80, 5, 8, 1, 'B');
    addNugArc(nugs, 81, 3, 6, false);

    fillRect(g, 93, 5, 4, 1, 'B');
    g[5][97] = '?'; blocks['97,5'] = 'nug';
    g[9][97] = 'B'; blocks['97,9'] = 'multi'; // multi-nug brick!

    // Star block at col 104!
    g[9][103] = 'B';
    g[9][104] = 'B'; blocks['104,9'] = 'star';

    // Mid-level ? triad
    g[9][110] = '?'; blocks['110,9'] = 'nug';
    g[9][113] = '?'; blocks['113,9'] = 'powerup';
    g[9][116] = '?'; blocks['116,9'] = 'nug';
    g[5][113] = '?'; blocks['113,5'] = 'nug';

    // Elevated brick run
    fillRect(g, 122, 9, 3, 1, 'B');
    fillRect(g, 126, 5, 6, 1, 'B');
    addNugArc(nugs, 126, 3, 6, false);

    // Classic pyramid staircases over pit
    addStairsUp(g, 134, 4);
    addStairsDown(g, 140, 4);
    addPipe(g, 148, 11); // Bonus exit pipe!

    addStairsUp(g, 150, 4);
    // Pit at 153..155
    addStairsDown(g, 156, 4);

    // Final iconic SMB1 8-step flagpole staircase!
    addStairsUp(g, 166, 8);
    fillRect(g, 174, 5, 1, 8, 'H');

    // Enemy roster (Narcs, Riot Koopas, Pipe Trap-Plants)
    enemies.push(
      { type: 'narc', x: 22 * 16, y: 12 * 16 },
      { type: 'plant', x: 38 * 16 + 16, y: 10 * 16, pipeTop: 10 * 16 },
      { type: 'narc', x: 43 * 16, y: 12 * 16 },
      { type: 'plant', x: 46 * 16 + 16, y: 9 * 16, pipeTop: 9 * 16 },
      { type: 'narc', x: 52 * 16, y: 12 * 16 },
      { type: 'narc', x: 54 * 16, y: 12 * 16 },
      { type: 'koopa', x: 76 * 16, y: 11 * 16 },
      { type: 'narc', x: 83 * 16, y: 4 * 16 },
      { type: 'narc', x: 86 * 16, y: 4 * 16 },
      { type: 'narc', x: 96 * 16, y: 12 * 16 },
      { type: 'koopa', x: 106 * 16, y: 11 * 16 },
      { type: 'narc', x: 114 * 16, y: 12 * 16 },
      { type: 'narc', x: 117 * 16, y: 12 * 16 },
      { type: 'koopa', x: 128 * 16, y: 11 * 16 },
      { type: 'narc', x: 145 * 16, y: 12 * 16 },
      { type: 'narc', x: 162 * 16, y: 12 * 16 },
      { type: 'koopa', x: 164 * 16, y: 11 * 16 },
    );

    return {
      id: 1,
      code: '1-1',
      name: 'WORLD 1-1: SUNNY GREEN VALLEY',
      theme: 'overworld',
      music: 'overworld',
      cols,
      grid: g,
      blocks,
      nugs,
      pipes,
      enemies,
      firebars: [],
      movingPlatforms: [],
      checkpointX: 98 * 16,
      flagpoleX: 181 * 16,
      shackX: 186 * 16,
      spawnX: 40,
      spawnY: 180,
    };
  }

  // =========================================================================
  // STAGE 1-2: UNDERGROUND GROW-ROOM CAVES (With Classic Ceiling Warp Zone!)
  // =========================================================================
  function buildStage2() {
    const cols = 192;
    const g = makeGrid(cols);
    const blocks = {};
    const nugs = [];
    const enemies = [];
    const pipes = [];

    // Classic SMB 1-2 brick ceiling along row 1 (cols 6..158) — runnable on top!
    fillRect(g, 6, 1, 152, 1, 'B');
    // Ground with subterranean chasms
    fillRect(g, 0, 13, 82, 2, 'G');
    fillRect(g, 85, 13, 36, 2, 'G');
    fillRect(g, 125, 13, 67, 2, 'G');

    // Opening ? row
    for (let c = 11; c <= 15; c++) {
      g[9][c] = '?';
      blocks[`${c},9`] = c === 11 ? 'powerup' : 'nug';
    }

    // Subterranean stepped brick pillars
    fillRect(g, 19, 12, 1, 1, 'H');
    fillRect(g, 21, 11, 1, 2, 'H');
    fillRect(g, 23, 10, 1, 3, 'H');
    fillRect(g, 25, 9, 1, 4, 'H');
    fillRect(g, 27, 9, 1, 4, 'H');
    fillRect(g, 29, 10, 1, 3, 'H');
    addNugArc(nugs, 21, 6, 7, true);

    // Classic brick tunnel chambers with hidden Fire Bud & nugs
    fillRect(g, 38, 6, 10, 1, 'B');
    fillRect(g, 41, 9, 5, 1, 'B');
    g[9][43] = '?'; blocks['43,9'] = 'powerup';
    addNugArc(nugs, 39, 4, 8, false);

    // Brick nook with Dab Star
    fillRect(g, 54, 6, 8, 4, 'B');
    fillRect(g, 56, 7, 4, 2, '.');
    g[9][58] = '?'; blocks['58,9'] = 'star';
    addNugArc(nugs, 56, 4, 4, false);

    // Three grow-room warp pipes!
    addPipe(g, 68, 10);
    addPipe(g, 76, 9);
    addPipe(g, 92, 10);
    // Pipe at col 92 drops into Bonus Nug Vault!
    pipes.push({ col: 92, topRow: 10, action: 'enter_bonus', bonus: buildBonusRoom(134, 9, 'underground'), label: 'SECRET' });

    // Overhead brick platforms + gap jump
    fillRect(g, 83, 9, 4, 1, 'B');
    addNugArc(nugs, 83, 7, 4, false);

    // Moving lift to reach the classic SMB 1-2 CEILING RUN!
    const movingPlatforms = [
      { x: 121 * 16, y: 120, baseX: 121 * 16, baseY: 112, w: 48, moveX: 0, moveY: 56, speed: 0.032, phase: 0 },
      { x: 141 * 16, y: 120, baseX: 141 * 16, baseY: 94, w: 48, moveX: 0, moveY: 54, speed: 0.034, phase: 1.5 },
    ];

    // Hidden 1-UP block above alcove
    g[5][106] = 'I'; blocks['106,5'] = 'oneup';
    fillRect(g, 104, 9, 6, 1, 'B');
    g[9][107] = '?'; blocks['107,9'] = 'powerup';

    // Main exit wall + Classic Ceiling Warp Zone beyond col 158!
    addPipe(g, 134, 11); // Bonus exit pipe
    fillRect(g, 152, 5, 2, 8, 'B'); // Lower barrier; jump over or take lift onto row-1 ceiling!
    // Main Exit Pipe at col 156 leads to Flagpole at col 176 (OR walk across row-1 ceiling right past col 158 into WARP ZONE!)
    addPipe(g, 155, 10);

    // Classic Warp Zone Chamber (cols 160..172 on upper ledge, row 5!)
    fillRect(g, 160, 6, 12, 1, 'B');
    addPipe(g, 162, 4, 5);
    addPipe(g, 168, 4, 5);
    pipes.push(
      { col: 162, topRow: 4, action: 'warp_stage', targetStage: 3, label: 'WARP 1-3' },
      { col: 168, topRow: 4, action: 'warp_stage', targetStage: 4, label: 'WARP 1-4' },
    );

    // Normal Ground Flagpole at col 178 + Dispensary Shack at col 183
    addStairsUp(g, 166, 5);

    enemies.push(
      { type: 'narc', x: 15 * 16, y: 12 * 16 },
      { type: 'narc', x: 17 * 16, y: 12 * 16 },
      { type: 'koopa', x: 34 * 16, y: 11 * 16 },
      { type: 'narc', x: 45 * 16, y: 12 * 16 },
      { type: 'koopa', x: 63 * 16, y: 11 * 16 },
      { type: 'plant', x: 68 * 16 + 16, y: 10 * 16, pipeTop: 10 * 16 },
      { type: 'plant', x: 76 * 16 + 16, y: 9 * 16, pipeTop: 9 * 16 },
      { type: 'narc', x: 98 * 16, y: 12 * 16 },
      { type: 'koopa', x: 110 * 16, y: 11 * 16 },
      { type: 'narc', x: 114 * 16, y: 12 * 16 },
      { type: 'koopa', x: 130 * 16, y: 11 * 16 },
      { type: 'narc', x: 147 * 16, y: 12 * 16 },
    );

    return {
      id: 2,
      code: '1-2',
      name: 'WORLD 1-2: GROW-ROOM CAVES',
      theme: 'underground',
      music: 'underground',
      cols,
      grid: g,
      blocks,
      nugs,
      pipes,
      enemies,
      firebars: [],
      movingPlatforms,
      warpZoneBannerX: 160 * 16,
      checkpointX: 90 * 16,
      flagpoleX: 178 * 16,
      shackX: 183 * 16,
      spawnX: 40,
      spawnY: 180,
    };
  }

  // =========================================================================
  // STAGE 1-3: CLOUD NINE TREETOPS (Athletic Platforms, Secret Hemp-Stalk & Ticket Bros!)
  // =========================================================================
  function buildStage3() {
    const cols = 186;
    const g = makeGrid(cols);
    const blocks = {};
    const nugs = [];
    const enemies = [];
    const pipes = [];

    // Starting cliff + giant treetop canopy islands (`T`)
    fillRect(g, 0, 13, 18, 2, 'G');
    fillRect(g, 20, 11, 8, 1, 'T');
    fillRect(g, 30, 8, 9, 1, 'T');
    fillRect(g, 41, 11, 12, 1, 'T');

    // SECRET HEMP-STALK BLOCK at col 47! Hits grow a climbable vine up to the Sky Nug Cloud!
    g[7][47] = '?'; blocks['47,7'] = 'vine';
    // Sky Bonus Bridge at row 2 (cols 49..72) packed with frosty nugs & a 1-UP Leaf!
    fillRect(g, 49, 3, 22, 1, 'T');
    addNugArc(nugs, 50, 1, 18, false);
    g[1][69] = '?'; blocks['69,1'] = 'oneup';

    // Lower treetop route
    fillRect(g, 56, 12, 8, 1, 'T');
    fillRect(g, 67, 9, 9, 1, 'T');
    g[5][71] = '?'; blocks['71,5'] = 'powerup'; // Magic Brownie / Fire Bud!
    addNugArc(nugs, 22, 9, 5, true);
    addNugArc(nugs, 32, 6, 5, true);
    addNugArc(nugs, 58, 10, 4, false);

    // Mid-stage Checkpoint Island (cols 86..100)
    fillRect(g, 86, 12, 15, 3, 'G');
    g[8][94] = '?'; blocks['94,8'] = 'powerup';

    // Ticket Bro twin treetop platforms!
    fillRect(g, 104, 10, 11, 1, 'T');
    fillRect(g, 106, 6, 7, 1, 'B');
    addNugArc(nugs, 107, 4, 5, false);

    fillRect(g, 119, 12, 10, 1, 'T');
    fillRect(g, 133, 9, 11, 1, 'T');
    g[5][138] = '?'; blocks['138,5'] = 'star';

    // Final landing island + Flagpole
    fillRect(g, 154, 13, 32, 2, 'G');
    addStairsUp(g, 158, 6);
    fillRect(g, 164, 7, 1, 6, 'H');

    const movingPlatforms = [
      { x: 78 * 16, y: 140, baseX: 79 * 16, baseY: 142, w: 48, moveX: 32, moveY: 0, speed: 0.035, phase: 0 },
      { x: 146 * 16, y: 150, baseX: 148 * 16, baseY: 150, w: 48, moveX: 30, moveY: 0, speed: 0.036, phase: 1.2 },
    ];

    enemies.push(
      { type: 'koopa', x: 24 * 16, y: 9 * 16 },
      { type: 'narc', x: 35 * 16, y: 7 * 16 },
      { type: 'koopa', x: 46 * 16, y: 9 * 16 },
      { type: 'narc', x: 60 * 16, y: 11 * 16 },
      { type: 'koopa', x: 71 * 16, y: 7 * 16 },
      { type: 'ticket_bro', x: 110 * 16, y: 8 * 16 },
      { type: 'koopa', x: 124 * 16, y: 10 * 16 },
      { type: 'ticket_bro', x: 138 * 16, y: 7 * 16 },
      { type: 'narc', x: 156 * 16, y: 12 * 16 },
    );

    return {
      id: 3,
      code: '1-3',
      name: 'WORLD 1-3: CLOUD NINE TREETOPS',
      theme: 'treetops',
      music: 'treetops',
      cols,
      grid: g,
      blocks,
      nugs,
      pipes,
      enemies,
      firebars: [],
      movingPlatforms,
      checkpointX: 90 * 16,
      flagpoleX: 170 * 16,
      shackX: 175 * 16,
      spawnX: 40,
      spawnY: 180,
    };
  }

  // =========================================================================
  // STAGE 1-4: BUZZKILL'S LAVA FORTRESS (Firebars, Captain Buzzkill & Golden Joint!)
  // =========================================================================
  function buildStage4() {
    const cols = 166;
    const g = makeGrid(cols);
    const blocks = {};
    const nugs = [];
    const enemies = [];
    const firebars = [];

    // Castle stone ceiling & floor with bubbling lava pits (`L`)
    fillRect(g, 0, 0, cols, 2, 'G');
    fillRect(g, 0, 13, cols, 2, 'L'); // Lava baseline everywhere below!

    // Stone walkways over lava
    fillRect(g, 0, 12, 22, 3, 'G');
    fillRect(g, 25, 11, 18, 4, 'G');
    fillRect(g, 46, 12, 24, 3, 'G');
    fillRect(g, 74, 12, 22, 3, 'G');
    fillRect(g, 99, 11, 27, 4, 'G');

    // Early power-up ? block so players can bring Fire Bud to Buzzkill!
    g[8][14] = '?'; blocks['14,8'] = 'powerup';
    g[8][16] = '?'; blocks['16,8'] = 'nug';
    addNugArc(nugs, 22, 8, 3, true);

    // Classic Bowser Castle spinning Fire-Chain pillars!
    g[10][33] = 'U';
    firebars.push({ x: 33 * 16 + 8, y: 10 * 16 + 8, orbs: 5, speed: 0.042, angle: 0 });

    g[8][54] = 'U';
    firebars.push({ x: 54 * 16 + 8, y: 8 * 16 + 8, orbs: 5, speed: -0.045, angle: 1.5 });

    // Overhead safe ledges + power-up
    fillRect(g, 58, 8, 8, 1, 'G');
    g[8][62] = '?'; blocks['62,8'] = 'powerup';
    addNugArc(nugs, 59, 6, 6, false);

    // Checkpoint stone bridge + Firebar
    g[9][86] = 'U';
    firebars.push({ x: 86 * 16 + 8, y: 9 * 16 + 8, orbs: 6, speed: 0.046, angle: 0.7 });

    // Pre-boss upper fire-bud block & nugs
    g[7][106] = '?'; blocks['106,7'] = 'powerup';
    g[7][110] = '?'; blocks['110,7'] = 'nug';
    addNugArc(nugs, 105, 5, 6, false);

    // CAPTAIN BUZZKILL'S LAVA BRIDGE ARENA (cols 126..143)
    fillRect(g, 126, 11, 17, 1, '='); // Collapsible castle bridge!
    // Overhead brick platform to help leap over Buzzkill!
    fillRect(g, 132, 7, 6, 1, 'G');
    // Post-bridge chamber housing THE GOLDEN JOINT! (cols 143..165)
    fillRect(g, 143, 11, 23, 4, 'G');
    fillRect(g, 163, 2, 3, 9, 'G');

    enemies.push(
      { type: 'koopa', x: 38 * 16, y: 9 * 16 },
      { type: 'narc', x: 50 * 16, y: 11 * 16 },
      { type: 'ticket_bro', x: 64 * 16, y: 6 * 16 },
      { type: 'narc', x: 81 * 16, y: 11 * 16 },
      { type: 'koopa', x: 104 * 16, y: 9 * 16 },
      { type: 'ticket_bro', x: 116 * 16, y: 9 * 16 },
    );

    return {
      id: 4,
      code: '1-4',
      name: "WORLD 1-4: BUZZKILL'S FORTRESS",
      theme: 'castle',
      music: 'castle',
      cols,
      grid: g,
      blocks,
      nugs,
      pipes: [],
      enemies,
      firebars,
      movingPlatforms: [],
      checkpointX: 78 * 16,
      axe: { col: 143, row: 10, x: 143 * 16 + 8, y: 10 * 16 + 8, hit: false },
      bridgeCols: { start: 126, end: 142, row: 11 },
      boss: {
        x: 138 * 16,
        y: 9 * 16,
        minX: 128 * 16,
        maxX: 141 * 16,
        vx: -0.75,
        vy: 0,
        hp: 6,
        alive: true,
        falling: false,
        fireTimer: 75,
        jumpTimer: 110,
        hitFlash: 0,
      },
      goldenJoint: { x: 147 * 16, y: 11 * 16 - 24, rescued: false },
      spawnX: 40,
      spawnY: 160,
    };
  }

  function getStage(id) {
    if (id === 2) return buildStage2();
    if (id === 3) return buildStage3();
    if (id === 4) return buildStage4();
    return buildStage1();
  }

  return { getStage, ROWS };
})();
