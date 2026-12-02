// Pixel-art sprites for ABYSSAL STRIKE.
// Every sprite is a grid of characters; '.' is transparent and every other
// letter looks up a colour in PALETTE. Sprites are drawn scaled up so the
// pixels stay chunky and readable, like a colourful 16-bit handheld game.

export const PALETTE = {
  K: '#10141f', // near-black outline
  W: '#f4f8ff', // white
  Y: '#ffd94d', // bright yellow
  y: '#e8a91c', // dark yellow / gold
  O: '#ff8c1a', // orange
  R: '#ff2e4d', // bright red
  r: '#b3122e', // dark red
  B: '#2e7dff', // bright blue
  b: '#174a9e', // dark blue
  C: '#39d5ff', // cyan
  c: '#0f7ea8', // dark cyan
  G: '#3fae5a', // bright green
  g: '#1f7a38', // dark green
  S: '#8a5a2b', // sand brown
  s: '#5c3a17', // dark brown
  P: '#ff7ad9', // pink
  V: '#9b5cff', // violet
  L: '#b8c4cc', // light grey
  D: '#5a6b78', // dark grey
  E: '#ffe9a8', // pale yellow (explosion core)
};

// ------------------------------------------------------------------ sprites

// The player's submarine, nose up. 18 wide x 22 tall.
export const SUB = [
  '........KK........',
  '.......KYYK.......',
  '.......KYYK.......',
  '......KYYYYK......',
  '......KYWWYK......',
  '.....KYYYYYYK.....',
  '.....KYYBBYYK.....',
  '....KYYYYYYYYK....',
  '....KYBBBBBBYK....',
  '....KYYYYYYYYK....',
  '...KYYYYYYYYYYK...',
  '...KYYKBBBBKYYK...',
  '...KYYYYYYYYYYK...',
  '...KYRRKYYKRRYK...',
  '...KYYYYYYYYYYK...',
  '..KYYYYYYYYYYYYK..',
  '..KYKKKKKKKKKKYK..',
  '..KYKYYYYYYYYKYK..',
  '.KYKYYKYYYYKYYKYK.',
  '.KK..KYYYYYYK..KK.',
  '......KYYK.KYYK...',
  '......KKKK.KKKK...',
];

// Enemy plane, nose left, 22 wide x 10 tall. Flip horizontally for right.
export const PLANE = [
  '..........KK..........',
  '.........KRRK.........',
  '....KKKKKRRRRKKKKK....',
  '..KKRRRRRRRRRRRRRRKK..',
  '.KRRRRRRRRRRRRRRRRRRK.',
  'KKWWWWWWWWWWWWWWWWWWKK',
  '.KBBBBBBBBBBBBBBBBBK..',
  '..KKKKKKKKKKKKKKKKKK..',
  '......KYYK..KYYK......',
  '......KKKK..KKKK......',
];

// Enemy helicopter, 28 wide x 12 tall, nose right with a tail boom.
// Rotor blades spin (drawn separately).
export const HELI = [
  '............KK..............',
  '...........KGGK.............',
  '..........KGGGGK............',
  '..........KGCCCGK...........',
  '.........KGGGGGGGGK.........',
  'KKKKKKKKKGGGGGGGGGGK........',
  'KRRRRRRRKGGGGGGGGGGGGK......',
  '.KKKKKKKKGGGGGGGGGGK........',
  '..........KGGGGGGK..........',
  '.........KGGK..KGGK.........',
  '.........KGGK..KGGK.........',
  '..........KK....KK..........',
];

// Big bomber boss, nose down, 44 wide x 26 tall.
export const BOMBER = [
  '....................KK....................',
  '...................KGGK...................',
  '..................KGGGGK..................',
  '.................KGGGGGGK.................',
  '................KGGGGGGGGK................',
  '...............KGGGGGGGGGGGK..............',
  '..............KGGGGGGGGGGGGGK.............',
  '.............KGGGGWWWWWWGGGGGK............',
  '............KGGGGWWWWWWWWGGGGGK...........',
  '...........KGGGGGGGGGGGGGGGGGGGK..........',
  '..........KGGGGGGGGGGGGGGGGGGGGGK.........',
  '.........KGGGGGGGGGGGGGGGGGGGGGGGK........',
  '........KGGGGGGGGGGGGGGGGGGGGGGGGGK.......',
  '.......KGGGGGGGGGGGGGGGGGGGGGGGGGGGK......',
  '......KGGGGGGGGGGGGGGGGGGGGGGGGGGGGGK.....',
  '.....KGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGK....',
  '....KGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGK...',
  '...KGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGK..',
  '..KGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGK.',
  '.KGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGK',
  '.KGGKGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGKGGK.',
  '..KKKGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGKKK..',
  '....KKGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGKK....',
  '......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......',
  '..........KRRK..........KRRK..............',
  '..........KKKK..........KKKK..............',
];

// Surface warship, 28 wide x 11 tall, bow right. Flip horizontally when
// it sails left. It rides the surface and fires shells down at the sub.
export const SHIP = [
  '..................KK........',
  '.................KWWK.......',
  '................KWWWWK......',
  '......KK.......KWWWWWWK.....',
  '.....KRRK.....KWWWWWWWWK....',
  '....KRRRRK...KWWWWWWWWWWK...',
  '...KDDDDDDDDDDDDDDDDDDDDDK..',
  '..KDDDDDDDDDDDDDDDDDDDDDDDK.',
  '..KDKKDKKDKKDKKDKKDKKDKDK...',
  '...KKKKKKKKKKKKKKKKKKKKKK...',
  '............................',
];

// Villain submarine, nose DOWN, 18 wide x 22 tall — the player's sub
// mirrored and recolored: dark crimson hull, black sail, glowing red
// bands and white skull marks. Nose-down + red = unmistakably hostile,
// never confused with the player's yellow nose-up sub.
export const ESUB = [
  '......KKKK.KKKK...',
  '......KrrK.KrrK...',
  '.KK..KrrrrrrK..KK.',
  '.KrKrrKrrrrKrrKrK.',
  '..KrKrrrrrrrrKrK..',
  '..KrrKKKKKKKKrrK..',
  '..KrrrrrrrrrrrrK..',
  '...KrrrrrrrrrrK...',
  '...KrWWKrrKWWKr...',
  '...KrrrrrrrrrrK...',
  '...KrrKRRRRKrrK...',
  '...KrrrrrrrrrrK...',
  '....KrrrrrrrrK....',
  '....KrRRRRRRrK....',
  '....KrrrrrrrrK....',
  '.....KrrRRrrK.....',
  '.....KrrrrrrK.....',
  '......KrWWrK......',
  '......KrrrrK......',
  '.......KrrK.......',
  '.......KrrK.......',
  '........KK........',
];

// Enemy torpedo, dives down at the player, 6 wide x 12 tall.
export const ETORPEDO = [
  '..KK..',
  '.KRRK.',
  'KRRRRK',
  'KRRRRK',
  'KRRRRK',
  'KRRRRK',
  'KRRRRK',
  '.KRRK.',
  '.KRRK.',
  '..KK..',
  '......',
  '......',
];

// Coastal tank, 16 wide x 10 tall.
export const TANK = [
  '......KKKK......',
  '.....KDDDDK.....',
  '....KDDDDDDK....',
  '...KDDKDDKDDK...',
  '..KDDDDDDDDDDK..',
  '.KDDDDDDDDDDDDK.',
  '.KDKDKDKDKDKDK..',
  '.KKKKKKKKKKKKKK.',
  '..KK..KK..KK....',
  '................',
];

// Sea mine, 12 wide x 12 tall.
export const MINE = [
  '.....KK.....',
  '....KDDK....',
  '..KKDDDDKK..',
  '.KDDDDDDDDK.',
  '.KDKDDDDKDK.',
  'KDDDDDDKDDDK',
  'KDKDDDDDDKDK',
  '.KDDDDDDDDK.',
  '..KKDDDDKK..',
  '....KDDK....',
  '.....KK.....',
  '............',
];

// Player torpedo, 6 wide x 12 tall.
export const TORPEDO = [
  '..KK..',
  '.KCCK.',
  '.KCCK.',
  'KCCCCK',
  'KCCCCK',
  'KCCCCK',
  'KCCCCK',
  'KCCCCK',
  '.KCCK.',
  '.KYYK.',
  '..KK..',
  '......',
];

// Enemy bullet (red bolt), 6 wide x 10 tall.
export const BULLET = [
  '..KK..',
  '.KRRK.',
  'KRRRRK',
  'KRRRRK',
  '.KRRK.',
  '.KRRK.',
  'KRRRRK',
  'KRRRRK',
  '.KRRK.',
  '..KK..',
];

// Bomb dropped by planes, 8 wide x 8 tall.
export const BOMB = [
  '...KK...',
  '..KDDK..',
  '.KDDDDK.',
  'KDDDDDDK',
  'KDKDDKDK',
  '.KDDDDK.',
  '..KDDK..',
  '...KK...',
];

// Power-up bubble contents are drawn with letters; the bubble itself is
// drawn by code (a coloured circle with a ring).

// ------------------------------------------------------------------ drawing

/** Draw a sprite grid at (x, y) scaled by `scale`, optionally flipped. */
export function drawSprite(ctx, rows, x, y, scale, flipX = false) {
  const h = rows.length;
  const w = rows[0].length;
  for (let r = 0; r < h; r++) {
    const row = rows[r];
    for (let c = 0; c < w; c++) {
      const ch = flipX ? row[w - 1 - c] : row[c];
      if (ch === '.' || ch === ' ') continue;
      const col = PALETTE[ch];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(x + c * scale), Math.round(y + r * scale), Math.ceil(scale), Math.ceil(scale));
    }
  }
}

export function spriteWidth(rows, scale) {
  return rows[0].length * scale;
}

export function spriteHeight(rows, scale) {
  return rows.length * scale;
}
