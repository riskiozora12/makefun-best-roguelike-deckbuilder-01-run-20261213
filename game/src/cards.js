// LANTERNFALL card pool: every card Wren the Tidewarden can draft, plus relics and potions.
// Cards are data; combat.js interprets the effect fields. `up` overrides fields when upgraded.
export const STARTER_DECK = ['strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'guard', 'flare', 'mendlight'];

export const CARDS = {
  // ---- starter ----
  strike:     { name: 'Lantern Strike', type: 'attack', rarity: 'starter', cost: 1, dmg: 6, art: 'flame', text: 'Deal 6 damage.', up: { dmg: 9, text: 'Deal 9 damage.' } },
  guard:      { name: 'Ward the Wick', type: 'skill', rarity: 'starter', cost: 1, block: 5, art: 'shield', text: 'Gain 5 Ward.', up: { block: 8, text: 'Gain 8 Ward.' } },
  flare:      { name: 'Signal Flare', type: 'attack', rarity: 'starter', cost: 1, dmg: 4, status: { vuln: 2 }, art: 'flare', text: 'Deal 4 damage. Apply 2 Exposed.', up: { dmg: 6, status: { vuln: 3 }, text: 'Deal 6 damage. Apply 3 Exposed.' } },
  mendlight:  { name: 'Mend the Light', type: 'skill', rarity: 'starter', cost: 1, block: 3, draw: 1, art: 'mend', text: 'Gain 3 Ward. Draw 1 card.', up: { block: 5, draw: 1, text: 'Gain 5 Ward. Draw 1 card.' } },

  // ---- common attacks ----
  gaff:       { name: 'Gaff Hook', type: 'attack', rarity: 'common', cost: 1, dmg: 8, art: 'hook', text: 'Deal 8 damage.', up: { dmg: 11, text: 'Deal 11 damage.' } },
  twinbeams:  { name: 'Twin Beams', type: 'attack', rarity: 'common', cost: 1, dmg: 4, hits: 2, art: 'beams', text: 'Deal 4 damage twice.', up: { dmg: 5, text: 'Deal 5 damage twice.' } },
  saltcut:    { name: 'Salt Cut', type: 'attack', rarity: 'common', cost: 1, dmg: 5, status: { brine: 3 }, art: 'salt', text: 'Deal 5 damage. Apply 3 Brine.', up: { dmg: 7, status: { brine: 4 }, text: 'Deal 7 damage. Apply 4 Brine.' } },
  sweepbeam:  { name: 'Sweeping Beam', type: 'attack', rarity: 'common', cost: 1, dmg: 5, aoe: true, art: 'sweep', text: 'Deal 5 damage to ALL enemies.', up: { dmg: 8, text: 'Deal 8 damage to ALL enemies.' } },
  emberlash:  { name: 'Ember Lash', type: 'attack', rarity: 'common', cost: 0, dmg: 3, art: 'ember', text: 'Deal 3 damage.', up: { dmg: 5, text: 'Deal 5 damage.' } },
  riptide:    { name: 'Riptide Jab', type: 'attack', rarity: 'common', cost: 1, dmg: 7, status: { weak: 1 }, art: 'wave', text: 'Deal 7 damage. Apply 1 Dimmed.', up: { dmg: 9, status: { weak: 2 }, text: 'Deal 9 damage. Apply 2 Dimmed.' } },
  // ---- common skills ----
  oilskin:    { name: 'Oilskin Coat', type: 'skill', rarity: 'common', cost: 1, block: 8, art: 'coat', text: 'Gain 8 Ward.', up: { block: 11, text: 'Gain 11 Ward.' } },
  trimwick:   { name: 'Trim the Wick', type: 'skill', rarity: 'common', cost: 0, draw: 2, exhaust: true, art: 'wick', text: 'Draw 2 cards. Exhaust.', up: { draw: 3, text: 'Draw 3 cards. Exhaust.' } },
  fogveil:    { name: 'Fog Veil', type: 'skill', rarity: 'common', cost: 1, block: 4, statusAll: { weak: 1 }, art: 'fog', text: 'Gain 4 Ward. ALL enemies gain 1 Dimmed.', up: { block: 6, statusAll: { weak: 2 }, text: 'Gain 6 Ward. ALL enemies gain 2 Dimmed.' } },
  stoke:      { name: 'Stoke the Lamp', type: 'skill', rarity: 'common', cost: 0, energy: 1, exhaust: true, art: 'stoke', text: 'Gain 1 Flame. Exhaust.', up: { energy: 2, text: 'Gain 2 Flame. Exhaust.' } },
  brineflask: { name: 'Brine Flask', type: 'skill', rarity: 'common', cost: 1, status: { brine: 5 }, art: 'flask', text: 'Apply 5 Brine.', up: { status: { brine: 7 }, text: 'Apply 7 Brine.' } },
  brace:      { name: 'Brace for Gale', type: 'skill', rarity: 'common', cost: 2, block: 13, art: 'brace', text: 'Gain 13 Ward.', up: { block: 17, text: 'Gain 17 Ward.' } },

  // ---- uncommon ----
  harpoon:    { name: 'Harpoon of Dawn', type: 'attack', rarity: 'uncommon', cost: 2, dmg: 14, art: 'harpoon', text: 'Deal 14 damage.', up: { dmg: 19, text: 'Deal 19 damage.' } },
  lensfocus:  { name: 'Fresnel Focus', type: 'attack', rarity: 'uncommon', cost: 1, dmg: 6, bonusIfVuln: 8, art: 'lens', text: 'Deal 6 damage. If the target is Exposed, deal 8 more.', up: { dmg: 8, bonusIfVuln: 11, text: 'Deal 8 damage. If the target is Exposed, deal 11 more.' } },
  stormglass: { name: 'Stormglass', type: 'skill', rarity: 'uncommon', cost: 1, draw: 2, block: 4, art: 'glass', text: 'Gain 4 Ward. Draw 2 cards.', up: { draw: 3, block: 4, text: 'Gain 4 Ward. Draw 3 cards.' } },
  kindle:     { name: 'Kindle', type: 'skill', rarity: 'uncommon', cost: 1, selfStatus: { kindled: 2 }, exhaust: true, art: 'kindle', text: 'Gain 2 Kindled. Exhaust.', up: { selfStatus: { kindled: 3 }, text: 'Gain 3 Kindled. Exhaust.' } },
  undertow:   { name: 'Undertow', type: 'attack', rarity: 'uncommon', cost: 2, dmg: 9, aoe: true, statusAll: { vuln: 1 }, art: 'undertow', text: 'Deal 9 damage to ALL enemies. They gain 1 Exposed.', up: { dmg: 12, statusAll: { vuln: 2 }, text: 'Deal 12 damage to ALL enemies. They gain 2 Exposed.' } },
  keeperstep: { name: "Keeper's Step", type: 'skill', rarity: 'uncommon', cost: 1, block: 6, energy: 1, art: 'step', text: 'Gain 6 Ward and 1 Flame.', up: { block: 9, energy: 1, text: 'Gain 9 Ward and 1 Flame.' } },
  drownbell:  { name: 'Drowned Bell', type: 'attack', rarity: 'uncommon', cost: 1, dmg: 3, hits: 3, art: 'bell', text: 'Deal 3 damage 3 times.', up: { dmg: 4, text: 'Deal 4 damage 3 times.' } },
  seaglass:   { name: 'Sea-Glass Shards', type: 'attack', rarity: 'uncommon', cost: 1, dmg: 4, status: { brine: 2, vuln: 1 }, art: 'shards', text: 'Deal 4 damage. Apply 2 Brine and 1 Exposed.', up: { dmg: 6, status: { brine: 3, vuln: 2 }, text: 'Deal 6 damage. Apply 3 Brine and 2 Exposed.' } },
  secondwind: { name: 'Second Wind', type: 'skill', rarity: 'uncommon', cost: 1, blockPerDiscard: 2, exhaust: true, art: 'wind', text: 'Gain 2 Ward for each card in your discard pile. Exhaust.', up: { blockPerDiscard: 3, text: 'Gain 3 Ward for each card in your discard pile. Exhaust.' } },
  moonoil:    { name: 'Moon Oil', type: 'skill', rarity: 'uncommon', cost: 0, selfStatus: { kindled: 1 }, ethereal: true, art: 'oil', text: 'Gain 1 Kindled. Ethereal.', up: { selfStatus: { kindled: 2 }, text: 'Gain 2 Kindled. Ethereal.' } },

  // ---- powers ----
  everbright: { name: 'Everbright Wick', type: 'power', rarity: 'uncommon', cost: 1, power: 'everbright', art: 'everbright', text: 'At the start of your turn, gain 4 Ward.', up: { powerAmt: 6, text: 'At the start of your turn, gain 6 Ward.' } },
  tideclock:  { name: 'Tide Clock', type: 'power', rarity: 'uncommon', cost: 1, power: 'tideclock', art: 'clock', text: 'At the start of your turn, draw 1 extra card.', up: { cost: 0, text: 'At the start of your turn, draw 1 extra card.' } },
  brineheart: { name: 'Brine Heart', type: 'power', rarity: 'rare', cost: 1, power: 'brineheart', art: 'heart', text: 'At the start of your turn, ALL enemies gain 2 Brine.', up: { powerAmt: 3, text: 'At the start of your turn, ALL enemies gain 3 Brine.' } },
  stormcrown: { name: 'Storm Crown', type: 'power', rarity: 'rare', cost: 2, power: 'stormcrown', art: 'crown', text: 'Gain 2 Kindled. At the start of your turn, gain 1 Flame.', up: { powerAmt: 3, text: 'Gain 3 Kindled. At the start of your turn, gain 1 Flame.' } },

  // ---- rare ----
  sunfall:    { name: 'Sunfall', type: 'attack', rarity: 'rare', cost: 3, dmg: 24, aoe: true, exhaust: true, art: 'sunfall', text: 'Deal 24 damage to ALL enemies. Exhaust.', up: { dmg: 32, text: 'Deal 32 damage to ALL enemies. Exhaust.' } },
  lastlamp:   { name: 'The Last Lamp', type: 'skill', rarity: 'rare', cost: 2, block: 10, draw: 3, energy: 1, art: 'lamp', text: 'Gain 10 Ward, 1 Flame. Draw 3 cards.', up: { block: 14, draw: 3, energy: 1, text: 'Gain 14 Ward, 1 Flame. Draw 3 cards.' } },
  leviathan:  { name: "Leviathan's Price", type: 'attack', rarity: 'rare', cost: 2, dmg: 10, dmgPerBrine: 2, art: 'leviathan', text: 'Deal 10 damage, plus 2 for each Brine on the target.', up: { dmg: 14, dmgPerBrine: 3, text: 'Deal 14 damage, plus 3 for each Brine on the target.' } },
  aegis:      { name: 'Aegis of the Shoal', type: 'skill', rarity: 'rare', cost: 2, block: 16, selfStatus: { kindled: 1 }, art: 'aegis', text: 'Gain 16 Ward and 1 Kindled.', up: { block: 21, selfStatus: { kindled: 2 }, text: 'Gain 21 Ward and 2 Kindled.' } },
  phoenixoil: { name: 'Phoenix Oil', type: 'skill', rarity: 'rare', cost: 1, heal: 6, exhaust: true, art: 'phoenix', text: 'Heal 6 HP. Exhaust.', up: { heal: 10, text: 'Heal 10 HP. Exhaust.' } },

  // ---- curse (events can add it) ----
  waterlog:   { name: 'Waterlogged', type: 'curse', rarity: 'curse', cost: 99, unplayable: true, art: 'curse', text: 'Unplayable. Ethereal.', ethereal: true },
};

export const DRAFT_POOL = Object.keys(CARDS).filter((id) => ['common', 'uncommon', 'rare'].includes(CARDS[id].rarity));

export function cardDef(instance) {
  const base = CARDS[instance.id];
  if (!instance.up) return { ...base, id: instance.id, up: false };
  return { ...base, ...(base.up || {}), id: instance.id, up: true, name: base.name + '+' };
}
export function needsTarget(def) {
  return !def.aoe && !def.unplayable && (def.dmg !== undefined || def.status !== undefined);
}

export const RELICS = {
  brasskey:   { name: 'Brass Stair Key', icon: 'key', text: 'Start each combat with 6 Ward.', startBlock: 6 },
  gullfeather:{ name: 'Gull Feather Charm', icon: 'feather', text: 'Draw 2 extra cards on turn 1.', firstDraw: 2 },
  oilcan:     { name: 'Bottomless Oil Can', icon: 'can', text: 'Gain 1 extra Flame on turn 1.', firstEnergy: 1 },
  heartstone: { name: 'Heartstone', icon: 'heart', text: '+12 Max HP. Heal 12 now.', maxHp: 12 },
  saltpouch:  { name: 'Salt Pouch', icon: 'pouch', text: 'Enemies start combat with 3 Brine.', startBrine: 3 },
  tidecoin:   { name: 'Tide Coin', icon: 'coin', text: 'Gain 25% more gold from fights.', goldBonus: 0.25 },
  emberring:  { name: 'Ember Ring', icon: 'ring', text: 'Start each combat with 1 Kindled.', startKindled: 1 },
  bellrope:   { name: 'Bell Rope', icon: 'bell', text: 'Heal 4 HP after each combat.', healAfter: 4 },
  lensshard:  { name: 'Fresnel Shard', icon: 'lens', text: 'Your first attack each combat deals 8 extra damage.', firstHit: 8 },
  stormboot:  { name: 'Storm Boots', icon: 'boot', text: 'Gain 5 Ward whenever you play a Power.', powerBlock: 5 },
};

export const POTIONS = {
  tonic:  { name: 'Keeper Tonic', icon: 'tonic', text: 'Heal 14 HP.', heal: 14 },
  blaze:  { name: 'Blaze Draught', icon: 'blaze', text: 'Gain 2 Flame.', energy: 2 },
  brinebomb: { name: 'Brine Bomb', icon: 'bomb', text: 'Apply 8 Brine to ALL enemies.', brineAll: 8 },
  aegisdraught: { name: 'Aegis Draught', icon: 'aegis', text: 'Gain 14 Ward.', block: 14 },
};

export const STATUS_INFO = {
  vuln:    { name: 'Exposed', icon: '◉', color: '#ff9d5c', desc: 'Takes 50% more attack damage' },
  weak:    { name: 'Dimmed', icon: '☾', color: '#9db8ff', desc: 'Deals 25% less attack damage' },
  brine:   { name: 'Brine', icon: '≋', color: '#5fe3c0', desc: 'Loses that much HP each turn, then -1' },
  kindled: { name: 'Kindled', icon: '✦', color: '#ffd75e', desc: 'Attacks deal +N damage' },
};
