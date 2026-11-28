// Gobble Run v2 — the farm radio. Mabel the hen reports from the coop,
// and her lines tell the player what is coming next: the storm, the
// farmer's mood, the decision, the shop. One line at a time, timed out.
import { RADIO_SPEAKER } from './config.js';

export const RADIO_LINES = {
  start: 'Mabel here — the farmer is sharpening the carving knife. RUN, bird!',
  stage: [
    'Mabel: You made the Cornfield! The traps snap shut, watch the ground.',
    'Mabel: Barn ahead — the dog is loose and the knives hang low.',
    'Mabel: Orchard now. Nets overhead, slide low and keep moving!',
    'Mabel: Cellar is dark and the gravy is everywhere. Mind your feet!',
    'Mabel: Kitchen! The oven is hot and the rolling pins are rolling.',
    'Mabel: Pantry — last larder before the woods. Hold on, bird!',
    'Mabel: The Woods! Freedom smells like pine. Run for it!',
  ],
  stormWarn: 'Mabel: Storm front coming in 12 seconds — rain, wind, lightning!',
  stormArrive: 'Mabel: The storm is HERE. Gusts will push you — lean into it!',
  decision: 'Mabel: Fork in the road! Shelter in the barn, or press on to the woods?',
  farmerClose: 'Mabel: He is RIGHT behind you! Corn! Grab corn, push him back!',
  lowLives: 'Mabel: One life left, bird. Pie mends feathers — find one!',
  shop: 'Mabel: Stage clear! Spend your corn — wings, armour, boots, magnet!',
  escaped: 'Mabel: YOU DID IT! No turkey on the table tonight. Gobble gobble!',
  caught: 'Mabel: Oh no… the oven was already warm. Rest in peas, brave bird.',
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
