// Gobble Run v3 — the farm radio and the Thanksgiving dinner table.
// Three voices, not one: Mabel the hen reports from the coop, Amos
// McGraw the farmer shouts from behind the turkey, and Grandma Rose
// calls the dinner from the kitchen window — dinner is at 18:00 on
// Thursday 26 November 2026, and the turkey, Bramble, is the main course
// unless he reaches Pardon Pines. Lines tell the player what is coming
// next: the storm, the farmer's mood, each decision, the shop. One line
// at a time, timed out. The decision nodes themselves live in
// decisions.js as a branching graph; this file only holds the voices.
import { RADIO_SPEAKER } from './config.js';

export const RADIO_LINES = {
  start: 'Mabel here — Amos is sharpening the carving knife. RUN, Bramble!',
  stage: [
    'Mabel: You made the Cornfield! The traps snap shut, watch the ground.',
    'Mabel: Barn ahead — the dog is loose, the cat is out, knives hang low.',
    'Mabel: Orchard now. Nets overhead, apples falling — slide low!',
    'Mabel: Cellar is dark and the gravy is everywhere. Mind your feet!',
    'Mabel: Kitchen! The oven is hot, the pot is boiling, pins are rolling.',
    'Mabel: Pantry — last larder before the river. Hold on, bird!',
    'Amos: I can hear you splashing, bird! The river will not save you!',
    'Mabel: Pumpkin Patch! Pumpkins everywhere — jump them, do not eat them!',
    'Grandma Rose: The smokehouse smells lovely, dear. Dinner at six!',
    'Mabel: The Woods! Freedom smells like pine. Hide or sprint — choose!',
    'Mabel: Pardon Pines! The gate is open, Bramble. RUN FOR IT!',
  ],
  stormWarn: 'Mabel: Storm front coming in 12 seconds — rain, wind, lightning!',
  stormArrive: 'Mabel: The storm is HERE. Gusts will push you — lean into it!',
  stormSecond: 'Mabel: Second front! Faster lightning — the sky is angry, bird!',
  decision: 'Mabel: Fork in the road! Shelter in the barn, or press on to the woods?',
  decisionRiver: 'Mabel: The river is up! Ford it fast, or take the old bridge?',
  decisionHide: 'Grandma Rose: Hide in the haystack, dear — or sprint for the pines?',
  farmerClose: 'Amos: I can almost touch your tail feathers, bird! Come back here!',
  farmerTired: 'Mabel: Amos is winded! He is bent double — now is your chance!',
  lowLives: 'Mabel: One life left, bird. Pie mends feathers — find one!',
  shop: 'Mabel: Stage clear! Spend your corn — wings, armour, boots, magnet!',
  hide: 'Mabel: Hidden! Amos ran straight past the haystack. Clever bird!',
  combo: 'Mabel: Look at that combo! Keep the corn coming, Bramble!',
  escaped: 'Mabel: YOU DID IT! No turkey on the table tonight. Gobble gobble!',
  caught: 'Mabel: Oh no… the oven was already warm. Rest in peas, brave bird.',
  amosCaught: 'Amos: Gotcha, Bramble! Grandma Rose, set the table — dinner is served!',
};

export function createRadio() {
  return { speaker: RADIO_SPEAKER, text: RADIO_LINES.start, until: 6, queue: [] };
}

/** Show a radio line for `seconds`. */
export function sayRadio(radio, text, time, seconds) {
  radio.text = text;
  radio.until = time + (seconds || 5);
}

/** The line currently on air, or '' once it has timed out. */
export function radioNow(radio, time) {
  return time <= radio.until ? radio.text : '';
}
