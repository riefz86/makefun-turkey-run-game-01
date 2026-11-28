// Keyboard and mouse input, read every frame. The game is played with
// arrows or WASD to run, Space (or W / Up) to jump, S (or Down) to crouch
// and hide in a bush, P to pause, M to mute, Enter to confirm a menu,
// R to run again. Mouse clicks hit the on-screen menu buttons.

export const ACTION_JUMP = 'jump';
export const ACTION_LEFT = 'left';
export const ACTION_RIGHT = 'right';
export const ACTION_HIDE = 'hide';
export const ACTION_PAUSE = 'pause';
export const ACTION_MUTE = 'mute';
export const ACTION_CONFIRM = 'confirm';
export const ACTION_RESTART = 'restart';

const KEY_BINDINGS = {
  ArrowLeft: ACTION_LEFT,
  KeyA: ACTION_LEFT,
  ArrowRight: ACTION_RIGHT,
  KeyD: ACTION_RIGHT,
  ArrowUp: ACTION_JUMP,
  KeyW: ACTION_JUMP,
  Space: ACTION_JUMP,
  ArrowDown: ACTION_HIDE,
  KeyS: ACTION_HIDE,
  KeyP: ACTION_PAUSE,
  Escape: ACTION_PAUSE,
  KeyM: ACTION_MUTE,
  Enter: ACTION_CONFIRM,
  KeyR: ACTION_RESTART,
};

export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  const clicks = [];
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

  // The canvas is letterboxed to its 960x540 logical size; translate a
  // real click into logical coordinates so buttons hit where they look.
  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    scale = Math.min(rect.width / 960, rect.height / 540);
    offsetX = (rect.width - 960 * scale) / 2;
    offsetY = (rect.height - 540 * scale) / 2;
    return {
      x: (clientX - rect.left - offsetX) / scale,
      y: (clientY - rect.top - offsetY) / scale,
    };
  }

  function onKeyDown(event) {
    const action = KEY_BINDINGS[event.code];
    if (!action) return;
    if (event.code === 'Space' || event.code.startsWith('Arrow')) event.preventDefault();
    if (!event.repeat) pressed.add(action);
    held.add(action);
  }

  function onKeyUp(event) {
    const action = KEY_BINDINGS[event.code];
    if (action) held.delete(action);
  }

  function onPointerDown(event) {
    clicks.push(toLogical(event.clientX, event.clientY));
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    // True while the key is held down.
    isHeld(action) {
      return held.has(action);
    },
    // True once, on the frame the key went down. Cleared by endFrame().
    wasPressed(action) {
      return pressed.has(action);
    },
    // Clicks since the last frame, in logical canvas coordinates.
    takeClicks() {
      return clicks.splice(0, clicks.length);
    },
    endFrame() {
      pressed.clear();
    },
  };
}
