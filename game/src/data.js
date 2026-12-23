// Content tables for Turbo Orchard GP: every number the title promises
// lives here as real, selectable content.
export const CUPS = ['Blossom Cup', 'Harvest Cup', 'Frost Cup', 'Ember Cup'];

// seed shapes the loop, hue paints it, corners feed the 96-corner total.
export const TRACKS = [
  { name: 'Orchard Loop', cup: 0, corners: 8, seed: 11, hue: 96, sky: '#bfe8ff', ground: '#58a83c', road: '#4a4a52', laps: 3 },
  { name: 'Cider Bend', cup: 0, corners: 7, seed: 23, hue: 36, sky: '#ffe3b3', ground: '#7fae3f', road: '#55504a', laps: 3 },
  { name: 'Beehive Hairpins', cup: 0, corners: 9, seed: 37, hue: 48, sky: '#fff3c4', ground: '#a8b83a', road: '#4c463c', laps: 3 },
  { name: 'Petal Promenade', cup: 0, corners: 6, seed: 41, hue: 330, sky: '#ffd9ec', ground: '#5da653', road: '#514a55', laps: 3 },
  { name: 'Pumpkin Patch GP', cup: 1, corners: 8, seed: 53, hue: 24, sky: '#ffd2a1', ground: '#8a7a33', road: '#4f4438', laps: 3 },
  { name: 'Windmill Ridge', cup: 1, corners: 8, seed: 67, hue: 140, sky: '#c9f2e2', ground: '#4c9a5f', road: '#46484e', laps: 3 },
  { name: 'Haybale Slalom', cup: 1, corners: 10, seed: 71, hue: 44, sky: '#ffedb8', ground: '#b39a3e', road: '#52483a', laps: 3 },
  { name: 'Canal Crossing', cup: 1, corners: 7, seed: 83, hue: 200, sky: '#c4e6ff', ground: '#4f9a72', road: '#454a52', laps: 3 },
  { name: 'Frostbite Falls', cup: 2, corners: 8, seed: 97, hue: 205, sky: '#e3f4ff', ground: '#cfe6ef', road: '#5a6672', laps: 3 },
  { name: 'Pinecone Pass', cup: 2, corners: 9, seed: 103, hue: 160, sky: '#d8f0e0', ground: '#3f7d52', road: '#474a44', laps: 3 },
  { name: 'Ember Volcano', cup: 3, corners: 8, seed: 113, hue: 12, sky: '#ffd0b8', ground: '#6b4a3a', road: '#3e3638', laps: 3 },
  { name: 'Midnight Market', cup: 3, corners: 8, seed: 127, hue: 268, sky: '#2c2a55', ground: '#3d4a63', road: '#33333e', laps: 3 },
];

export const KARTS = [
  { name: 'Pippin', color: '#e63b2e', speed: 7, accel: 7, grip: 6, weight: 5 },
  { name: 'Bramble', color: '#7a4fd0', speed: 6, accel: 8, grip: 7, weight: 4 },
  { name: 'Clover', color: '#2fae5f', speed: 6, accel: 7, grip: 9, weight: 4 },
  { name: 'Honey', color: '#f2a81d', speed: 8, accel: 6, grip: 5, weight: 6 },
  { name: 'Juniper', color: '#1d7f8c', speed: 7, accel: 6, grip: 8, weight: 5 },
  { name: 'Mabel', color: '#ef6fb0', speed: 5, accel: 9, grip: 8, weight: 3 },
  { name: 'Orson', color: '#5a4632', speed: 9, accel: 5, grip: 4, weight: 9 },
  { name: 'Pepper', color: '#22262e', speed: 9, accel: 7, grip: 4, weight: 6 },
  { name: 'Quince', color: '#d8c93a', speed: 6, accel: 8, grip: 6, weight: 5 },
  { name: 'Rowan', color: '#b3542e', speed: 8, accel: 5, grip: 7, weight: 7 },
  { name: 'Sorrel', color: '#69c24a', speed: 5, accel: 8, grip: 9, weight: 3 },
  { name: 'Tansy', color: '#f2e14c', speed: 7, accel: 8, grip: 5, weight: 4 },
  { name: 'Umber', color: '#8c5a2b', speed: 8, accel: 6, grip: 6, weight: 8 },
  { name: 'Violet', color: '#9b59d0', speed: 6, accel: 6, grip: 9, weight: 4 },
  { name: 'Walnut', color: '#6e4a26', speed: 7, accel: 5, grip: 7, weight: 8 },
  { name: 'Zephyr', color: '#3aa0e6', speed: 9, accel: 8, grip: 3, weight: 5 },
];

// kind drives the effect in race.js; icon is drawn on the HUD chip.
export const ITEMS = [
  { name: 'Turbo Pepper', icon: '🌶', kind: 'boost', blurb: 'Instant burst of speed' },
  { name: 'Triple Pepper', icon: '🔥', kind: 'boost3', blurb: 'Three stored boosts' },
  { name: 'Golden Apple', icon: '🍎', kind: 'star', blurb: 'Invincible, faster, bumps rivals' },
  { name: 'Acorn Shell', icon: '🌰', kind: 'shell', blurb: 'Straight shot ahead' },
  { name: 'Homing Acorn', icon: '🎯', kind: 'homing', blurb: 'Chases the kart ahead' },
  { name: 'Banana Peel', icon: '🍌', kind: 'peel', blurb: 'Drop a slippery trap' },
  { name: 'Triple Peel', icon: '🍌', kind: 'peel3', blurb: 'Three peels in a fan' },
  { name: 'Honey Slick', icon: '🍯', kind: 'slick', blurb: 'Sticky patch slows chasers' },
  { name: 'Bee Swarm', icon: '🐝', kind: 'bees', blurb: 'Bees sting the leader' },
  { name: 'Rain Cloud', icon: '🌧', kind: 'rain', blurb: 'Leader loses grip' },
  { name: 'Magnet Glove', icon: '🧲', kind: 'magnet', blurb: 'Pulls coins and items in' },
  { name: 'Coin Sack', icon: '🪙', kind: 'coins', blurb: 'Plus five coins, plus speed' },
  { name: 'Feather Hop', icon: '🪶', kind: 'hop', blurb: 'Leap over hazards' },
  { name: 'Shield Bubble', icon: '🫧', kind: 'shield', blurb: 'Blocks one hit' },
  { name: 'Swap Portal', icon: '🌀', kind: 'swap', blurb: 'Trade places with rival ahead' },
  { name: 'Rocket Cart', icon: '🚀', kind: 'rocket', blurb: 'Autopilot rocket comeback' },
  { name: 'Frost Nova', icon: '❄', kind: 'frost', blurb: 'Freezes nearby rivals' },
  { name: 'Echo Horn', icon: '📯', kind: 'horn', blurb: 'Blast wave clears shells' },
  { name: 'Mushroom Cap', icon: '🍄', kind: 'boost', blurb: 'Classic orchard boost' },
  { name: 'Vine Whip', icon: '🌿', kind: 'whip', blurb: 'Steal a rival item' },
  { name: 'Sunbeam', icon: '☀', kind: 'sun', blurb: 'Blinds karts behind you' },
  { name: 'Anchor Drop', icon: '⚓', kind: 'anchor', blurb: 'Heavy slow for the pack' },
  { name: 'Wind Sail', icon: '⛵', kind: 'sail', blurb: 'Tailwind on straights' },
  { name: 'Crown Jewel', icon: '👑', kind: 'crown', blurb: 'Rare: boost plus shield' },
];

export const TOTAL_CORNERS = TRACKS.reduce((sum, t) => sum + t.corners, 0);
export const GRID_SIZE = 8;
export const POINTS_TABLE = [15, 12, 10, 8, 6, 4, 2, 1];
