// Super Bud Bros. — Authentic Pixel-by-Pixel NES Deluxe Sprite Atlas & Tileset
// Pre-baked offscreen pixel canvases with crisp dark outlines & multi-shade lighting.
// Tile size: 16x16. Internal resolution: 426x240 (16:9 widescreen NES).

window.Sprites = (() => {
  // Bake an ASCII pixel matrix + color map into a crisp offscreen canvas
  function bake(rows, pal) {
    const h = rows.length;
    const w = rows[0].length;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    for (let y = 0; y < h; y++) {
      const row = rows[y];
      for (let x = 0; x < w; x++) {
        const ch = row[x];
        if (ch === '.' || ch === ' ') continue;
        const col = pal[ch];
        if (!col) continue;
        g.fillStyle = col;
        g.fillRect(x, y, 1, 1);
      }
    }
    return c;
  }

  function flipX(canvas) {
    const c = document.createElement('canvas');
    c.width = canvas.width;
    c.height = canvas.height;
    const g = c.getContext('2d');
    g.translate(c.width, 0);
    g.scale(-1, 1);
    g.drawImage(canvas, 0, 0);
    return c;
  }

  // =========================================================================
  // 1. GORGEOUS FROSTY NUGS (Collectible Coins — 4 Animated Sparkle Frames!)
  // =========================================================================
  const NUG_PAL = {
    'k': '#0a1c0e', // crisp botanical dark outline
    'd': '#144d24', // deep forest green shadow
    'g': '#258a3b', // rich bud green
    'l': '#57d654', // bright lime calyx
    'h': '#a8ff78', // frost-kissed highlight
    'o': '#ff6a00', // fiery orange pistil hair
    'p': '#ffab36', // bright amber hair tip
    'w': '#ffffff', // crystal trichome sparkle
    'y': '#fff394', // golden trichome glint
    'b': '#6e4720', // woody stem
  };

  const NUG_F0 = bake([
    '......kk........',
    '....kkhlkk......',
    '...khlggpok.....',
    '..khlgwglgdk....',
    '..kglpgglgdk....',
    '.kohlggglgdgk...',
    '.kglgwgllggdk...',
    '.kggllgolgddk...',
    '.kdgllgglgddk...',
    '..kdgwglgpdk....',
    '..kddgglgddk....',
    '...kddggddk.....',
    '....kkddkk......',
    '......kbbk......',
    '......kbbk......',
    '.......kk.......',
  ], NUG_PAL);

  const NUG_F1 = bake([
    '......kk..w.....',
    '....kkylkk......',
    '...klhggopk.....',
    '..kllggglgdk....',
    '..kglpggwgdko...',
    '.kghlggglgdgk...',
    '.kglgggllggdk...',
    '.kgglwgolgddk...',
    '.kdgllgglgddk...',
    '..kdggglgpdk....',
    '..kddgwlgddk....',
    '...kddggddk.....',
    '....kkddkk......',
    '......kbbk......',
    '......kbbk......',
    '.......kk.......',
  ], NUG_PAL);

  const NUG_F2 = bake([
    '.....w.kk.......',
    '....kkhlkk......',
    '...khlpgopk.....',
    '..khlggglgdk....',
    '..kglggglgpk....',
    '.kohlggwlgdgk...',
    '.kglgggllggdk...',
    '.kggllgolgddk...',
    '.kdglwgglgddk...',
    '..kdggglgpdk....',
    '..kddgglgydk....',
    '...kddggddk.....',
    '....kkddkk......',
    '......kbbk......',
    '......kbbk......',
    '.......kk.......',
  ], NUG_PAL);

  const NUG_F3 = bake([
    '......kk........',
    '....kkhlkk..y...',
    '...klwggpok.....',
    '..kllggglgdk....',
    '..kglpgglgdk....',
    '.kghlggglgpok...',
    '.kglggwllggdk...',
    '.kggllgolgddk...',
    '.kdgllgglgddk...',
    '..kdggwlgpdk....',
    '..kddgglgddk....',
    '...kddggddk.....',
    '....kkddkk......',
    '......kbbk......',
    '......kbbk......',
    '.......kk.......',
  ], NUG_PAL);

  const NUG_FRAMES = [NUG_F0, NUG_F1, NUG_F2, NUG_F3];

  // =========================================================================
  // 2. AUTHENTIC NES MARIO TILESET (16x16 Beveled Bricks, ? Blocks, Pipes)
  // =========================================================================
  const TILE_PAL = {
    'k': '#0c0d14',
    // Overworld ground terracotta + lush grass
    'G': '#2ec947', 'g': '#179430', 'L': '#7bf569', 'D': '#0f5c1e',
    'T': '#d96b27', 't': '#b54d16', 'H': '#f5a562', 's': '#782e0b',
    // Bricks
    'B': '#c84c1c', 'b': '#9e340e', 'P': '#f0945e', 'm': '#1c120d',
    // Underground teal-blue brick/ground
    'U': '#26789c', 'u': '#154e6b', 'V': '#68c3e8', 'v': '#0c2a3b',
    // Castle stone
    'C': '#788496', 'c': '#4e5869', 'W': '#b8c4d4', 'w': '#282f3b',
    // Gold ? Block
    'Y': '#f7b728', 'y': '#d47c0c', 'Q': '#ffe885', 'q': '#8c4400', 'F': '#ffffff',
    // Used block
    'X': '#8f6b47', 'x': '#5e4124', 'Z': '#c49f76',
    // Glossy green warp bong-pipe
    '1': '#0a2912', '2': '#146b28', '3': '#26a83c', '4': '#6ee85a', '5': '#d6ffbd',
    // Treetop canopy + trunk
    'E': '#25a844', 'e': '#126e28', 'A': '#72f065', 'K': '#5c3818', 'R': '#8c5a2b', 'r': '#3d220c',
  };

  // Classic SMB1 grass-topped cobblestone (top row) + deep terracotta dirt (underneath)
  const T_GROUND_OW = bake([
    'kLLLLLLLLLLLLLLk',
    'kGGGGGGGGGGGGGGk',
    'kGGLGGGGGGGLGGGk',
    'kgGggGGggGGggGgk',
    'kDDkkDDkkDDkkDDk',
    'kHHHHHtkHHHHHHtk',
    'kHTTTTTkHTTTTTTk',
    'kHTTTTTkHTTTTTtk',
    'kHTTTttkHTTTTttk',
    'kttttskktttttskk',
    'kkHHHHtkkHHHHHtk',
    'kHTTTTTkHTTTTTTk',
    'kHTTTTTkHTTTTTtk',
    'kHTTTttkHTTTTttk',
    'kttssssktttssssk',
    'kkkkkkkkkkkkkkkk',
  ], TILE_PAL);

  const T_GROUND_OW_DEEP = bake([
    'kHHHHHtkHHHHHHtk',
    'kHTTTTTkHTTTTTTk',
    'kHTTTTTkHTTTTTtk',
    'kHTTTttkHTTTTttk',
    'kttttskktttttskk',
    'kkHHHHtkkHHHHHtk',
    'kHTTTTTkHTTTTTTk',
    'kHTTTTTkHTTTTTtk',
    'kHTTTttkHTTTTttk',
    'kttttskktttttskk',
    'kHHHHHtkHHHHHHtk',
    'kHTTTTTkHTTTTTTk',
    'kHTTTTTkHTTTTTtk',
    'kHTTTttkHTTTTttk',
    'kttssssktttssssk',
    'kkkkkkkkkkkkkkkk',
  ], TILE_PAL);

  const T_GROUND_UG = bake([
    'kVVVVVVkVVVVVVVk',
    'kVUUUUUkVUUUUUuk',
    'kVUUUUUkVUUUUUuk',
    'kVUUUuukVUUUUuuk',
    'kkuuuvvkkkuuuvvk',
    'kVVVVkVVVVVVkVVk',
    'kVUUUkVUUUUUkVUk',
    'kVUUukVUUUUukVuk',
    'kuuuvkkuuuuvkkuv',
    'kVVVVVVVkVVVVVVk',
    'kVUUUUUukVUUUUuk',
    'kVUUUUuukVUUUuuk',
    'kkuuuvvvkkkuuuvk',
    'kVVVkVVVVVVkVVVk',
    'kVUukVUUUUukVUuk',
    'kkkkkkkkkkkkkkkk',
  ], TILE_PAL);

  const T_GROUND_CA = bake([
    'kWWWWWWkWWWWWWWk',
    'kWCCCCCkWCCCCCck',
    'kWCCCCCkWCCCCCck',
    'kWCCCCckWCCCCcck',
    'kccccwwkcccccwwk',
    'kWWWWkWWWWWWkWWk',
    'kWCCCkWCCCCCkWCk',
    'kWCCckWCCCCckWck',
    'kcccwkcccccwkcck',
    'kWWWWWWWkWWWWWWk',
    'kWCCCCCckWCCCCck',
    'kWCCCCcckWCCCcck',
    'kccccwwwkccccwwk',
    'kWWWkWWWWWWkWWWk',
    'kWCckWCCCCckWCck',
    'kkkkkkkkkkkkkkkk',
  ], TILE_PAL);

  // Classic SMB1 Brick Block (Overworld, Underground, Castle)
  const T_BRICK_OW = bake([
    'PPPPPPPPPPPPPPPP',
    'PBBBBBBmPBBBBBBm',
    'PBBBBBBmPBBBBBBm',
    'PbbbbbbmPbbbbbbm',
    'mmmmmmmmmmmmmmmm',
    'PPPmmPPPPPPPmmPP',
    'PBBmmPBBBBBBmmPB',
    'PBBmmPBBBBBBmmPB',
    'PbbmmPbbbbbbmmPb',
    'mmmmmmmmmmmmmmmm',
    'PBBBBBBmPBBBBBBm',
    'PBBBBBBmPBBBBBBm',
    'PbbbbbbmPbbbbbbm',
    'mmmmmmmmmmmmmmmm',
    'PPPmmPPPPPPPmmPP',
    'PbbmmPbbbbbbmmPb',
  ], TILE_PAL);

  const T_BRICK_UG = bake([
    'VVVVVVVVVVVVVVVV',
    'VUUUUUUvVUUUUUUv',
    'VUUUUUUvVUUUUUUv',
    'VuuuuuuvVuuuuuuv',
    'vvvvvvvvvvvvvvvv',
    'VVVvvVVVVVVVvvVV',
    'VUUvvVUUUUUUvvVU',
    'VUUvvVUUUUUUvvVU',
    'VuuvvVuuuuuuvvVu',
    'vvvvvvvvvvvvvvvv',
    'VUUUUUUvVUUUUUUv',
    'VUUUUUUvVUUUUUUv',
    'VuuuuuuvVuuuuuuv',
    'vvvvvvvvvvvvvvvv',
    'VVVvvVVVVVVVvvVV',
    'VuuvvVuuuuuuvvVu',
  ], TILE_PAL);

  // Classic SMB1 Hard Staircase Block (3D beveled pyramid block!)
  const T_HARD = bake([
    'kPPPPPPPPPPPPPPk',
    'kPPBBBBBBBBBBbkk',
    'kPPBBBBBBBBBBbkk',
    'kPPBBPPPPPPBBbkk',
    'kPPBBPBBBBbBBbkk',
    'kPPBBPBBBBbBBbkk',
    'kPPBBPBBBBbBBbkk',
    'kPPBBPBBBBbBBbkk',
    'kPPBBPBBBBbBBbkk',
    'kPPBBPBBBBbBBbkk',
    'kPPBBPBBBBbBBbkk',
    'kPPBBbbbbbbBBbkk',
    'kPPBBBBBBBBBBbkk',
    'kPPbbbbbbbbbbbkk',
    'kkbbbbbbbbbbbbkk',
    'kkkkkkkkkkkkkkkk',
  ], TILE_PAL);

  // Animated Shimmering ? Leaf Block (3 brightness frames)
  function makeQBlock(bg, hi, sh) {
    const p = { ...TILE_PAL, Y: bg, Q: hi, y: sh };
    return bake([
      'kQQQQQQQQQQQQQQk',
      'QYYYYYYYYYYYYYYq',
      'QYkYYYYYYYYYYkYq',
      'QYYYYkFFFFkYYYYq',
      'QYYYkFYYYYFkYYYq',
      'QYYYkFkYYkFkYYYq',
      'QYYYkkYYYYFkYYYq',
      'QYYYYYYYYkFkYYYq',
      'QYYYYYYkFFkYYYYq',
      'QYYYYYYkFkYYYYYq',
      'QYYYYYYkkYYYYYYq',
      'QYYYYYYkFkYYYYYq',
      'QYkYYYYkFkYYYkYq',
      'QYYYYYYkkYYYYYYq',
      'qyyyyyyyyyyyyyyq',
      'kqqqqqqqqqqqqqqk',
    ], p);
  }
  const T_QBLOCK = [
    makeQBlock('#f5b427', '#ffe885', '#c7730c'),
    makeQBlock('#ffd047', '#ffffff', '#d98816'),
    makeQBlock('#d98d16', '#f7ca57', '#9c5206'),
  ];

  // Used empty block
  const T_USED = bake([
    'kZZZZZZZZZZZZZZk',
    'ZXXXXXXXXXXXXXXk',
    'ZXkXXXXXXXXXXkXk',
    'ZXXXXXXXXXXXXXXk',
    'ZXXXXXXXXXXXXXXk',
    'ZXXXXXXXXXXXXXXk',
    'ZXXXXXXXXXXXXXXk',
    'ZXXXXXXXXXXXXXXk',
    'ZXXXXXXXXXXXXXXk',
    'ZXXXXXXXXXXXXXXk',
    'ZXXXXXXXXXXXXXXk',
    'ZXXXXXXXXXXXXXXk',
    'ZXkXXXXXXXXXXkXk',
    'Zxxxxxxxxxxxxxxk',
    'kxxxxxxxxxxxxxxk',
    'kkkkkkkkkkkkkkkk',
  ], TILE_PAL);

  // Glossy Curved NES Green Bong-Warp Pipe (Left & Right Halves!)
  const T_PIPE_TL = bake([
    '1111111111111111',
    '1345554333333333',
    '1345554333333333',
    '1345554333333333',
    '1345554333333333',
    '1345554333333333',
    '1345554333333333',
    '1345554333333333',
    '1345554333333333',
    '1345554333333333',
    '1345554333333333',
    '1345554333333333',
    '1222222222222222',
    '1111111111111111',
    '.122222222222222',
    '.134554333333333',
  ], TILE_PAL);

  const T_PIPE_TR = bake([
    '1111111111111111',
    '3333332222222221',
    '3333332222222221',
    '3333332222222221',
    '3333332222222221',
    '3333332222222221',
    '3333332222222221',
    '3333332222222221',
    '3333332222222221',
    '3333332222222221',
    '3333332222222221',
    '3333332222222221',
    '2222222222222221',
    '1111111111111111',
    '222222222222221.',
    '333333222222221.',
  ], TILE_PAL);

  const T_PIPE_BL = bake([
    '.134554333333333',
    '.134554333333333',
    '.134554333333333',
    '.134554333333333',
    '.134554333333333',
    '.134554333333333',
    '.134554333333333',
    '.134554333333333',
    '.134554333333333',
    '.134554333333333',
    '.134554333333333',
    '.134554333333333',
    '.134554333333333',
    '.134554333333333',
    '.134554333333333',
    '.134554333333333',
  ], TILE_PAL);

  const T_PIPE_BR = bake([
    '333333222222221.',
    '333333222222221.',
    '333333222222221.',
    '333333222222221.',
    '333333222222221.',
    '333333222222221.',
    '333333222222221.',
    '333333222222221.',
    '333333222222221.',
    '333333222222221.',
    '333333222222221.',
    '333333222222221.',
    '333333222222221.',
    '333333222222221.',
    '333333222222221.',
    '333333222222221.',
  ], TILE_PAL);

  // Stage 1-3 Giant Treetop Canopy Platform
  const T_TREE_TOP = bake([
    '..kkkkkkkkkkkk..',
    '.kAAAAAAAAAAAAk.',
    'kAAEEEEEEEEEEAAk',
    'kAEEEEEEEEEEEEAk',
    'kEEEEAEEEEAEEEEk',
    'kEEEEEEEEEEEEEEk',
    'kEEeeeeeeeeeeEEk',
    'keeeeeeeeeeeeeek',
    'kkkkkkkkkkkkkkkk',
    '..kRRKKKKKKrrk..',
    '..kRRKKKKKKrrk..',
    '..kRRKKKKKKrrk..',
    '..kRRKKKKKKrrk..',
    '..kRRKKKKKKrrk..',
    '..kRRKKKKKKrrk..',
    '..kRRKKKKKKrrk..',
  ], TILE_PAL);

  // Secret Hemp-Stalk Vine Tile
  const T_VINE = bake([
    '......k34k......',
    '..kk..k34k......',
    '.k43kk342k......',
    '.k3343k32k..kk..',
    '..kk33k32kk343k.',
    '....kkk343433k..',
    '......k34kkk....',
    '......k32k......',
    '..kk..k34k......',
    '.k43kk342k......',
    '.k3343k32k..kk..',
    '..kk33k32kk343k.',
    '....kkk343433k..',
    '......k34kkk....',
    '......k32k......',
    '......k34k......',
  ], TILE_PAL);

  // Castle Lava Bridge Plank
  const T_BRIDGE = bake([
    'kRRRRRRRRRRRRRRk',
    'kRKKKKKKRKKKKKRk',
    'kRKKKKKKRKKKKKRk',
    'krrrrrrrrrrrrrrk',
    'kkkkkkkkkkkkkkkk',
    '..krrk....krrk..',
    '..krrk....krrk..',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ], TILE_PAL);

  // =========================================================================
  // 3. BLAZE (P1) & HAZE (P2) — Small (16x16), Super (16x24), Fire (16x24)!
  // =========================================================================
  function makeBroPal(id, fireMode) {
    if (fireMode) {
      return {
        'k': '#111018',
        'h': id === 1 ? '#ffffff' : '#fff3b0', // fire hat
        'H': id === 1 ? '#ff4d24' : '#ff9f1c', // fire hat stripe
        's': '#ffcaa0', // warm skin
        'S': '#d98f5b', // skin shadow
        'e': '#121218', // eyes
        'w': '#ffffff', // eye shine / shirt trim
        'c': id === 1 ? '#ff5722' : '#ff9800', // blazing hoodie
        'C': id === 1 ? '#ffd740' : '#ffeb3b', // hoodie highlight
        'p': '#b71c1c', // pants
        'b': '#3b2416', // sneakers
      };
    }
    if (id === 1) {
      // BLAZE: Emerald Beanie w/ Gold Stripe, Classic Red Hoodie, Blue Jeans
      return {
        'k': '#0d1017',
        'h': '#1db954', 'H': '#ffd24c',
        's': '#ffcaa0', 'S': '#d98f5b',
        'e': '#111118', 'w': '#ffffff',
        'c': '#e52521', 'C': '#ff6b57',
        'p': '#1d4ed8', 'b': '#4a2c18',
      };
    }
    // HAZE: Royal Purple Bucket Hat w/ Lime Band, Gold/Teal Hoodie, Dark Jeans
    return {
      'k': '#0d1017',
      'h': '#8b3dff', 'H': '#5ef25e',
      's': '#ffcaa0', 'S': '#d98f5b',
      'e': '#111118', 'w': '#ffffff',
      'c': '#f5b82e', 'C': '#fff08a',
      'p': '#1e3a5f', 'b': '#3b2416',
    };
  }

  function buildBroSprites(id, fireMode) {
    const pal = makeBroPal(id, fireMode);
    // Small 16x16 frames
    const sIdle = bake([
      '.....kkkkkk.....',
      '....khhhhhhk....',
      '...kHHHHHHHHk...',
      '...kksssssskk...',
      '..kssswesswesk..',
      '..kssssssssssk..',
      '...kssSSSSssk...',
      '...kkcccccckk...',
      '..kccCccccCcck..',
      '..ksccccccccsk..',
      '..kskccccccksk..',
      '...kkppppppkk...',
      '...kpppkppppk...',
      '...kppk..kppk...',
      '..kbbbk..kbbbk..',
      '..kkkk....kkkk..',
    ], pal);

    const sRun1 = bake([
      '.....kkkkkk.....',
      '....khhhhhhk....',
      '...kHHHHHHHHk...',
      '...kksssssskk...',
      '..kssswesswesk..',
      '..kssssssssssk..',
      '...kssSSSSssk...',
      '...kkcccccckk...',
      '..kccCccccCcck..',
      '.ksscccccccck...',
      '..kkccccccccsk..',
      '...kppppppppk...',
      '..kpppk..kpppk..',
      '.kbbbk....kbbbk.',
      '.kkkk......kkkk.',
      '................',
    ], pal);

    const sRun2 = bake([
      '.....kkkkkk.....',
      '....khhhhhhk....',
      '...kHHHHHHHHk...',
      '...kksssssskk...',
      '..kssswesswesk..',
      '..kssssssssssk..',
      '...kssSSSSssk...',
      '...kkcccccckk...',
      '..kccCccccCcck..',
      '..kccccccccssk..',
      '...kcccccccck...',
      '...kkppppppkk...',
      '....kppppppk....',
      '...kbbbk.kbbk...',
      '...kkkk...kkk...',
      '................',
    ], pal);

    const sJump = bake([
      '.....kkkkkk.ksk.',
      '....khhhhhhkssk.',
      '...kHHHHHHHHcck.',
      '...kksssssscck..',
      '..kssswesswesk..',
      '..kssssssssssk..',
      '...kssSSSSssk...',
      '..kkcccccccck...',
      '.ksccCccccCck...',
      '.kskcccccccck...',
      '..kkppppppppk...',
      '..kpppk..kpppk..',
      '.kbbbk....kbbbk.',
      '.kkkk......kkkk.',
      '................',
      '................',
    ], pal);

    const sSkid = bake([
      '....kkkkkk......',
      '...khhhhhhk.....',
      '..kHHHHHHHHk....',
      '..kksssssskk....',
      '.ksswesswessk...',
      '.kssssssssssk...',
      '..kssSSSSssk....',
      '..kkcccccckk....',
      '.ksccCccccCck...',
      '..kcccccccck....',
      '...kpppppppk....',
      '...kppk.kpppk...',
      '..kbbk...kbbbk..',
      '..kkk.....kkkk..',
      '................',
      '................',
    ], pal);

    // Super / Fire 16x24 taller detailed sprites!
    const bIdle = bake([
      '.....kkkkkk.....',
      '....khhhhhhk....',
      '...khhhhhhhhk...',
      '..kHHHHHHHHHHk..',
      '...kksssssskk...',
      '..kssswesswesk..',
      '..kssswesswesk..',
      '..kssssssssssk..',
      '...kssSSSSssk...',
      '...kkcccccckk...',
      '..kccCccccCcck..',
      '..kccCccccCcck..',
      '..kccccccccssk..',
      '..ksccwwwwccsk..',
      '..kskccccccksk..',
      '...kkcccccckk...',
      '...kppppppppk...',
      '...kppppppppk...',
      '...kpppkppppk...',
      '...kpppkppppk...',
      '...kppk..kppk...',
      '..kbbbk..kbbbk..',
      '..kbbbk..kbbbk..',
      '..kkkk....kkkk..',
    ], pal);

    const bRun1 = bake([
      '.....kkkkkk.....',
      '....khhhhhhk....',
      '...khhhhhhhhk...',
      '..kHHHHHHHHHHk..',
      '...kksssssskk...',
      '..kssswesswesk..',
      '..kssswesswesk..',
      '..kssssssssssk..',
      '...kssSSSSssk...',
      '...kkcccccckk...',
      '..kccCccccCcck..',
      '.kssccCcccCcck..',
      '.ksscccccccck...',
      '..kkccwwwwccsk..',
      '...kccccccccsk..',
      '...kppppppppk...',
      '..kppppkkppppk..',
      '..kpppk..kpppk..',
      '.kpppk....kpppk.',
      '.kbbbk....kbbbk.',
      '.kbbbk....kbbbk.',
      '.kkkk......kkkk.',
      '................',
      '................',
    ], pal);

    const bRun2 = bake([
      '.....kkkkkk.....',
      '....khhhhhhk....',
      '...khhhhhhhhk...',
      '..kHHHHHHHHHHk..',
      '...kksssssskk...',
      '..kssswesswesk..',
      '..kssswesswesk..',
      '..kssssssssssk..',
      '...kssSSSSssk...',
      '...kkcccccckk...',
      '..kccCccccCcck..',
      '..kccccccccssk..',
      '..kcccwwwwcssk..',
      '...kcccccccck...',
      '...kkcccccckk...',
      '...kppppppppk...',
      '....kppppppk....',
      '....kppkkppk....',
      '...kppk..kppk...',
      '...kbbk..kbbk...',
      '...kbbbk.kbbbk..',
      '...kkkk...kkkk..',
      '................',
      '................',
    ], pal);

    const bJump = bake([
      '.....kkkkkk.ksk.',
      '....khhhhhhkssk.',
      '...khhhhhhhhcck.',
      '..kHHHHHHHHHHck.',
      '...kksssssscck..',
      '..kssswesswesk..',
      '..kssswesswesk..',
      '..kssssssssssk..',
      '...kssSSSSssk...',
      '..kkcccccccck...',
      '.ksccCccccCck...',
      '.kscccwwwwcck...',
      '.kskcccccccck...',
      '..kkppppppppk...',
      '..kppppkkppppk..',
      '..kpppk..kpppk..',
      '.kpppk....kpppk.',
      '.kbbbk....kbbbk.',
      '.kkkk......kkkk.',
      '................',
      '................',
      '................',
      '................',
      '................',
    ], pal);

    const bCrouch = bake([
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '.....kkkkkk.....',
      '....khhhhhhk....',
      '...khhhhhhhhk...',
      '..kHHHHHHHHHHk..',
      '...kksssssskk...',
      '..kssswesswesk..',
      '..kssssssssssk..',
      '..kkcccccccckk..',
      '.kccCccwwccCcck.',
      '.kscccccccccssk.',
      '..kkppppppppkk..',
      '..kpppk..kpppk..',
      '..kbbbk..kbbbk..',
      '..kkkk....kkkk..',
      '................',
      '................',
      '................',
    ], pal);

    const wrap = (img) => ({ R: img, L: flipX(img) });
    return {
      small: { idle: wrap(sIdle), run1: wrap(sRun1), run2: wrap(sRun2), jump: wrap(sJump), skid: wrap(sSkid) },
      big: { idle: wrap(bIdle), run1: wrap(bRun1), run2: wrap(bRun2), jump: wrap(bJump), skid: wrap(bIdle), crouch: wrap(bCrouch) },
    };
  }

  const BROS = {
    1: { normal: buildBroSprites(1, false), fire: buildBroSprites(1, true) },
    2: { normal: buildBroSprites(2, false), fire: buildBroSprites(2, true) },
  };

  // =========================================================================
  // 4. POWER-UPS (Magic Brownie, Fire Bud, Rainbow Dab Star, 1-UP Leaf)
  // =========================================================================
  const PWR_PAL = {
    'k': '#120c0a',
    'B': '#6b3a1e', 'b': '#42200e', 'H': '#9c5a32', 'C': '#2b1206',
    'G': '#26c949', 'L': '#8cff66', 'D': '#127026',
    'w': '#ffffff', 'e': '#121218',
    'O': '#ff6a00', 'R': '#ff2438', 'Y': '#ffe047', 'A': '#ff9e22',
  };

  // Magic Brownie (Mushroom equivalent — frosted fudge square with green leaf swirl & cute eyes!)
  const S_BROWNIE = bake([
    '....kkkkkkkk....',
    '..kkLLLLLLLLkk..',
    '.kLLGGGGGGGGLLk.',
    '.kGGDGGGGGGDGGk.',
    'kHHHHHHHHHHHHHHk',
    'kHBBBBBBBBBBBBbk',
    'kHBCCBBBBBCCBBbk',
    'kHBBBBBBBBBBBBbk',
    'kHBBkwkBBkwkBBbk',
    'kHBBkekBBkekBBbk',
    'kHBBBBBBBBBBBBbk',
    'kHBBBCCBBBBBBBbk',
    'kHBBBBBBBBCCBBbk',
    'kbbbbbbbbbbbbbbk',
    '.kbbbbbbbbbbbbk.',
    '..kkkkkkkkkkkk..',
  ], PWR_PAL);

  // Fire Bud (Fire Flower equivalent — glowing fiery-orange crystal bud!)
  const S_FIREBUD_0 = bake([
    '......kkkk......',
    '....kkYYYYkk....',
    '...kYYOOOOYYk...',
    '..kYOORRRROOYk..',
    '..kYORwYYwROYk..',
    '..kYORRRRRROYk..',
    '...kOORRRROOk...',
    '....kkOOOOkk....',
    '..kk..kGGk..kk..',
    '.kLLkkGGGGkkLLk.',
    '.kGGGLGGGGLLGGk.',
    '..kkGGkGGkGGkk..',
    '....kkkGGkkk....',
    '......kGGk......',
    '......kDDk......',
    '.......kk.......',
  ], PWR_PAL);

  const S_FIREBUD_1 = bake([
    '.....wkkkk......',
    '....kkRRRRkk....',
    '...kRRYYYYRRk...',
    '..kRYYOOOOYYRk..',
    '..kRYOwRRwOYRk..',
    '..kRYYOOOOYYRk..',
    '...kRRYYYYRRk...',
    '....kkRRRRkk....',
    '..kk..kGGk..kk..',
    '.kLLkkGGGGkkLLk.',
    '.kGGGLGGGGLLGGk.',
    '..kkGGkGGkGGkk..',
    '....kkkGGkkk....',
    '......kGGk......',
    '......kDDk......',
    '.......kk.......',
  ], PWR_PAL);

  // Dab Star (Golden Wax Star)
  const S_STAR_0 = bake([
    '.......kk.......',
    '......kYYk......',
    '.....kYYYYk.....',
    '.....kYYYYk.....',
    'kkkkkkYYYYkkkkkk',
    'kYYYYwYYYYwYYYYk',
    '.kYYYkYYYYkYYYk.',
    '..kYYkYYYYkYYk..',
    '...kYYYYYYYYk...',
    '...kYYYYYYYYk...',
    '..kYYYYOOYYYYk..',
    '..kYYYk..kYYYk..',
    '.kYYYk....kYYYk.',
    '.kYYk......kYYk.',
    '..kk........kk..',
    '................',
  ], PWR_PAL);

  const S_STAR_1 = bake([
    '.......kk.......',
    '......kwwk......',
    '.....kwwwwk.....',
    '.....kYYYYk.....',
    'kkkkkkYYYYkkkkkk',
    'kOOYYkYYYYkYYOOk',
    '.kOYYkYYYYkYYOk.',
    '..kYYkYYYYkYYk..',
    '...kYYYYYYYYk...',
    '...kYYYYYYYYk...',
    '..kYYYYwwYYYYk..',
    '..kYYYk..kYYYk..',
    '.kOYYk....kYYOk.',
    '.kOOk......kOOk.',
    '..kk........kk..',
    '................',
  ], PWR_PAL);

  // 1-UP Vibrant Green Cannabis Leaf!
  const S_ONEUP = bake([
    '.......kk.......',
    '......kLLk......',
    '......kLGk......',
    '..kk..kLGk..kk..',
    '..kLk.kLGk.kLk..',
    '...kGkkLGkkGk...',
    'kk..kGGLGGLk..kk',
    'kLLkkGGLGGLkkLLk',
    '.kGGGGGLGGGGGGk.',
    '..kkGGGLGGGGkk..',
    '...kDDGGLGDDk...',
    '..kDDkkGGkkDDk..',
    '..kkk..kGk.kkk..',
    '.......kDk......',
    '.......kDk......',
    '........k.......',
  ], PWR_PAL);

  // =========================================================================
  // 5. CAPTAIN BUZZKILL'S ENEMIES (Narcs, Riot Koopas, Trap-Plants, Ticket Bros)
  // =========================================================================
  const EN_PAL = {
    'k': '#0c0d14',
    's': '#f2b88a', 'S': '#c78556',
    'b': '#26344a', 'B': '#435b7d', 'h': '#85a8d6',
    'w': '#ffffff', 'r': '#e62e3d', 'y': '#ffd24c', 'g': '#28b84a', 'G': '#7ef266',
    'c': '#a86b32', 'd': '#1a1e29',
  };

  // Grumpy Narc (Goomba equivalent — little scowling fed with sunglasses & tie!)
  const NARC_0 = bake([
    '....kkkkkkkk....',
    '...kbbbbbbbbk...',
    '..kbbBBBBBBbbk..',
    '..kkkkkkkkkkkk..',
    '..kssssssssssk..',
    '.kskkkksSkkkkek.',
    '.kskkkwsskkkwsk.',
    '..kssssssssssk..',
    '...ksskkkkssk...',
    '..kkbbbbbbbbkk..',
    '.kbbBbbwwbbBbbk.',
    '.kbbBbbrrbbBbbk.',
    '..kbbbbbbbbbbk..',
    '..kdddk..kdddk..',
    '.kddddk...kddk..',
    '.kkkkk.....kkk..',
  ], EN_PAL);

  const NARC_1 = flipX(NARC_0);

  const NARC_FLAT = bake([
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '..kkkkkkkkkkkk..',
    '.kbbbbBBBBbbbbk.',
    'ksskkksssskkkssk',
    'kssssssssssssssk',
    'kbbbbbbbrrbbbbbk',
    '.kddddddddddddk.',
    '..kkkkkkkkkkkk..',
  ], EN_PAL);

  // Riot Koopa (16x24 — armored shield/helmet cop!)
  const KOOPA_0 = bake([
    '....kkkkkkkk....',
    '...kbbbbbbbbk...',
    '..kbbhhBBBBbbk..',
    '..kbbhhBBBBbbk..',
    '..kkkkkkkkkkkk..',
    '...ksssssskk....',
    '...ksskkkwsk....',
    '...ksssssssk....',
    '..kkbbbbbbbbk...',
    '.kbbhhBBBBbbbk..',
    '.kbbhhByyBbbbk..',
    '.kbbBBBBBBBBbk..',
    '.kbbBBBBBBBBbk..',
    '..kbbbbbbbbbbk..',
    '..kkbbbbbbbbkk..',
    '...kbbbbbbbbk...',
    '...kbbbk.kbbk...',
    '...kbbk...kbbk..',
    '..kdddk...kdddk.',
    '..kdddk...kdddk.',
    '..kkkk.....kkkk.',
    '................',
    '................',
    '................',
  ], EN_PAL);

  const KOOPA_1 = bake([
    '....kkkkkkkk....',
    '...kbbbbbbbbk...',
    '..kbbhhBBBBbbk..',
    '..kbbhhBBBBbbk..',
    '..kkkkkkkkkkkk..',
    '...ksssssskk....',
    '...ksskkkwsk....',
    '...ksssssssk....',
    '..kkbbbbbbbbk...',
    '.kbbhhBBBBbbbk..',
    '.kbbhhByyBbbbk..',
    '.kbbBBBBBBBBbk..',
    '.kbbBBBBBBBBbk..',
    '..kbbbbbbbbbbk..',
    '..kkbbbbbbbbkk..',
    '...kbbbbbbbbk...',
    '....kbbkkbbk....',
    '...kbbk..kbbk...',
    '...kddk..kddk...',
    '...kdddk.kdddk..',
    '...kkkk...kkkk..',
    '................',
    '................',
    '................',
  ], EN_PAL);

  // Kickable Riot Helmet Shell (16x16!)
  const SHELL_0 = bake([
    '................',
    '................',
    '....kkkkkkkk....',
    '..kkbbbbbbbbkk..',
    '.kbbhhhBBBBbbbk.',
    'kbbhhhBBBBBBbbbk',
    'kbbhhBByyBBbbbbk',
    'kbbBBBBBBBBbbbbk',
    'kbbbbBBBBbbbbbbk',
    'kwwwwwwwwwwwwwwk',
    'kbbbbbbbbbbbbbbk',
    'kddddddddddddddk',
    '.kddddddddddddk.',
    '..kkkkkkkkkkkk..',
    '................',
    '................',
  ], EN_PAL);

  const SHELL_1 = bake([
    '................',
    '................',
    '....kkkkkkkk....',
    '..kkbbbbbbbbkk..',
    '.kbbbbBBBBhhhbk.',
    'kbbbbBBBBBBhhhbk',
    'kbbbbBByyBBhhbbk',
    'kbbbbBBBBBBBBbbk',
    'kbbbbbbBBBBbbbbk',
    'kwwwwwwwwwwwwwwk',
    'kbbbbbbbbbbbbbbk',
    'kddddddddddddddk',
    '.kddddddddddddk.',
    '..kkkkkkkkkkkk..',
    '................',
    '................',
  ], EN_PAL);

  // Chomper Bong / Pipe Trap-Plant (16x24, 2-frame jaws!)
  const PLANT_0 = bake([
    '..kk........kk..',
    '.krrk......krrk.',
    'krrrwk....kwrrrk',
    'krwrrwk..kwrrwrk',
    'krrrrrwkkwrrrrrk',
    'krrwrrrrrrrrwrrk',
    'krrrrrrrrrrrrrrk',
    '.krrrrrrrrrrrrk.',
    '..kkrrrrrrrrkk..',
    '....kkggggkk....',
    '......kGGk......',
    '..kk..kggk..kk..',
    '.kGGkkggggkkGGk.',
    '.kgggGGggGGgggk.',
    '..kkggkggkggkk..',
    '....kkkggkkk....',
    '......kggk......',
    '......kggk......',
    '......kggk......',
    '......kggk......',
    '......kggk......',
    '......kggk......',
    '......kggk......',
    '......kggk......',
  ], EN_PAL);

  const PLANT_1 = bake([
    '....kk....kk....',
    '...krrk..krrk...',
    '..krrrwkkwrrrk..',
    '.krrwrrwwrrwrrk.',
    '.krrrrrrrrrrrrk.',
    '.krrwrrrrrrwrrk.',
    '.krrrrrrrrrrrrk.',
    '..krrrrrrrrrrk..',
    '...kkrrrrrrkk...',
    '....kkggggkk....',
    '......kGGk......',
    '..kk..kggk..kk..',
    '.kGGkkggggkkGGk.',
    '.kgggGGggGGgggk.',
    '..kkggkggkggkk..',
    '....kkkggkkk....',
    '......kggk......',
    '......kggk......',
    '......kggk......',
    '......kggk......',
    '......kggk......',
    '......kggk......',
    '......kggk......',
    '......kggk......',
  ], EN_PAL);

  // Ticket Bro (Hammer Bro equivalent in 1-3 & 1-4!)
  const TICKET_BRO_0 = bake([
    '....kkkkkkkk....',
    '...kyyyyyyyyk...',
    '..kbbbbbbbbbbk..',
    '..kbbhhBBhhbbk..',
    '..kkkkkkkkkkkk..',
    '...kssssssssk...',
    '...kskkwskkwk...',
    '...kssssssssk...',
    '..kkbbbbbbbbkk..',
    '.kbbBbbwwbbBbbk.',
    '.kbbBbbrybbBbbk.',
    '.kssbbbbbbbbssk.',
    '..kkbbbbbbbbkk..',
    '...kbbbbbbbbk...',
    '...kbbbk.kbbk...',
    '...kbbk...kbbk..',
    '..kdddk...kdddk.',
    '..kkkk.....kkkk.',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ], EN_PAL);

  // Spinning Parking Ticket Projectile (10x10)
  const S_TICKET = bake([
    '.kkkkkkkk.',
    'kyyyyyyyyk',
    'kykrrrrkyk',
    'kyyyyyyyyk',
    'kykbbbbkyk',
    'kyyyyyyyyk',
    'kykbbbbkyk',
    'kyyyyyyyyk',
    'kyyyyyyyyk',
    '.kkkkkkkk.',
  ], EN_PAL);

  // =========================================================================
  // 6. CAPTAIN BUZZKILL (32x32 Final Boss!) & THE GOLDEN JOINT (24x24!)
  // =========================================================================
  const BOSS_PAL = {
    'k': '#0a0b10',
    'h': '#1e3052', 'H': '#4568a6', 'l': '#9ac0ff',
    's': '#f2b88a', 'S': '#c47e50',
    'w': '#ffffff', 'r': '#ff2438', 'y': '#ffd24c', 'Y': '#fff394',
    'a': '#2c3647', 'A': '#5a6b85', 'd': '#141924',
  };

  const BUZZKILL_0 = bake([
    '..........kkkkkkkkkkkk..........',
    '........kkhhhhhhhhhhhhkk........',
    '.......khhllHHHHHHHhhhhhk.......',
    '......khhlllHHHHHHHHhhhhhk......',
    '.....khhhhhHHyyHHyyHHhhhhhk.....',
    '....khhhhhhhhhhhhhhhhhhhhhhk....',
    '...kkkkkkkkkkkkkkkkkkkkkkkkkk...',
    '....kssssssssssssssssssssssk....',
    '...ksskkkkkkkkksskkkkkkkkkssk...',
    '...ksskkllkkkkksskkllkkkkkssk...',
    '...ksskkkkkkkkksskkkkkkkkkssk...',
    '...kssssssssssssssssssssssssk...',
    '....ksssssskkkkkkkkkkssssssk....',
    '....kssssskwwkwwwwkwwksssssk....',
    '.....ksssskkkkkkkkkkkkssssk.....',
    '....kkkaaaaaaaaaaaaaaaaaakkk....',
    '...kaaaAAaaaaaaaaaaaaaaAAaaak...',
    '..kaaaAAaaayyyyYYyyyyyaaAAaaak..',
    '..kssaaAAaayYyyyyyyyYyaaAAaask..',
    '..kssaaaAAaaayyyyyyaaaAAaaaask..',
    '..kkkaaaaaAAAAAAAAAAAAaaaaakkk..',
    '....kaaaaaaaaaaaaaaaaaaaaaaaak..',
    '....kaaaaayyyyYYYYyyyyyaaaaak...',
    '....kaaaaaaaaaaaaaaaaaaaaaaaak..',
    '....kdddddddddkkkdddddddddddk...',
    '....kddddddddk...kddddddddddk...',
    '....kddddddddk...kddddddddddk...',
    '...kdddddddddk...kdddddddddddk..',
    '..kddddddddddk...kdddddddddddk..',
    '..kddddddddddk...kdddddddddddk..',
    '..kkkkkkkkkkk.....kkkkkkkkkkk...',
    '................................',
  ], BOSS_PAL);

  const BUZZKILL_1 = bake([
    '..........kkkkkkkkkkkk..........',
    '........kkhhhhhhhhhhhhkk........',
    '.......khhllHHHHHHHhhhhhk.......',
    '......khhlllHHHHHHHHhhhhhk......',
    '.....khhhhhHHyyHHyyHHhhhhhk.....',
    '....khhhhhhhhhhhhhhhhhhhhhhk....',
    '...kkkkkkkkkkkkkkkkkkkkkkkkkk...',
    '....kssssssssssssssssssssssk....',
    '...ksskkkkkkkkksskkkkkkkkkssk...',
    '...ksskkllkkkkksskkllkkkkkssk...',
    '...ksskkkkkkkkksskkkkkkkkkssk...',
    '...kssssssssssssssssssssssssk...',
    '....kssssskkkkkkkkkkkksssssk....',
    '....ksssskwwkrrrrrrkwwkssssk....',
    '....ksssskrrrrrrrrrrrrkssssk....',
    '....kkkaaaakkkkkkkkkkaaaakkk....',
    '...kaaaAAaaaaaaaaaaaaaaAAaaak...',
    '..kssaaAAaayyyyYYyyyyyaaAAaask..',
    '..kssaaAAaayYyyyyyyyYyaaAAaask..',
    '...kkaaaAAaaayyyyyyaaaAAaaakk...',
    '....kaaaaaAAAAAAAAAAAAaaaaaak...',
    '....kaaaaaaaaaaaaaaaaaaaaaaaak..',
    '....kaaaaayyyyYYYYyyyyyaaaaak...',
    '....kaaaaaaaaaaaaaaaaaaaaaaaak..',
    '.....kddddddddk.kddddddddddk....',
    '.....kddddddddk.kddddddddddk....',
    '....kddddddddk...kddddddddk.....',
    '....kddddddddk...kddddddddk.....',
    '....kddddddddk...kddddddddk.....',
    '...kdddddddddk...kdddddddddk....',
    '...kkkkkkkkkk.....kkkkkkkkkk....',
    '................................',
  ], BOSS_PAL);

  // THE GOLDEN JOINT — Glowing Solid-Gold Relic! (24x24)
  const GJ_PAL = {
    'k': '#1c1204',
    'g': '#d4900a', 'G': '#ffd24c', 'h': '#fff8b8', 'w': '#ffffff',
    'r': '#ff3b24', 'o': '#ff8800', 'p': '#7b2cbf', 'P': '#c77dff',
  };

  const GOLDEN_JOINT_0 = bake([
    '................w.......',
    '...............www..kk..',
    '................w..kork.',
    '..................korork',
    '.................kkrorrk',
    '................kGGkkok.',
    '...............kGhhGGk..',
    '..............kGhhGGGk..',
    '.............kGhhGGGgk..',
    '............kGhhGGGgk...',
    '...........kGhhGGGgk....',
    '..........kGhhGGGgk..w..',
    '....w....kGhhGGGgk..www.',
    '...www..kGhhGGGgk....w..',
    '....w..kGhhGGGgk........',
    '......kGhhGGGgk.........',
    '.....kGhhGGGgk..........',
    '....kGhhGGGgk...........',
    '...kGggGGGgk............',
    '..kGggggggk.............',
    '..kggggggk..............',
    '..kkkkkkk...............',
    '....kkkkkkkkkkkkkkkk....',
    '...kPPppppppppppppPPk...',
  ], GJ_PAL);

  const GOLDEN_JOINT_1 = bake([
    '.......w................',
    '......www...........kk..',
    '.......w...........krrk.',
    '..................krorrk',
    '.................kkorork',
    '................kGGkkok.',
    '...............kGwwGGk..',
    '..............kGhhGGGk..',
    '.............kGhhGGGgk..',
    '............kGhhGGGgk...',
    '...........kGhhGGGgk....',
    '..........kGhhGGGgk.....',
    '.........kGhhGGGgk......',
    '........kGhhGGGgk....w..',
    '.......kGhhGGGgk....www.',
    '......kGhhGGGgk......w..',
    '.....kGhhGGGgk..........',
    '....kGhhGGGgk...........',
    '...kGggGGGgk............',
    '..kGggggggk.............',
    '..kggggggk..............',
    '..kkkkkkk...............',
    '....kkkkkkkkkkkkkkkk....',
    '...kPPppppppppppppPPk...',
  ], GJ_PAL);

  // Golden Lighter / Axe Bridge Switch (16x16)
  const S_AXE = bake([
    '......kk........',
    '.....kork.......',
    '....korork......',
    '....krorrk......',
    '.....kork.......',
    '....kkkkkk......',
    '...kGhhhhGk.....',
    '...kGGGGGGk.....',
    '...kGGhhGGk.....',
    '...kGGGGGGk.....',
    '...kGGggGGk.....',
    '...kGGggGGk.....',
    '...kggggggk.....',
    '....kkkkkk......',
    '................',
    '................',
  ], GJ_PAL);

  // =========================================================================
  // 7. SCENERY & BACKGROUNDS (Authentic NES Smiling Hills, Clouds, Dispensary!)
  // =========================================================================
  function drawBackground(ctx, theme, camX, tick) {
    const W = 426, H = 240;

    if (theme === 'overworld' || theme === 'treetops') {
      // Classic vibrant NES Super Mario Sky Blue!
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      if (theme === 'overworld') {
        sky.addColorStop(0, '#5c94fc');
        sky.addColorStop(0.75, '#7cb0ff');
        sky.addColorStop(1, '#a3ceff');
      } else {
        sky.addColorStop(0, '#3a7bf5');
        sky.addColorStop(0.65, '#6ea8ff');
        sky.addColorStop(1, '#c8e4ff');
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Fluffy NES Shaded Clouds with cute retro eyes (0.2x parallax)
      const cOff = -(camX * 0.2) % 220;
      for (let rx = cOff - 220; rx < W + 220; rx += 220) {
        drawNesCloud(ctx, Math.round(rx + 28), 34, 1);
        drawNesCloud(ctx, Math.round(rx + 130), 56, 0.8);
      }

      if (theme === 'overworld') {
        // Classic SMB1 Smiling Green Hills with dark-outlined polka-spots (0.4x parallax)
        const hOff = -(camX * 0.4) % 260;
        for (let rx = hOff - 260; rx < W + 260; rx += 260) {
          drawNesHill(ctx, Math.round(rx + 20), 208, 96, 62);
          drawNesHill(ctx, Math.round(rx + 150), 208, 68, 42);
        }
        // Lush emerald bushes along ground edge (0.75x parallax)
        const bOff = -(camX * 0.75) % 210;
        for (let rx = bOff - 210; rx < W + 210; rx += 210) {
          drawNesBush(ctx, Math.round(rx + 60), 208);
        }
      } else {
        // Cloud Nine Treetops: misty mountain range far below
        const mOff = -(camX * 0.25) % 280;
        for (let rx = mOff - 280; rx < W + 280; rx += 280) {
          drawNesHill(ctx, Math.round(rx + 10), 244, 130, 74, '#3c8c64', '#246646');
          drawNesHill(ctx, Math.round(rx + 140), 244, 110, 58, '#4ca374', '#2c7550');
        }
      }
    } else if (theme === 'underground') {
      // Stage 1-2 Underground Grow-Room Caves (Classic SMB1 deep black + glowing UV grow lamps!)
      ctx.fillStyle = '#070b14';
      ctx.fillRect(0, 0, W, H);
      const uOff = -(camX * 0.3) % 160;
      for (let rx = uOff - 160; rx < W + 160; rx += 160) {
        // Soft purple/cyan grow-lamp cone in background
        ctx.fillStyle = 'rgba(139, 92, 246, 0.10)';
        ctx.beginPath();
        ctx.moveTo(rx + 66, 20);
        ctx.lineTo(rx + 94, 20);
        ctx.lineTo(rx + 136, 220);
        ctx.lineTo(rx + 24, 220);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#334155';
        ctx.fillRect(Math.round(rx + 64), 16, 32, 6);
        ctx.fillStyle = '#c084fc';
        ctx.fillRect(Math.round(rx + 68), 22, 24, 3);
      }
    } else {
      // Stage 1-4 Buzzkill's Lava Fortress (Deep obsidian stone + glowing arched magma windows!)
      ctx.fillStyle = '#0d0c14';
      ctx.fillRect(0, 0, W, H);
      const cOff = -(camX * 0.28) % 140;
      const glow = 0.65 + 0.35 * Math.sin(tick * 0.1);
      for (let rx = cOff - 140; rx < W + 140; rx += 140) {
        // Arched castle wall pillar & glowing lava window
        ctx.fillStyle = '#1b1f2e';
        ctx.fillRect(Math.round(rx + 20), 0, 26, H);
        ctx.fillStyle = '#141724';
        ctx.fillRect(Math.round(rx + 64), 48, 44, 88);
        ctx.fillStyle = `rgba(255, 80, 20, ${0.26 * glow})`;
        ctx.fillRect(Math.round(rx + 70), 56, 32, 74);
        // Iron window bars
        ctx.fillStyle = '#0a0c12';
        ctx.fillRect(Math.round(rx + 84), 52, 4, 80);
        ctx.fillRect(Math.round(rx + 68), 90, 36, 4);
      }
    }
  }

  function drawNesCloud(ctx, x, y, sc = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);
    // Dark outline cloud puffs
    ctx.fillStyle = '#143875';
    ctx.fillRect(6, 0, 20, 20);
    ctx.fillRect(0, 6, 34, 14);
    ctx.fillRect(14, 3, 28, 17);
    // White body
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(8, 2, 16, 15);
    ctx.fillRect(2, 8, 30, 10);
    ctx.fillRect(16, 5, 24, 13);
    // Soft sky-blue lower belly shade
    ctx.fillStyle = '#b8dcff';
    ctx.fillRect(3, 15, 36, 3);
    // Cute NES eyes!
    ctx.fillStyle = '#143875';
    ctx.fillRect(13, 8, 2, 4);
    ctx.fillRect(21, 8, 2, 4);
    ctx.restore();
  }

  function drawNesHill(ctx, x, baseY, w, h, mainCol = '#1db954', shadeCol = '#128238') {
    ctx.save();
    ctx.fillStyle = '#0a2e16';
    ctx.beginPath();
    ctx.moveTo(x - 2, baseY);
    ctx.quadraticCurveTo(x + w / 2, baseY - h * 1.85, x + w + 2, baseY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = mainCol;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + w / 2, baseY - h * 1.78, x + w, baseY);
    ctx.closePath();
    ctx.fill();

    // Classic SMB1 hill spots + happy eyes!
    ctx.fillStyle = shadeCol;
    ctx.fillRect(Math.round(x + w * 0.28), Math.round(baseY - h * 0.42), 8, 6);
    ctx.fillRect(Math.round(x + w * 0.62), Math.round(baseY - h * 0.32), 9, 6);
    ctx.fillStyle = '#0a2e16';
    ctx.fillRect(Math.round(x + w * 0.44), Math.round(baseY - h * 0.68), 3, 6);
    ctx.fillRect(Math.round(x + w * 0.54), Math.round(baseY - h * 0.68), 3, 6);
    ctx.restore();
  }

  function drawNesBush(ctx, x, baseY) {
    ctx.fillStyle = '#0a2e16';
    ctx.fillRect(x, baseY - 12, 42, 12);
    ctx.fillRect(x + 6, baseY - 18, 30, 18);
    ctx.fillRect(x + 14, baseY - 22, 14, 22);
    ctx.fillStyle = '#25b846';
    ctx.fillRect(x + 2, baseY - 10, 38, 10);
    ctx.fillRect(x + 8, baseY - 16, 26, 16);
    ctx.fillRect(x + 16, baseY - 20, 10, 20);
    ctx.fillStyle = '#7bf569';
    ctx.fillRect(x + 16, baseY - 19, 6, 3);
    ctx.fillRect(x + 8, baseY - 14, 5, 3);
  }

  function drawLava(ctx, x, y, w, h, tick, isSurface = true) {
    if (!isSurface) {
      ctx.fillStyle = '#c42b10';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#e04819';
      ctx.fillRect(x + 2, y + 4, 6, 3);
      ctx.fillRect(x + 10, y + 10, 4, 3);
      return;
    }
    ctx.fillStyle = '#d93814';
    ctx.fillRect(x, y + 5, w, h - 5);
    ctx.fillStyle = '#ff6d00';
    ctx.fillRect(x, y + 2, w, 5);
    for (let lx = x; lx < x + w; lx += 8) {
      const wave = Math.sin(tick * 0.16 + lx * 0.18) * 1.8;
      ctx.fillStyle = '#ffea00';
      ctx.fillRect(lx, Math.round(y + 1 + wave), 5, 3);
    }
  }

  function drawFlagpole(ctx, x, baseY, flagY, tick) {
    // Hard base pedestal
    ctx.drawImage(T_HARD, x - 8, baseY - 16);
    // Glossy green pole
    ctx.fillStyle = '#0a2912';
    ctx.fillRect(x - 2, baseY - 168, 5, 152);
    ctx.fillStyle = '#5ef25e';
    ctx.fillRect(x - 1, baseY - 168, 2, 152);
    // Golden orb topper
    ctx.fillStyle = '#1c1204';
    ctx.fillRect(x - 5, baseY - 176, 11, 11);
    ctx.fillStyle = '#ffd24c';
    ctx.fillRect(x - 4, baseY - 175, 9, 9);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 3, baseY - 174, 3, 3);
    // Leaf pennant flag!
    const fy = Math.round(flagY);
    ctx.fillStyle = '#0a2912';
    ctx.fillRect(x - 26, fy - 1, 25, 18);
    ctx.fillStyle = '#1db954';
    ctx.fillRect(x - 25, fy, 23, 16);
    ctx.fillStyle = '#ffd24c';
    ctx.fillRect(x - 18, fy + 3, 9, 10);
    ctx.drawImage(S_ONEUP, 0, 0, 16, 16, x - 20, fy + 1, 14, 14);
  }

  function drawDispensaryShack(ctx, x, baseY) {
    // Cozy NES brick & green-awning Chill-Out Dispensary Shack!
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        ctx.drawImage(T_BRICK_OW, x + c * 16, baseY - (r + 1) * 16);
      }
    }
    // Classic battlements along roof
    for (let c = 0; c < 5; c++) {
      if (c % 2 === 0) ctx.drawImage(T_HARD, x + c * 16, baseY - 96);
    }
    // Glowing green "420" neon sign!
    ctx.fillStyle = '#0a1c0e';
    ctx.fillRect(x + 12, baseY - 76, 56, 20);
    ctx.fillStyle = '#1db954';
    ctx.fillRect(x + 14, baseY - 74, 52, 16);
    ctx.fillStyle = '#fff8b8';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('CHILL', x + 40, baseY - 62);
    // Arched dark doorway
    ctx.fillStyle = '#090d14';
    ctx.fillRect(x + 28, baseY - 38, 24, 38);
    ctx.fillRect(x + 32, baseY - 44, 16, 6);
  }

  function drawCheckpoint(ctx, x, baseY, active, tick) {
    ctx.fillStyle = '#141820';
    ctx.fillRect(x - 2, baseY - 42, 4, 42);
    ctx.fillStyle = active ? '#ffd24c' : '#94a3b8';
    ctx.fillRect(x - 1, baseY - 42, 2, 42);
    ctx.fillStyle = active ? (Math.floor(tick / 8) % 2 ? '#5ef25e' : '#ffd24c') : '#64748b';
    ctx.fillRect(x + 2, baseY - 40, 18, 12);
    ctx.fillStyle = '#0a1c0e';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('CP', x + 5, baseY - 31);
  }

  return {
    NUG_FRAMES,
    T_GROUND_OW, T_GROUND_OW_DEEP, T_GROUND_UG, T_GROUND_CA,
    T_BRICK_OW, T_BRICK_UG, T_HARD, T_QBLOCK, T_USED,
    T_PIPE_TL, T_PIPE_TR, T_PIPE_BL, T_PIPE_BR,
    T_TREE_TOP, T_VINE, T_BRIDGE,
    BROS,
    S_BROWNIE, S_FIREBUD: [S_FIREBUD_0, S_FIREBUD_1],
    S_STAR: [S_STAR_0, S_STAR_1], S_ONEUP,
    NARC: [NARC_0, NARC_1], NARC_FLAT,
    KOOPA: [{ R: KOOPA_0, L: flipX(KOOPA_0) }, { R: KOOPA_1, L: flipX(KOOPA_1) }],
    SHELL: [SHELL_0, SHELL_1],
    PLANT: [PLANT_0, PLANT_1],
    TICKET_BRO: { R: TICKET_BRO_0, L: flipX(TICKET_BRO_0) },
    S_TICKET,
    BUZZKILL: [
      { R: BUZZKILL_0, L: flipX(BUZZKILL_0) },
      { R: BUZZKILL_1, L: flipX(BUZZKILL_1) },
    ],
    GOLDEN_JOINT: [GOLDEN_JOINT_0, GOLDEN_JOINT_1],
    S_AXE,
    drawBackground, drawLava, drawFlagpole, drawDispensaryShack, drawCheckpoint,
  };
})();
