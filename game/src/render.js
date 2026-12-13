// Rendering: builds every screen as DOM from game state. Cards and creatures are
// real DOM/SVG so text stays crisp; main.js owns state and handles the clicks.
import { cardDef, RELICS, POTIONS, STATUS_INFO } from './cards.js';
import { intentLabel } from './enemies.js';
import { NODE_INFO, TOTAL_FLOORS } from './map.js';
import { keeperSVG, creatureSVG, cardArtSVG, relicIcon } from './art.js';

export const $ = (sel, root = document) => root.querySelector(sel);
export function esc(s) { return String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch])); }

export function statusChips(status) {
  return Object.entries(status).filter(([, v]) => v > 0).map(([k, v]) => {
    const info = STATUS_INFO[k];
    return `<span class="chip" style="--chip:${info.color}" title="${info.name}: ${info.desc}">${info.icon} ${v}</span>`;
  }).join('');
}

export function cardHTML(inst, opts = {}) {
  const def = cardDef(inst);
  const cls = ['card', 'type-' + def.type, 'rar-' + def.rarity,
    opts.playable === false ? 'unplayable' : '', opts.selected ? 'selected' : '', opts.mini ? 'mini' : ''].join(' ');
  const cost = def.unplayable ? '—' : def.cost;
  return `<div class="${cls}" ${opts.attrs || ''} role="button" aria-label="${esc(def.name)}: ${esc(def.text)}">
    <div class="card-cost">${cost}</div>
    <div class="card-name">${esc(def.name)}</div>
    <div class="card-art">${cardArtSVG(def.art, def.type, def.rarity)}</div>
    <div class="card-type">${def.type}${def.exhaust ? ' · Exhaust' : ''}${def.ethereal ? ' · Ethereal' : ''}</div>
    <div class="card-text">${esc(def.text)}</div>
    ${opts.price !== undefined ? `<div class="card-price">◉ ${opts.price}</div>` : ''}
    ${opts.keyHint ? `<div class="card-key">${opts.keyHint}</div>` : ''}
  </div>`;
}

export function topBarHTML(run, muted) {
  const relics = run.relics.map((id) => `<span class="relic" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${relicIcon(RELICS[id].icon)}</span>`).join('');
  const potions = [0, 1, 2].map((i) => {
    const p = run.potions[i];
    return p ? `<button class="potion" data-action="potion" data-idx="${i}" title="${esc(POTIONS[p].name)} — ${esc(POTIONS[p].text)}">${relicIcon(POTIONS[p].icon)}</button>`
             : `<span class="potion empty" title="Empty potion slot">·</span>`;
  }).join('');
  return `<header id="topbar">
    <div class="tb-group"><span class="tb-logo">☀ LANTERNFALL</span>
      <span class="tb-hp" title="Health">♥ ${run.hp}/${run.maxHp}</span>
      <span class="tb-gold" title="Gold">◉ ${run.gold}</span>
      <span class="tb-floor">Floor ${Math.max(1, run.floor)}/${TOTAL_FLOORS}</span></div>
    <div class="tb-group relics">${relics}</div>
    <div class="tb-group">${potions}
      <button class="tb-btn" data-action="deck">Deck (${run.deck.length})</button>
      <span class="tb-seed" title="Run seed">seed ${run.seed}</span>
      <button class="tb-btn" data-action="mute" title="Toggle sound">${muted ? '🔇' : '🔊'}</button>
    </div></header>`;
}

export function titleHTML() {
  return `<div class="screen title-screen">
    <div class="title-lamp">${creatureSVG('bosslamp', '#ffcf5e')}</div>
    <h1 class="game-title">LANTERNFALL</h1>
    <p class="game-sub">The great lamp has drowned, and the things that nest in the tower
    would keep it dark. You are <b>Wren, the Tidewarden</b>. Climb 15 floors of the flooded
    lighthouse, build your deck from light and brine, and relight the lamp.</p>
    <div class="title-rules">
      <span>⚔ Fight &amp; draft cards</span><span>♛ Elites guard relics</span>
      <span>⌂ Rest, ◈ shop, ? brave events</span><span>☀ Face the Drowned Lamp</span>
    </div>
    <button class="big-btn" data-action="start">Begin the Ascent</button>
    <p class="title-keys">Mouse: click a card, then click its target · Keys 1–9 play cards · E ends turn</p>
  </div>`;
}

export function mapHTML(run, reachable) {
  const W = 760, H = 648, padY = 34;
  const y = (floor) => H - padY - ((floor - 1) / (TOTAL_FLOORS - 1)) * (H - padY * 2);
  const x = (node) => 70 + node.x * (W - 140);
  let edges = '', nodes = '';
  const visited = new Set(run.path.map((p) => p.floor + ':' + p.idx));
  const reach = new Set(reachable.map((p) => p.floor + ':' + p.idx));
  for (const row of run.map) for (const node of row) {
    for (const nxtIdx of node.next) {
      const nxt = run.map[node.floor][nxtIdx];
      const onPath = visited.has(node.floor + ':' + node.idx) && visited.has(nxt.floor + ':' + nxt.idx);
      const isReach = visited.has(node.floor + ':' + node.idx) && reach.has(nxt.floor + ':' + nxt.idx);
      edges += `<line x1="${x(node)}" y1="${y(node.floor)}" x2="${x(nxt)}" y2="${y(nxt.floor)}"
        class="map-edge ${onPath ? 'path' : ''} ${isReach ? 'reach' : ''}"/>`;
    }
  }
  for (const row of run.map) for (const node of row) {
    const info = NODE_INFO[node.kind];
    const key = node.floor + ':' + node.idx;
    const state = visited.has(key) ? 'visited' : reach.has(key) ? 'reachable' : 'locked';
    const here = run.pos && run.pos.floor === node.floor && run.pos.idx === node.idx;
    nodes += `<button class="map-node ${state} ${node.kind} ${here ? 'here' : ''}"
      style="left:${x(node)}px;top:${y(node.floor)}px;--node:${info.color}"
      ${state === 'reachable' ? `data-action="node" data-floor="${node.floor}" data-idx="${node.idx}"` : 'disabled'}
      title="Floor ${node.floor}: ${info.name}"><span>${info.icon}</span></button>`;
  }
  const legend = Object.values(NODE_INFO).map((n) =>
    `<div class="legend-row"><span class="legend-dot" style="--node:${n.color}">${n.icon}</span>${n.name}</div>`).join('');
  return `<div class="screen map-screen">
    <div class="map-wrap" style="width:${W}px;height:${H}px">
      <div class="map-tower"></div>
      <svg class="map-edges" width="${W}" height="${H}">${edges}</svg>${nodes}
      <div class="map-floor-labels">${run.map.map((row) =>
        `<span style="top:${y(row[0].floor)}px">${row[0].floor}</span>`).join('')}</div>
    </div>
    <aside class="map-side">
      <h2>The Drowned Stair</h2>
      <p class="map-floor-big">Floor ${Math.max(1, run.floor)} / ${TOTAL_FLOORS}</p>
      <p>Choose your next room. The lamp waits at the top — rest on floor ${TOTAL_FLOORS - 1}, then climb.</p>
      <div class="legend">${legend}</div>
      <p class="map-hint">♥ ${run.hp}/${run.maxHp} · ◉ ${run.gold} gold · ${run.deck.length} cards · ${run.relics.length} relics</p>
    </aside></div>`;
}

function enemyHTML(enemy, selected) {
  const move = enemy.moves[enemy.moveIdx % enemy.moves.length];
  const intent = intentLabel(move, enemy);
  const hpPct = Math.max(0, Math.round((enemy.hp / enemy.maxHp) * 100));
  return `<div class="enemy ${enemy.boss ? 'boss' : ''} ${enemy.elite ? 'elite' : ''} ${selected ? 'targetable' : ''}"
      data-uid="${enemy.uid}" ${selected ? `data-action="target" data-uid="${enemy.uid}"` : ''}>
    <div class="intent intent-${intent.cls}" title="Intent: ${intent.text}">${intent.icon} ${intent.text}</div>
    <div class="enemy-art">${creatureSVG(enemy.art, enemy.hue)}</div>
    <div class="enemy-name">${esc(enemy.name)}</div>
    <div class="hpbar"><div class="hpfill" style="width:${hpPct}%"></div>
      <span class="hptext">${enemy.block > 0 ? `⛨ ${enemy.block} · ` : ''}${enemy.hp}/${enemy.maxHp}</span></div>
    <div class="chips">${statusChips(enemy.status)}</div>
  </div>`;
}

export function combatHTML(run, c, selectedIdx) {
  const n = c.hand.length;
  const hand = c.hand.map((inst, i) => {
    const def = cardDef(inst);
    const playable = !def.unplayable && def.cost <= c.energy && !c.over;
    const rot = (i - (n - 1) / 2) * 4.5;
    const lift = Math.abs(i - (n - 1) / 2) * 7;
    return `<div class="hand-slot" style="transform:rotate(${rot}deg) translateY(${lift}px);z-index:${i + 1}">
      ${cardHTML(inst, { playable, selected: selectedIdx === i, keyHint: i + 1,
        attrs: `data-action="card" data-idx="${i}"` })}</div>`;
  }).join('');
  const powers = Object.keys(c.powers).map((p) =>
    `<span class="chip power-chip" title="Active power">${p === 'everbright' ? '☀ Everbright ' + c.powers[p] : p === 'brineheart' ? '≋ Brine Heart ' + c.powers[p] : p === 'stormcrown' ? '♛ Storm Crown' : '◷ Tide Clock'}</span>`).join('');
  return `<div class="screen combat-screen">
    <div class="combat-bg"><div class="bg-window"></div><div class="bg-stairs"></div><div class="bg-fog"></div></div>
    <div class="combat-floor-label">${c.kind === 'boss' ? '☀ THE LAMP ROOM' : c.kind === 'elite' ? '♛ ELITE — Floor ' + run.floor : 'Floor ' + run.floor + ' / ' + TOTAL_FLOORS} · Turn ${c.turn}</div>
    <div class="keeper" data-uid="player">
      <div class="keeper-art">${keeperSVG()}</div>
      <div class="enemy-name">Wren, Tidewarden</div>
      <div class="hpbar player"><div class="hpfill" style="width:${Math.round((run.hp / run.maxHp) * 100)}%"></div>
        <span class="hptext">${c.playerBlock > 0 ? `⛨ ${c.playerBlock} · ` : ''}${run.hp}/${run.maxHp}</span></div>
      <div class="chips">${statusChips(c.playerStatus)}${powers}</div>
    </div>
    <div class="enemies">${c.enemies.filter((e) => e.hp > 0).map((e) => enemyHTML(e, selectedIdx !== null)).join('')}</div>
    <div class="energy-orb" title="Flame: your energy"><span class="energy-num">${c.energy}</span><span class="energy-max">/ ${c.maxEnergy}</span><span class="energy-label">FLAME</span></div>
    <div class="pile draw-pile" title="Draw pile"><span class="pile-count">${c.drawPile.length}</span><span>Draw</span></div>
    <div class="pile discard-pile" title="Discard pile"><span class="pile-count">${c.discardPile.length}</span><span>Discard</span></div>
    ${c.exhaustPile.length ? `<div class="pile exhaust-pile" title="Exhausted"><span class="pile-count">${c.exhaustPile.length}</span><span>Exhaust</span></div>` : ''}
    <div class="hand">${hand}</div>
    <button class="end-turn" data-action="endturn" ${c.over ? 'disabled' : ''}>End Turn ⏎</button>
    ${selectedIdx !== null ? '<div class="target-hint">Choose a target… (Esc to cancel)</div>' : ''}
  </div>`;
}

export function rewardHTML(run, reward) {
  const cards = reward.cards.map((inst, i) =>
    cardHTML(inst, { attrs: `data-action="reward-card" data-idx="${i}"` })).join('');
  return `<div class="screen panel-screen">
    <h2 class="panel-title">${reward.title}</h2>
    <p class="panel-sub">${reward.gold ? `You gather <b class="gold">◉ ${reward.gold} gold</b>. ` : ''}${reward.relic ? `Relic claimed: <b>${esc(RELICS[reward.relic].name)}</b> — ${esc(RELICS[reward.relic].text)} ` : ''}Choose a card for your deck, or skip.</p>
    <div class="choice-row">${cards}</div>
    <button class="big-btn ghost" data-action="reward-skip">Skip card</button>
  </div>`;
}

export function shopHTML(run, shop) {
  const items = shop.cards.map((item, i) => item.sold
    ? '<div class="card sold-card"><div class="card-name">SOLD</div></div>'
    : cardHTML(item.inst, { price: item.price, playable: run.gold >= item.price, attrs: `data-action="buy-card" data-idx="${i}"` })).join('');
  return `<div class="screen panel-screen">
    <h2 class="panel-title">◈ The Tide Merchant</h2>
    <p class="panel-sub">"Everything washed up is for sale, keeper." &nbsp; You have <b class="gold">◉ ${run.gold} gold</b>.</p>
    <div class="choice-row">${items}</div>
    <div class="shop-extras">
      ${shop.relic && !shop.relic.sold ? `<button class="shop-item" data-action="buy-relic" ${run.gold < shop.relic.price ? 'disabled' : ''}>
        <span class="shop-icon">${relicIcon(RELICS[shop.relic.id].icon)}</span><b>${esc(RELICS[shop.relic.id].name)}</b>
        <small>${esc(RELICS[shop.relic.id].text)}</small><span class="gold">◉ ${shop.relic.price}</span></button>` : ''}
      ${shop.potion && !shop.potion.sold ? `<button class="shop-item" data-action="buy-potion" ${run.gold < shop.potion.price ? 'disabled' : ''}>
        <span class="shop-icon">${relicIcon(POTIONS[shop.potion.id].icon)}</span><b>${esc(POTIONS[shop.potion.id].name)}</b>
        <small>${esc(POTIONS[shop.potion.id].text)}</small><span class="gold">◉ ${shop.potion.price}</span></button>` : ''}
      ${!shop.removed ? `<button class="shop-item" data-action="buy-remove" ${run.gold < shop.removePrice ? 'disabled' : ''}>
        <span class="shop-icon">✕</span><b>Burn a Card</b><small>Remove one card from your deck</small>
        <span class="gold">◉ ${shop.removePrice}</span></button>` : ''}
    </div>
    <button class="big-btn" data-action="leave">Leave the shop</button>
  </div>`;
}

export function restHTML(run, mode) {
  if (mode === 'upgrade') {
    const cards = run.deck.map((inst, i) => inst.up
      ? cardHTML(inst, { mini: true, playable: false })
      : cardHTML(inst, { mini: true, attrs: `data-action="rest-upgrade" data-idx="${i}"` })).join('');
    return `<div class="screen panel-screen"><h2 class="panel-title">⌂ Trim and Polish</h2>
      <p class="panel-sub">Choose a card to upgrade (+).</p>
      <div class="deck-grid">${cards}</div>
      <button class="big-btn ghost" data-action="rest-back">Back</button></div>`;
  }
  const healAmt = Math.floor(run.maxHp * 0.3);
  return `<div class="screen panel-screen">
    <h2 class="panel-title">⌂ A Dry Landing</h2>
    <p class="panel-sub">A brazier, a bench, a moment above the waterline. ♥ ${run.hp}/${run.maxHp}</p>
    <div class="rest-choices">
      <button class="rest-choice" data-action="rest-heal"><span class="rest-icon">♥</span><b>Rest</b><small>Heal ${healAmt} HP</small></button>
      <button class="rest-choice" data-action="rest-smith"><span class="rest-icon">✦</span><b>Tend the Lamp</b><small>Upgrade a card (+)</small></button>
    </div></div>`;
}

export function eventHTML(event, result) {
  if (result) return `<div class="screen panel-screen"><h2 class="panel-title">? ${esc(event.title)}</h2>
    <p class="panel-sub event-text">${esc(result)}</p>
    <button class="big-btn" data-action="leave">Climb on</button></div>`;
  const choices = event.choices.map((ch, i) =>
    `<button class="event-choice" data-action="event-choice" data-idx="${i}"><b>${esc(ch.label)}</b><small>${esc(ch.hint)}</small></button>`).join('');
  return `<div class="screen panel-screen"><h2 class="panel-title">? ${esc(event.title)}</h2>
    <p class="panel-sub event-text">${esc(event.text)}</p>
    <div class="event-choices">${choices}</div></div>`;
}

export function treasureHTML(relicId) {
  const r = RELICS[relicId];
  return `<div class="screen panel-screen"><h2 class="panel-title">✚ Washed-Up Relic</h2>
    <div class="treasure-relic"><span class="treasure-icon">${relicIcon(r.icon)}</span>
    <b>${esc(r.name)}</b><p>${esc(r.text)}</p></div>
    <button class="big-btn" data-action="leave">Take it and climb</button></div>`;
}

export function deckOverlayHTML(run, title, action) {
  const cards = run.deck.map((inst, i) =>
    cardHTML(inst, { mini: true, attrs: action ? `data-action="${action}" data-idx="${i}"` : '' })).join('');
  return `<div class="overlay"><div class="overlay-panel">
    <h2>${esc(title)} <small>(${run.deck.length} cards)</small></h2>
    <div class="deck-grid">${cards}</div>
    <button class="big-btn ghost" data-action="close-overlay">Close</button></div></div>`;
}

export function endHTML(run, won, seconds) {
  const mins = Math.floor(seconds / 60), secs = seconds % 60;
  return `<div class="screen panel-screen end-screen">
    <div class="end-art">${won ? creatureSVG('bosslamp', '#ffcf5e') : keeperSVG()}</div>
    <h2 class="panel-title ${won ? 'win' : 'lose'}">${won ? '☀ THE LAMP IS LIT' : 'The tide takes another keeper'}</h2>
    <p class="panel-sub">${won
      ? 'Light spills down the stair and across the black water. Ships turn toward it, one by one. The tower is yours again, Wren.'
      : `The water closes over floor ${run.floor}. Somewhere above, the lamp stays dark — this time.`}</p>
    <div class="summary">
      <div><b>${run.floor}/${TOTAL_FLOORS}</b><small>Floors climbed</small></div>
      <div><b>${run.deck.length}</b><small>Cards in deck</small></div>
      <div><b>${run.relics.length}</b><small>Relics found</small></div>
      <div><b>${run.kills}</b><small>Creatures banished</small></div>
      <div><b>${mins}:${String(secs).padStart(2, '0')}</b><small>Time</small></div>
      <div><b>${run.seed}</b><small>Seed</small></div>
    </div>
    <button class="big-btn" data-action="restart">Climb Again</button>
  </div>`;
}

// Floating combat text + sprite shake, driven by combat events.
export function spawnFloaters(events) {
  for (const ev of events) {
    const el = ev.target ? document.querySelector(`[data-uid="${ev.target}"]`) : null;
    if (ev.type === 'dmg' || ev.type === 'brine') {
      if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake', 'flash'); }
      floatText(el, ev.amt > 0 ? `-${ev.amt}` : 'Blocked', ev.type === 'brine' ? 'brine' : ev.amt >= 14 ? 'big' : 'dmg');
      if (ev.blocked) floatText(el, `⛨ ${ev.blocked}`, 'blocked', 26);
    } else if (ev.type === 'block') floatText(el, `⛨ +${ev.amt}`, 'block');
    else if (ev.type === 'heal') floatText(document.querySelector('[data-uid="player"]'), `♥ +${ev.amt}`, 'heal');
    else if (ev.type === 'status') floatText(el, `${STATUS_INFO[ev.status].icon} +${ev.amt}`, 'status');
    else if (ev.type === 'kill' && el) el.classList.add('dying');
  }
}
function floatText(anchor, text, cls, dy = 0) {
  if (!anchor) return;
  const r = anchor.getBoundingClientRect(), stage = $('#stage').getBoundingClientRect();
  const scale = stage.width / 1280;
  const div = document.createElement('div');
  div.className = 'floater ' + cls;
  div.textContent = text;
  div.style.left = ((r.left + r.width / 2 - stage.left) / scale + (Math.random() * 40 - 20)) + 'px';
  div.style.top = ((r.top - stage.top) / scale + 30 + dy) + 'px';
  $('#floaters').appendChild(div);
  setTimeout(() => div.remove(), 1150);
}
