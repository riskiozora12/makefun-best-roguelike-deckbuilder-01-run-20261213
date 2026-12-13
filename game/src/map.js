// The lighthouse stair: 15 floors of branching rooms, boss at the lamp room on top.
// Node kinds: fight, elite, rest, shop, event, treasure, boss.
export const TOTAL_FLOORS = 15;
export const NODE_INFO = {
  fight:    { icon: '⚔', name: 'Fight', color: '#ff8a7a' },
  elite:    { icon: '♛', name: 'Elite', color: '#ffb35c' },
  rest:     { icon: '⌂', name: 'Rest', color: '#8fe388' },
  shop:     { icon: '◈', name: 'Shop', color: '#ffd75e' },
  event:    { icon: '?', name: 'Event', color: '#c8a8ff' },
  treasure: { icon: '✚', name: 'Relic', color: '#5fe3c0' },
  boss:     { icon: '☀', name: 'THE LAMP', color: '#ffcf5e' },
};

function pickKind(floor, rng) {
  if (floor === 1) return 'fight';
  if (floor === TOTAL_FLOORS - 1) return 'rest'; // breathe before the lamp room
  const r = rng();
  if (floor >= 5 && r < 0.14) return 'elite';
  if (r < 0.52) return 'fight';
  if (r < 0.66) return 'event';
  if (r < 0.78) return 'rest';
  if (r < 0.90) return 'shop';
  return 'treasure';
}

export function generateMap(rng) {
  const floors = [];
  for (let f = 1; f < TOTAL_FLOORS; f++) {
    const count = f === 1 ? 3 : 2 + Math.floor(rng() * 3); // 2-4 rooms
    const row = [];
    for (let i = 0; i < count; i++) row.push({ floor: f, idx: i, kind: pickKind(f, rng), next: [], x: (i + 1) / (count + 1) });
    floors.push(row);
  }
  floors.push([{ floor: TOTAL_FLOORS, idx: 0, kind: 'boss', next: [], x: 0.5 }]);
  // wire edges upward: each node connects to 1-2 nearest nodes on the next floor,
  // and every node on the next floor gets at least one incoming edge.
  for (let f = 0; f < floors.length - 1; f++) {
    const cur = floors[f], nxt = floors[f + 1];
    for (const node of cur) {
      const sorted = [...nxt].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].idx);
      if (sorted[1] && rng() < 0.45) node.next.push(sorted[1].idx);
    }
    for (const node of nxt) {
      if (!cur.some((c) => c.next.includes(node.idx))) {
        const nearest = [...cur].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x))[0];
        nearest.next.push(node.idx);
      }
    }
    for (const node of cur) node.next = [...new Set(node.next)].sort((a, b) => a - b);
  }
  return floors;
}

export function reachableNodes(map, pos) {
  if (!pos) return map[0].map((n) => ({ floor: 1, idx: n.idx }));
  const node = map[pos.floor - 1][pos.idx];
  return node.next.map((idx) => ({ floor: pos.floor + 1, idx }));
}
