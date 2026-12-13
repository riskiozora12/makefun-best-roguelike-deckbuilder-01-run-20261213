// Combat engine: turns, energy (Flame), Ward, statuses, intents, card resolution.
// Every mutation appends to combat.events so render.js can float numbers and shake sprites.
import { ENEMIES } from './enemies.js';
import { cardDef } from './cards.js';

export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffle(arr, rng) {
  for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
  return arr;
}
const freshStatus = () => ({ vuln: 0, weak: 0, brine: 0, kindled: 0 });

export function startCombat(run, enemyIds, kind) {
  const rng = run.rng;
  const scale = 1 + Math.max(0, run.floor - 1) * 0.045; // the tower gets meaner as you climb
  const enemies = enemyIds.map((id, i) => {
    const def = ENEMIES[id];
    const hp = Math.round((def.hp[0] + rng() * (def.hp[1] - def.hp[0])) * (def.boss || def.elite ? 1 : scale));
    return { uid: 'e' + i, id, name: def.name, art: def.art, hue: def.hue, hp, maxHp: hp, block: 0,
      status: freshStatus(), moveIdx: Math.floor(rng() * def.moves.length), moves: def.moves, elite: !!def.elite, boss: !!def.boss };
  });
  const c = {
    kind, enemies, turn: 0, energy: 0, maxEnergy: 3,
    drawPile: shuffle(run.deck.map((card) => ({ ...card })), rng),
    hand: [], discardPile: [], exhaustPile: [], powers: {},
    playerBlock: 0, playerStatus: freshStatus(), events: [], firstAttackDone: false, over: false,
  };
  for (const r of run.relicDefs) {
    if (r.startBlock) c.playerBlock += r.startBlock;
    if (r.startKindled) c.playerStatus.kindled += r.startKindled;
    if (r.startBrine) for (const e of enemies) e.status.brine += r.startBrine;
  }
  return c;
}

export function drawCards(run, c, n) {
  for (let i = 0; i < n; i++) {
    if (c.drawPile.length === 0) {
      if (c.discardPile.length === 0) break;
      c.drawPile = shuffle(c.discardPile.splice(0), run.rng);
      c.events.push({ type: 'shuffle' });
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
    else c.discardPile.push(c.drawPile.pop());
  }
}

export function beginPlayerTurn(run, c) {
  c.turn++;
  c.playerBlock = 0;
  c.energy = c.maxEnergy + (c.turn === 1 ? run.relicDefs.reduce((s, r) => s + (r.firstEnergy || 0), 0) : 0);
  if (c.powers.stormcrown && c.turn > 1) c.energy += 1;
  if (c.powers.everbright) { c.playerBlock += c.powers.everbright; c.events.push({ type: 'block', target: 'player', amt: c.powers.everbright }); }
  if (c.powers.brineheart) for (const e of alive(c)) { e.status.brine += c.powers.brineheart; c.events.push({ type: 'status', target: e.uid, status: 'brine', amt: c.powers.brineheart }); }
  let draw = 5 + (c.powers.tideclock ? 1 : 0);
  if (c.turn === 1) draw += run.relicDefs.reduce((s, r) => s + (r.firstDraw || 0), 0);
  drawCards(run, c, draw);
  decay(c.playerStatus);
}
function decay(status) { if (status.vuln > 0) status.vuln--; if (status.weak > 0) status.weak--; }
export const alive = (c) => c.enemies.filter((e) => e.hp > 0);

function damageEnemy(run, c, enemy, raw, isAttack = true) {
  let amt = raw;
  if (isAttack) {
    amt += c.playerStatus.kindled;
    if (c.playerStatus.weak > 0) amt = Math.floor(amt * 0.75);
    if (enemy.status.vuln > 0) amt = Math.floor(amt * 1.5);
    if (!c.firstAttackDone) {
      c.firstAttackDone = true;
      const bonus = run.relicDefs.reduce((s, r) => s + (r.firstHit || 0), 0);
      if (bonus) amt += bonus;
    }
  }
  amt = Math.max(0, amt);
  const blocked = Math.min(enemy.block, amt);
  enemy.block -= blocked;
  const through = amt - blocked;
  enemy.hp -= through;
  c.events.push({ type: 'dmg', target: enemy.uid, amt: through, blocked, killed: enemy.hp <= 0 });
  if (enemy.hp <= 0) c.events.push({ type: 'kill', target: enemy.uid, name: enemy.name });
}
function damagePlayer(run, c, raw, source) {
  let amt = raw;
  if (source && source.status.weak > 0) amt = Math.floor(amt * 0.75);
  if (c.playerStatus.vuln > 0) amt = Math.floor(amt * 1.5);
  const blocked = Math.min(c.playerBlock, amt);
  c.playerBlock -= blocked;
  const through = Math.max(0, amt - blocked);
  run.hp -= through;
  c.events.push({ type: 'dmg', target: 'player', amt: through, blocked });
}

export function canPlay(c, handIdx) {
  const inst = c.hand[handIdx];
  if (!inst) return false;
  const def = cardDef(inst);
  return !def.unplayable && def.cost <= c.energy && !c.over;
}

// Plays hand[handIdx]; targetUid required for targeted cards. Returns true if played.
export function playCard(run, c, handIdx, targetUid) {
  if (!canPlay(c, handIdx)) return false;
  const [inst] = c.hand.splice(handIdx, 1);
  const def = cardDef(inst);
  c.energy -= def.cost;
  c.events.push({ type: 'play', name: def.name, cardType: def.type });
  const target = c.enemies.find((e) => e.uid === targetUid && e.hp > 0) || alive(c)[0];
  if (def.dmg !== undefined) {
    const targets = def.aoe ? alive(c) : [target].filter(Boolean);
    for (const t of targets) {
      let dmg = def.dmg;
      if (def.bonusIfVuln && t.status.vuln > 0) dmg += def.bonusIfVuln;
      if (def.dmgPerBrine) dmg += def.dmgPerBrine * t.status.brine;
      for (let h = 0; h < (def.hits || 1); h++) if (t.hp > 0) damageEnemy(run, c, t, dmg);
    }
  }
  if (def.status && target) for (const [k, v] of Object.entries(def.status)) {
    target.status[k] += v; c.events.push({ type: 'status', target: target.uid, status: k, amt: v });
  }
  if (def.statusAll) for (const e of alive(c)) for (const [k, v] of Object.entries(def.statusAll)) {
    e.status[k] += v; c.events.push({ type: 'status', target: e.uid, status: k, amt: v });
  }
  const blockGain = (def.block || 0) + (def.blockPerDiscard ? def.blockPerDiscard * c.discardPile.length : 0);
  if (blockGain) { c.playerBlock += blockGain; c.events.push({ type: 'block', target: 'player', amt: blockGain }); }
  if (def.selfStatus) for (const [k, v] of Object.entries(def.selfStatus)) {
    c.playerStatus[k] += v; c.events.push({ type: 'status', target: 'player', status: k, amt: v });
  }
  if (def.energy) { c.energy += def.energy; c.events.push({ type: 'energy', amt: def.energy }); }
  if (def.heal) { const healed = Math.min(def.heal, run.maxHp - run.hp); run.hp += healed; c.events.push({ type: 'heal', amt: healed }); }
  if (def.power) {
    if (def.power === 'everbright') c.powers.everbright = (c.powers.everbright || 0) + (def.powerAmt || 4);
    else if (def.power === 'brineheart') c.powers.brineheart = (c.powers.brineheart || 0) + (def.powerAmt || 2);
    else if (def.power === 'stormcrown') { c.powers.stormcrown = true; c.playerStatus.kindled += def.powerAmt || 2; }
    else c.powers[def.power] = true;
    const ward = run.relicDefs.reduce((s, r) => s + (r.powerBlock || 0), 0);
    if (ward) { c.playerBlock += ward; c.events.push({ type: 'block', target: 'player', amt: ward }); }
    c.events.push({ type: 'power', name: def.name });
  }
  if (def.draw) drawCards(run, c, def.draw);
  if (def.type === 'power') { /* powers stay lit, card leaves play */ }
  else if (def.exhaust) c.exhaustPile.push(inst);
  else c.discardPile.push(inst);
  checkOver(run, c);
  return true;
}

export function checkOver(run, c) {
  if (alive(c).length === 0) { c.over = 'won'; }
  else if (run.hp <= 0) { run.hp = 0; c.over = 'lost'; }
  return c.over;
}

// Enemy phase, one enemy at a time so the UI can animate between them.
export function enemyAct(run, c, enemy) {
  if (enemy.hp <= 0) return;
  // Brine bites at the start of the enemy's turn, ignoring Ward.
  if (enemy.status.brine > 0) {
    enemy.hp -= enemy.status.brine;
    c.events.push({ type: 'brine', target: enemy.uid, amt: enemy.status.brine, killed: enemy.hp <= 0 });
    enemy.status.brine--;
    if (enemy.hp <= 0) { c.events.push({ type: 'kill', target: enemy.uid, name: enemy.name }); checkOver(run, c); return; }
  }
  enemy.block = 0;
  const move = enemy.moves[enemy.moveIdx % enemy.moves.length];
  enemy.moveIdx++;
  c.events.push({ type: 'enemyMove', target: enemy.uid, kind: move.kind });
  if (move.kind === 'attack' || move.kind === 'attackDebuff') {
    for (let h = 0; h < (move.hits || 1); h++) damagePlayer(run, c, move.dmg + enemy.status.kindled, enemy);
    if (move.kind === 'attackDebuff') { c.playerStatus[move.status] += move.amt; c.events.push({ type: 'status', target: 'player', status: move.status, amt: move.amt }); }
  } else if (move.kind === 'defend') {
    enemy.block += move.amt; c.events.push({ type: 'block', target: enemy.uid, amt: move.amt });
  } else if (move.kind === 'buff') {
    enemy.status.kindled += move.amt; c.events.push({ type: 'status', target: enemy.uid, status: 'kindled', amt: move.amt });
  } else if (move.kind === 'debuff') {
    c.playerStatus[move.status] += move.amt; c.events.push({ type: 'status', target: 'player', status: move.status, amt: move.amt });
  }
  decay(enemy.status);
  checkOver(run, c);
}

export function endPlayerTurn(run, c) {
  const kept = [];
  for (const inst of c.hand) {
    const def = cardDef(inst);
    if (def.ethereal) c.exhaustPile.push(inst); else kept.push(inst);
  }
  c.discardPile.push(...kept);
  c.hand = [];
}
