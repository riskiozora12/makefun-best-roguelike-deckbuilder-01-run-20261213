// LANTERNFALL — a roguelike deckbuilder. Climb the drowned lighthouse, draft a deck
// of light and brine, and relight the great lamp on floor 15.
import { STARTER_DECK, CARDS, DRAFT_POOL, RELICS, POTIONS, cardDef, needsTarget } from './cards.js';
import { encounterForFloor } from './enemies.js';
import { generateMap, reachableNodes, TOTAL_FLOORS } from './map.js';
import { makeRng, shuffle, startCombat, beginPlayerTurn, playCard, canPlay, endPlayerTurn, enemyAct, checkOver } from './combat.js';
import { sfx, setMuted, isMuted } from './audio.js';
import * as R from './render.js';

const stage = document.getElementById('stage');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let run = null;        // the whole run: hp, gold, deck, relics, map, position
let screen = 'title';  // title | map | combat | reward | shop | rest | event | treasure | end
let combat = null;
let reward = null, shop = null, eventState = null, restMode = null, pendingRelic = null;
let selectedCard = null, overlay = null, busy = false, runStartedAt = 0;

function newRun(seed) {
  const rng = makeRng(seed);
  run = {
    seed, rng, hp: 72, maxHp: 72, gold: 99, floor: 0, pos: null, path: [],
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    relics: [], potions: [null, null, null], kills: 0,
    map: generateMap(rng),
  };
  Object.defineProperty(run, 'relicDefs', { get() { return this.relics.map((id) => RELICS[id]); } });
  runStartedAt = Date.now();
  return run;
}
function gainRelic(id) {
  if (run.relics.includes(id)) return;
  run.relics.push(id);
  const def = RELICS[id];
  if (def.maxHp) { run.maxHp += def.maxHp; run.hp += def.maxHp; }
}
function unownedRelics() { return Object.keys(RELICS).filter((id) => !run.relics.includes(id)); }
function randomRelic() { const pool = unownedRelics(); return pool.length ? pool[Math.floor(run.rng() * pool.length)] : null; }
function draftCards(n, eliteBonus = false) {
  const picks = [];
  for (let i = 0; i < n; i++) {
    const roll = run.rng() - (eliteBonus ? 0.12 : 0);
    const rarity = roll < 0.07 ? 'rare' : roll < 0.38 ? 'uncommon' : 'common';
    const pool = DRAFT_POOL.filter((id) => CARDS[id].rarity === rarity && !picks.includes(id));
    picks.push(pool[Math.floor(run.rng() * pool.length)]);
  }
  return picks.map((id) => ({ id, up: false }));
}
function maybePotion() {
  const slot = run.potions.indexOf(null);
  if (slot >= 0 && run.rng() < 0.4) {
    const ids = Object.keys(POTIONS);
    run.potions[slot] = ids[Math.floor(run.rng() * ids.length)];
  }
}

// ---------- screen flow ----------
function render() {
  let html = screen === 'title' ? '' : R.topBarHTML(run, isMuted());
  if (screen === 'title') html += R.titleHTML();
  else if (screen === 'map') html += R.mapHTML(run, reachableNodes(run.map, run.pos));
  else if (screen === 'combat') html += R.combatHTML(run, combat, selectedCard);
  else if (screen === 'reward') html += R.rewardHTML(run, reward);
  else if (screen === 'shop') html += R.shopHTML(run, shop);
  else if (screen === 'rest') html += R.restHTML(run, restMode);
  else if (screen === 'event') html += R.eventHTML(eventState.event, eventState.result);
  else if (screen === 'treasure') html += R.treasureHTML(pendingRelic);
  else if (screen === 'end') html += R.endHTML(run, run.hp > 0, Math.floor((Date.now() - runStartedAt) / 1000));
  if (overlay) html += R.deckOverlayHTML(run, overlay.title, overlay.action);
  stage.innerHTML = html + '<div id="floaters"></div>';
  status.textContent = screen === 'combat' && combat
    ? `Floor ${run.floor}. ${combat.enemies.filter((e) => e.hp > 0).map((e) => `${e.name} ${e.hp} HP`).join(', ')}. Your HP ${run.hp}, Flame ${combat.energy}.`
    : `LANTERNFALL — ${screen}`;
}
function go(next) { screen = next; selectedCard = null; render(); }

function enterNode(floor, idx) {
  const node = run.map[floor - 1][idx];
  run.pos = { floor, idx }; run.floor = floor; run.path.push({ floor, idx });
  sfx.select();
  if (node.kind === 'fight' || node.kind === 'elite' || node.kind === 'boss') {
    combat = startCombat(run, encounterForFloor(floor, run.rng, node.kind), node.kind);
    beginPlayerTurn(run, combat);
    drainEvents();
    go('combat');
  } else if (node.kind === 'shop') { shop = stockShop(); go('shop'); }
  else if (node.kind === 'rest') { restMode = null; go('rest'); }
  else if (node.kind === 'treasure') { pendingRelic = randomRelic(); if (pendingRelic) gainRelic(pendingRelic); go('treasure'); }
  else { eventState = { event: EVENTS[Math.floor(run.rng() * EVENTS.length)], result: null }; go('event'); }
}
function stockShop() {
  const priceFor = (inst) => Math.round(({ common: 48, uncommon: 74, rare: 148 }[CARDS[inst.id].rarity] || 50) * (0.9 + run.rng() * 0.25));
  const cards = draftCards(4).map((inst) => ({ inst, price: priceFor(inst), sold: false }));
  const relicId = randomRelic();
  const potionIds = Object.keys(POTIONS);
  return {
    cards,
    relic: relicId ? { id: relicId, price: 152, sold: false } : null,
    potion: { id: potionIds[Math.floor(run.rng() * potionIds.length)], price: 52, sold: false },
    removePrice: 75, removed: false,
  };
}

function drainEvents() {
  if (!combat) return;
  const events = combat.events.splice(0);
  for (const ev of events) {
    if (ev.type === 'kill') run.kills++;
    if (ev.type === 'dmg' && ev.target !== 'player' && ev.amt > 0) (ev.amt >= 14 ? sfx.bigHit : sfx.hit)();
    else if (ev.type === 'dmg' && ev.target === 'player' && ev.amt > 0) sfx.hurt();
    else if (ev.type === 'block') sfx.block();
    else if (ev.type === 'power') sfx.power();
    else if (ev.type === 'kill') sfx.die();
  }
  R.spawnFloaters(events);
}

async function finishCombat() {
  busy = true;
  await sleep(650);
  busy = false;
  if (combat.over === 'lost') { sfx.defeat(); go('end'); return; }
  const heal = run.relicDefs.reduce((s, r) => s + (r.healAfter || 0), 0);
  if (heal) run.hp = Math.min(run.maxHp, run.hp + heal);
  if (combat.kind === 'boss') { sfx.victory(); go('end'); return; }
  sfx.victory();
  const base = combat.kind === 'elite' ? 62 : 22;
  const gold = Math.round((base + run.rng() * 18) * (1 + run.relicDefs.reduce((s, r) => s + (r.goldBonus || 0), 0)));
  run.gold += gold;
  maybePotion();
  reward = {
    title: combat.kind === 'elite' ? '♛ Elite Banished!' : 'The stair is clear',
    gold, cards: draftCards(3, combat.kind === 'elite'),
    relic: combat.kind === 'elite' ? randomRelic() : null,
  };
  if (reward.relic) gainRelic(reward.relic);
  go('reward');
}

async function endTurn() {
  if (busy || screen !== 'combat' || combat.over) return;
  busy = true; selectedCard = null;
  sfx.turn();
  endPlayerTurn(run, combat);
  render();
  for (const enemy of combat.enemies) {
    if (enemy.hp <= 0 || combat.over) continue;
    await sleep(560);
    enemyAct(run, combat, enemy);
    render(); drainEvents();
    if (combat.over) break;
  }
  busy = false;
  if (combat.over) { finishCombat(); return; }
  beginPlayerTurn(run, combat);
  render(); drainEvents();
}

function tryPlayCard(idx, targetUid = null) {
  if (busy || screen !== 'combat' || !canPlay(combat, idx)) return;
  const def = cardDef(combat.hand[idx]);
  if (needsTarget(def) && !targetUid) { selectedCard = idx; sfx.select(); render(); return; }
  selectedCard = null;
  sfx.card();
  playCard(run, combat, idx, targetUid);
  render(); drainEvents();
  if (combat.over) finishCombat();
}

function usePotion(idx) {
  const id = run.potions[idx];
  if (!id || busy) return;
  if (screen !== 'combat' && id !== 'tonic') return;
  run.potions[idx] = null;
  const p = POTIONS[id];
  sfx.potion();
  if (p.heal) run.hp = Math.min(run.maxHp, run.hp + p.heal);
  if (combat && screen === 'combat') {
    if (p.energy) combat.energy += p.energy;
    if (p.block) { combat.playerBlock += p.block; combat.events.push({ type: 'block', target: 'player', amt: p.block }); }
    if (p.brineAll) for (const e of combat.enemies) if (e.hp > 0) { e.status.brine += p.brineAll; combat.events.push({ type: 'status', target: e.uid, status: 'brine', amt: p.brineAll }); }
  }
  render(); drainEvents();
}

// ---------- events (the ? rooms) ----------
const EVENTS = [
  { title: 'The Drowned Chapel', text: 'A chapel knee-deep in black water. Something glints on the altar; something else breathes beneath the pews.',
    choices: [
      { label: 'Wade to the altar', hint: 'Gain a relic, lose 7 HP', apply: () => { run.hp -= 7; const r = randomRelic(); if (r) gainRelic(r); return r ? `Cold hands close around your ankle, but you tear free with the ${RELICS[r].name}. (-7 HP)` : 'The altar is bare. The hands are not. (-7 HP)'; } },
      { label: 'Pray at the door', hint: 'Heal 12 HP', apply: () => { run.hp = Math.min(run.maxHp, run.hp + 12); return 'The old words still work, a little. (+12 HP)'; } },
      { label: 'Leave quietly', hint: 'Nothing happens', apply: () => 'You back out. The breathing settles.' } ] },
  { title: 'A Keeper\'s Cache', text: 'Behind a loose stone: oil, coin, and a note in your own handwriting. You do not remember writing it.',
    choices: [
      { label: 'Take the coin', hint: 'Gain 85 gold', apply: () => { run.gold += 85; return 'The note says: "Spend it before floor 15." (+85 gold)'; } },
      { label: 'Take the oil', hint: 'Upgrade a random card', apply: () => { const c = run.deck.filter((x) => !x.up); if (c.length) c[Math.floor(run.rng() * c.length)].up = true; return 'Your lamp burns cleaner, brighter. (A card was upgraded)'; } },
      { label: 'Burn the note unread', hint: 'Remove a random card', apply: () => { run.deck.splice(Math.floor(run.rng() * run.deck.length), 1); return 'Some weight is better dropped. (A card left your deck)'; } } ] },
  { title: 'The Singing Stair', text: 'Each step hums a different note. Together they almost make a song you knew as a child.',
    choices: [
      { label: 'Sing along', hint: 'Gain a rare card, take a curse', apply: () => { run.deck.push(draftCards(1)[0]); run.deck.push({ id: 'waterlog', up: false }); return 'The song teaches you something, and takes something. (+1 card, +Waterlogged)'; } },
      { label: 'Hum a different tune', hint: 'Heal 8 HP', apply: () => { run.hp = Math.min(run.maxHp, run.hp + 8); return 'Your tune wins. The stair goes quiet. (+8 HP)'; } } ] },
  { title: 'Wreckage', text: 'A ship\'s strongbox wedged in the stairwell, barnacled shut. Your gaff could pry it — or break.',
    choices: [
      { label: 'Pry it open', hint: '70%: 110 gold · 30%: lose 9 HP', apply: () => run.rng() < 0.7 ? (run.gold += 110, 'Silver and tide-coin spill out. (+110 gold)') : (run.hp -= 9, 'The lid snaps back on your hand. (-9 HP)') },
      { label: 'Leave it', hint: 'Nothing happens', apply: () => 'The sea keeps its secrets.' } ] },
  { title: 'The Mirror Landing', text: 'A tall mirror, dry in the middle of the flood. Your reflection holds a card you do not own.',
    choices: [
      { label: 'Trade reflections', hint: 'Remove a card, gain a card', apply: () => { run.deck.splice(Math.floor(run.rng() * run.deck.length), 1); run.deck.push(draftCards(1)[0]); return 'Your reflection smiles with your mouth. (Deck changed)'; } },
      { label: 'Cover the mirror', hint: 'Gain 40 gold', apply: () => { run.gold += 40; return 'Coins were stacked behind it. (+40 gold)'; } } ] },
];

// ---------- input ----------
stage.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const a = el.dataset.action, idx = Number(el.dataset.idx);
  if (a === 'start' || a === 'restart') { newRun(Math.floor(Math.random() * 900000) + 100000); go('map'); }
  else if (a === 'node') enterNode(Number(el.dataset.floor), Number(el.dataset.idx));
  else if (a === 'card') { if (selectedCard === idx) { selectedCard = null; render(); } else tryPlayCard(idx); }
  else if (a === 'target' && selectedCard !== null) tryPlayCard(selectedCard, el.dataset.uid);
  else if (a === 'endturn') endTurn();
  else if (a === 'potion') usePotion(idx);
  else if (a === 'mute') { setMuted(!isMuted()); render(); }
  else if (a === 'deck') { overlay = { title: 'Your Deck', action: null }; render(); }
  else if (a === 'close-overlay') { overlay = null; render(); }
  else if (a === 'reward-card') { run.deck.push(reward.cards[idx]); sfx.card(); go('map'); }
  else if (a === 'reward-skip') go('map');
  else if (a === 'buy-card') { const item = shop.cards[idx]; if (run.gold >= item.price && !item.sold) { run.gold -= item.price; item.sold = true; run.deck.push(item.inst); sfx.coin(); render(); } }
  else if (a === 'buy-relic') { if (run.gold >= shop.relic.price) { run.gold -= shop.relic.price; gainRelic(shop.relic.id); shop.relic.sold = true; sfx.coin(); render(); } }
  else if (a === 'buy-potion') { const slot = run.potions.indexOf(null); if (slot >= 0 && run.gold >= shop.potion.price) { run.gold -= shop.potion.price; run.potions[slot] = shop.potion.id; shop.potion.sold = true; sfx.coin(); render(); } }
  else if (a === 'buy-remove') { if (run.gold >= shop.removePrice) { overlay = { title: 'Choose a card to burn', action: 'remove-card' }; render(); } }
  else if (a === 'remove-card') { run.deck.splice(idx, 1); run.gold -= shop.removePrice; shop.removed = true; overlay = null; sfx.bigHit(); render(); }
  else if (a === 'rest-heal') { run.hp = Math.min(run.maxHp, run.hp + Math.floor(run.maxHp * 0.3)); sfx.potion(); go('map'); }
  else if (a === 'rest-smith') { restMode = 'upgrade'; render(); }
  else if (a === 'rest-back') { restMode = null; render(); }
  else if (a === 'rest-upgrade') { run.deck[idx].up = true; sfx.power(); go('map'); }
  else if (a === 'event-choice') { eventState.result = eventState.event.choices[idx].apply(); if (run.hp <= 0) { run.hp = 0; go('end'); } else render(); }
  else if (a === 'leave') go('map');
});
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') { selectedCard = null; overlay = null; render(); return; }
  if (screen !== 'combat' || busy) return;
  if (ev.key >= '1' && ev.key <= '9') tryPlayCard(Number(ev.key) - 1);
  else if (ev.key === 'e' || ev.key === 'E' || ev.key === ' ') { ev.preventDefault(); endTurn(); }
});

// ---------- stage scaling ----------
function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 800);
  stage.style.transform = `scale(${scale})`;
}
addEventListener('resize', fitStage);
fitStage();

// ---------- screenshot staging (?shot=cover|map|shop|boss) ----------
// Builds a rich, honest mid-run state with the game's own systems so screenshots
// show real renders; the game is fully playable without it.
function stageShot(name) {
  newRun(20261213);
  run.floor = 6; run.hp = 54; run.gold = 213; run.kills = 9;
  run.deck.push({ id: 'harpoon', up: true }, { id: 'sweepbeam', up: false }, { id: 'kindle', up: false },
    { id: 'oilskin', up: false }, { id: 'everbright', up: false }, { id: 'saltcut', up: true }, { id: 'stormglass', up: false });
  gainRelic('brasskey'); gainRelic('saltpouch'); gainRelic('emberring');
  run.potions = ['tonic', 'brinebomb', null];
  // walk a plausible path up the map
  let pos = null;
  for (let f = 1; f <= 6; f++) {
    const opts = reachableNodes(run.map, pos);
    pos = opts[Math.min(1, opts.length - 1)];
    run.path.push({ ...pos });
  }
  run.pos = pos;
  if (name === 'map') { go('map'); return; }
  if (name === 'shop') { shop = stockShop(); shop.cards[0].inst = { id: 'sunfall', up: false }; shop.cards[0].price = 148; go('shop'); return; }
  if (name === 'boss') {
    run.floor = TOTAL_FLOORS; run.hp = 41;
    combat = startCombat(run, ['drownedlamp'], 'boss');
    combat.enemies[0].hp = 121; combat.enemies[0].status = { vuln: 2, weak: 0, brine: 6, kindled: 2 };
    combat.enemies[0].moveIdx = 5; // intent: attack 20
    beginPlayerTurn(run, combat);
    combat.turn = 4; combat.playerBlock = 11; combat.energy = 3;
    combat.hand = [{ id: 'leviathan', up: true }, { id: 'aegis', up: false }, { id: 'twinbeams', up: true },
      { id: 'brineflask', up: false }, { id: 'lastlamp', up: false }];
    combat.powers = { everbright: 4, brineheart: 2 };
    combat.events = [];
    go('combat'); return;
  }
  // cover: mid-combat on floor 6, three creatures, readable hand
  combat = startCombat(run, ['stairghost', 'lanternfish', 'gullwraith'], 'fight');
  combat.enemies[0].hp = 27; combat.enemies[0].status.vuln = 2; combat.enemies[0].moveIdx = 1;
  combat.enemies[1].hp = 19; combat.enemies[1].status.brine = 5; combat.enemies[1].moveIdx = 0;
  combat.enemies[2].hp = 24; combat.enemies[2].status.weak = 1; combat.enemies[2].moveIdx = 0;
  beginPlayerTurn(run, combat);
  combat.turn = 3; combat.playerBlock = 8; combat.energy = 3;
  combat.playerStatus.kindled = 2;
  combat.hand = [{ id: 'harpoon', up: true }, { id: 'sweepbeam', up: false }, { id: 'flare', up: true },
    { id: 'oilskin', up: false }, { id: 'kindle', up: false }];
  combat.powers = { everbright: 4 };
  combat.events = [];
  go('combat');
}

const shot = params.get('shot');
if (shot) stageShot(shot);
else if (params.get('seed')) { newRun(Number(params.get('seed')) || 1); go('map'); }
else render();
window.__lanternfall = { get run() { return run; }, get screen() { return screen; }, get combat() { return combat; } };
