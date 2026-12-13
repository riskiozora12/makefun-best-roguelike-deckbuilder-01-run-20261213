// The things that nest in the drowned lighthouse. Each enemy cycles a move pattern;
// the next move is always shown as an intent above its head before it acts.
// Move kinds: attack (dmg x hits), defend (ward), buff (kindled), debuff (status on Wren), attackDebuff.
export const ENEMIES = {
  gullwraith: { name: 'Gull Wraith', hp: [24, 30], art: 'gull', hue: '#cfe8ff',
    moves: [{ kind: 'attack', dmg: 6 }, { kind: 'attack', dmg: 4, hits: 2 }, { kind: 'debuff', status: 'weak', amt: 1, label: 'Shriek' }] },
  brinehound: { name: 'Brine Hound', hp: [30, 38], art: 'hound', hue: '#5fe3c0',
    moves: [{ kind: 'attack', dmg: 8 }, { kind: 'attack', dmg: 8 }, { kind: 'buff', amt: 2, label: 'Frenzy' }] },
  fogmoth:    { name: 'Fog Moth', hp: [20, 26], art: 'moth', hue: '#d9c8ff',
    moves: [{ kind: 'debuff', status: 'vuln', amt: 1, label: 'Dust' }, { kind: 'attack', dmg: 7 }, { kind: 'attack', dmg: 5, hits: 2 }] },
  kelpbrute:  { name: 'Kelp Brute', hp: [44, 54], art: 'kelp', hue: '#8fe388',
    moves: [{ kind: 'attack', dmg: 11 }, { kind: 'defend', amt: 10 }, { kind: 'attack', dmg: 7, hits: 2 }] },
  lanternfish:{ name: 'Lanternfish', hp: [26, 34], art: 'fish', hue: '#ffd75e',
    moves: [{ kind: 'attack', dmg: 5, hits: 3 }, { kind: 'buff', amt: 1, label: 'Glow' }, { kind: 'attack', dmg: 10 }] },
  stairghost: { name: 'Stair Ghost', hp: [34, 42], art: 'ghost', hue: '#a8d8ea',
    moves: [{ kind: 'attackDebuff', dmg: 6, status: 'weak', amt: 1 }, { kind: 'attack', dmg: 9 }, { kind: 'defend', amt: 8 }] },
  rustcrab:   { name: 'Rust Crab', hp: [38, 46], art: 'crab', hue: '#ff9d5c',
    moves: [{ kind: 'defend', amt: 12 }, { kind: 'attack', dmg: 12 }, { kind: 'attack', dmg: 6, hits: 2 }] },
  tidecaller: { name: 'Tidecaller', hp: [36, 44], art: 'caller', hue: '#6ec6ff',
    moves: [{ kind: 'buff', amt: 2, label: 'Chant' }, { kind: 'attack', dmg: 9 }, { kind: 'attackDebuff', dmg: 7, status: 'vuln', amt: 1 }] },
  // elites
  keeperhusk: { name: 'Husk of the Last Keeper', hp: [78, 88], art: 'husk', hue: '#ffb35c', elite: true,
    moves: [{ kind: 'attack', dmg: 13 }, { kind: 'defend', amt: 14 }, { kind: 'attack', dmg: 6, hits: 3 }, { kind: 'buff', amt: 2, label: 'Remember' }] },
  stormserpent:{ name: 'Storm Serpent', hp: [84, 96], art: 'serpent', hue: '#7ee8fa', elite: true,
    moves: [{ kind: 'attack', dmg: 8, hits: 2 }, { kind: 'attackDebuff', dmg: 11, status: 'weak', amt: 2 }, { kind: 'attack', dmg: 17 }] },
  // boss
  drownedlamp:{ name: 'THE DROWNED LAMP', hp: [168, 168], art: 'bosslamp', hue: '#ffcf5e', boss: true,
    moves: [{ kind: 'attack', dmg: 14 }, { kind: 'attack', dmg: 6, hits: 3 }, { kind: 'buff', amt: 2, label: 'Floodlight' },
            { kind: 'attackDebuff', dmg: 12, status: 'vuln', amt: 2 }, { kind: 'defend', amt: 18 }, { kind: 'attack', dmg: 20 }] },
};

export const ENCOUNTERS = {
  early: [['gullwraith'], ['brinehound'], ['fogmoth', 'gullwraith'], ['lanternfish'], ['gullwraith', 'gullwraith']],
  mid:   [['kelpbrute'], ['rustcrab', 'fogmoth'], ['stairghost'], ['brinehound', 'lanternfish'], ['tidecaller'], ['kelpbrute', 'gullwraith']],
  late:  [['tidecaller', 'stairghost'], ['rustcrab', 'rustcrab'], ['kelpbrute', 'fogmoth'], ['stairghost', 'lanternfish', 'gullwraith'], ['tidecaller', 'brinehound']],
  elite: [['keeperhusk'], ['stormserpent']],
};

export function encounterForFloor(floor, rng, kind) {
  if (kind === 'boss') return ['drownedlamp'];
  if (kind === 'elite') return ENCOUNTERS.elite[Math.floor(rng() * ENCOUNTERS.elite.length)];
  const table = floor <= 4 ? ENCOUNTERS.early : floor <= 9 ? ENCOUNTERS.mid : ENCOUNTERS.late;
  return table[Math.floor(rng() * table.length)];
}

export function intentLabel(move, enemy) {
  const kindled = enemy.status.kindled || 0;
  if (move.kind === 'attack' || move.kind === 'attackDebuff') {
    const each = Math.max(0, Math.floor((move.dmg + kindled) * (enemy.status.weak > 0 ? 0.75 : 1)));
    return { icon: '⚔', text: move.hits > 1 ? `${each}×${move.hits}` : `${each}`, cls: 'atk' };
  }
  if (move.kind === 'defend') return { icon: '⛨', text: `${move.amt}`, cls: 'def' };
  if (move.kind === 'buff') return { icon: '✦', text: move.label || 'Buff', cls: 'buf' };
  return { icon: '☾', text: move.label || 'Hex', cls: 'deb' };
}
