// Keyboard and pointer input. Held keys steer nothing here — the turkey
// runs on its own — so every press is a one-shot action: jump, slide, dash,
// confirm or pause. Actions are queued as bit flags and taken once by the
// loop, so a press between two frames is never lost and never counted twice.
export const ACTION_JUMP = 1;
export const ACTION_SLIDE = 2;
export const ACTION_DASH = 4;
export const ACTION_CONFIRM = 8;
export const ACTION_PAUSE = 16;
export const ACTION_MUTE = 32;

const JUMP = new Set(['Space', 'ArrowUp', 'KeyW']);
const SLIDE = new Set(['ArrowDown', 'KeyS']);
const DASH = new Set(['ShiftLeft', 'ShiftRight', 'KeyX']);
const CONFIRM = new Set(['Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);
const MUTE = new Set(['KeyM']);

export function createInput(target) {
  let actions = 0;

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (JUMP.has(event.code)) actions |= ACTION_JUMP | ACTION_CONFIRM;
    else if (SLIDE.has(event.code)) actions |= ACTION_SLIDE;
    else if (DASH.has(event.code)) actions |= ACTION_DASH;
    else if (CONFIRM.has(event.code)) actions |= ACTION_CONFIRM;
    else if (PAUSE.has(event.code)) actions |= ACTION_PAUSE;
    else if (MUTE.has(event.code)) actions |= ACTION_MUTE;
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
  };
}
