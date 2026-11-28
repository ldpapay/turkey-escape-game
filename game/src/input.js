// Keyboard and pointer input. Held keys steer nothing here — the turkey
// runs on its own — so every press is a one-shot action: jump, slide, dash,
// confirm or pause. Number keys answer the farmer's decision (1 shelter,
// 2 press on), pick a mode on the title screen (1 career, 2 endless,
// 3 daily dash) and buy upgrades in the shop (1–9, 0, Q, E for 12 refits).
// H hides in a haystack. Actions are queued as bit flags and taken once by
// the loop, so a press between two frames is never lost and never counted twice.
export const ACTION_JUMP = 1;
export const ACTION_SLIDE = 2;
export const ACTION_DASH = 4;
export const ACTION_CONFIRM = 8;
export const ACTION_PAUSE = 16;
export const ACTION_MUTE = 32;
export const ACTION_SHELTER = 64;
export const ACTION_PRESSON = 128;
export const ACTION_BUY = 256;
export const ACTION_HIDE = 512;

const JUMP = new Set(['Space', 'ArrowUp', 'KeyW']);
const SLIDE = new Set(['ArrowDown', 'KeyS']);
const DASH = new Set(['ShiftLeft', 'ShiftRight', 'KeyX']);
const CONFIRM = new Set(['Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);
const MUTE = new Set(['KeyM']);

export function createInput(target) {
  let actions = 0;
  let buyKey = '';

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (JUMP.has(event.code)) actions |= ACTION_JUMP | ACTION_CONFIRM;
    else if (SLIDE.has(event.code)) actions |= ACTION_SLIDE;
    else if (DASH.has(event.code)) actions |= ACTION_DASH;
    else if (CONFIRM.has(event.code)) actions |= ACTION_CONFIRM;
    else if (PAUSE.has(event.code)) actions |= ACTION_PAUSE;
    else if (MUTE.has(event.code)) actions |= ACTION_MUTE;
    else if (event.code === 'Digit1') { actions |= ACTION_SHELTER | ACTION_BUY; buyKey = '1'; }
    else if (event.code === 'Digit2') { actions |= ACTION_PRESSON | ACTION_BUY; buyKey = '2'; }
    else if (event.code === 'Digit3') { actions |= ACTION_BUY; buyKey = '3'; }
    else if (event.code === 'Digit4') { actions |= ACTION_BUY; buyKey = '4'; }
    else if (event.code === 'Digit5') { actions |= ACTION_BUY; buyKey = '5'; }
    else if (event.code === 'Digit6') { actions |= ACTION_BUY; buyKey = '6'; }
    else if (event.code === 'Digit7') { actions |= ACTION_BUY; buyKey = '7'; }
    else if (event.code === 'Digit8') { actions |= ACTION_BUY; buyKey = '8'; }
    else if (event.code === 'Digit9') { actions |= ACTION_BUY; buyKey = '9'; }
    else if (event.code === 'Digit0') { actions |= ACTION_BUY; buyKey = '0'; }
    else if (event.code === 'KeyQ') { actions |= ACTION_BUY; buyKey = 'q'; }
    else if (event.code === 'KeyE') { actions |= ACTION_BUY; buyKey = 'e'; }
    else if (event.code === 'KeyH') { actions |= ACTION_HIDE; }
    else return;
    event.preventDefault();
  });

  // A click or tap is a jump on the title and end screens it confirms, and
  // a jump while running: the whole game plays on one button.
  target.addEventListener('pointerdown', () => {
    actions |= ACTION_JUMP | ACTION_CONFIRM;
  });

  return {
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** The number key pressed with the last ACTION_BUY, or ''. */
    takeBuyKey() {
      const key = buyKey;
      buyKey = '';
      return key;
    },
  };
}
