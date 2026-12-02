// Keyboard + mouse input. The canvas is the play field; the mouse steers the
// submarine toward the pointer, and the keyboard steers with arrows/WASD.
// Firing is automatic, so both control schemes are complete on their own.

export function createInput(canvas) {
  const keys = new Set();
  const mouse = { x: null, y: null, active: false, down: false };
  const pressed = new Set(); // edge-triggered keys, consumed by the game loop

  function onKeyDown(e) {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
      e.preventDefault();
    }
    if (!keys.has(k)) pressed.add(k);
    keys.add(k);
  }
  function onKeyUp(e) {
    keys.delete(e.key.toLowerCase());
  }
  function onMouseMove(e) {
    const r = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - r.left) / r.width) * canvas.width;
    mouse.y = ((e.clientY - r.top) / r.height) * canvas.height;
    mouse.active = true;
  }
  function onMouseDown(e) {
    onMouseMove(e);
    mouse.down = true;
  }
  function onMouseUp() {
    mouse.down = false;
  }
  function onBlur() {
    keys.clear();
    mouse.down = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);

  return {
    keys,
    mouse,
    /** True once when the key was pressed since the last call. */
    wasPressed(k) {
      const hit = pressed.has(k.toLowerCase());
      if (hit) pressed.delete(k.toLowerCase());
      return hit;
    },
    /** Steering vector from keyboard: -1..1 on each axis. */
    steer() {
      let x = 0;
      let y = 0;
      if (keys.has('arrowleft') || keys.has('a')) x -= 1;
      if (keys.has('arrowright') || keys.has('d')) x += 1;
      if (keys.has('arrowup') || keys.has('w')) y -= 1;
      if (keys.has('arrowdown') || keys.has('s')) y += 1;
      return { x, y, keyboard: x !== 0 || y !== 0 };
    },
    /** Drain all edge presses (called each frame after the game reads them). */
    endFrame() {
      pressed.clear();
    },
  };
}
