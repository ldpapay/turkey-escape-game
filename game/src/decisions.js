// Gobble Run v3 — the three fork-in-the-road decisions (dialogue-systems
// skill: a graph of nodes, choices branch, costs sit on the choice, never
// on a node the player can revisit). Each node is data, not code: where it
// is offered, who asks, the question, and two choices with their price and
// payoff. world.js applies the chosen effect once, on the transition, and
// records which choice was made so later radio lines can refer to it.
// Mabel asks all three on the hen radio; Amos and Grandma Rose answer.
export const DECISIONS = [
  {
    id: 'barn-fork',
    atMetres: 300,
    asker: 'MABEL — HEN RADIO',
    title: 'FORK IN THE ROAD — THE BARN',
    question: 'The storm is coming. Shelter in the barn, or press on to the woods?',
    options: [
      { key: '1', id: 'shelter', label: 'SHELTER IN BARN', desc: '+60 farmer gap, storm +20s, run −15% speed 8s' },
      { key: '2', id: 'press-on', label: 'PRESS ON TO WOODS', desc: '+150 pts, storm −10s, farmer −20 gap' },
    ],
  },
  {
    id: 'river-ford',
    atMetres: 900,
    asker: 'MABEL — HEN RADIO',
    title: 'THE RIVER — FORD OR BRIDGE?',
    question: 'The creek is up after the rain. Ford it fast, or cross the old bridge?',
    options: [
      { key: '1', id: 'ford', label: 'FORD THE RIVER', desc: '+100 pts, farmer −30 gap, wet wings: jump −10% 10s' },
      { key: '2', id: 'bridge', label: 'TAKE THE BRIDGE', desc: 'Safe +40 farmer gap, dinner clock +20s, no bonus' },
    ],
  },
  {
    id: 'haystack-hide',
    atMetres: 1500,
    asker: 'GRANDMA ROSE — FROM THE KITCHEN WINDOW',
    title: 'LAST COVER — HIDE OR SPRINT?',
    question: 'Pardon Pines is 300m away. Hide in the haystack, or sprint the last field?',
    options: [
      { key: '1', id: 'hide', label: 'HIDE IN THE HAYSTACK', desc: '+80 farmer gap, hidden 3s, −10s dinner clock' },
      { key: '2', id: 'sprint', label: 'SPRINT FOR THE PINES', desc: '+200 pts, farmer −30 gap, storm gust +40' },
    ],
  },
];

/** The decision node offered at or after `distance`, not yet offered. */
export function decisionAt(distance, offeredIds) {
  for (const node of DECISIONS) {
    if (distance >= node.atMetres && !offeredIds[node.id]) return node;
  }
  return null;
}
