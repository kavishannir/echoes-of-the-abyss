const KEY_ALIASES = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  KeyW: "up",
  KeyA: "left",
  KeyS: "down",
  KeyD: "right",
};

export function createInputController(element = window) {
  const held = new Set();
  const pressed = new Set();
  const virtual = {
    up: false,
    down: false,
    left: false,
    right: false,
  };

  function onKeyDown(event) {
    if (event.repeat) {
      return;
    }

    held.add(event.code);
    pressed.add(event.code);
  }

  function onKeyUp(event) {
    held.delete(event.code);
  }

  element.addEventListener("keydown", onKeyDown);
  element.addEventListener("keyup", onKeyUp);

  return {
    axis() {
      let x = 0;
      let y = 0;

      if (held.has("ArrowLeft") || held.has("KeyA") || virtual.left) {
        x -= 1;
      }
      if (held.has("ArrowRight") || held.has("KeyD") || virtual.right) {
        x += 1;
      }
      if (held.has("ArrowUp") || held.has("KeyW") || virtual.up) {
        y -= 1;
      }
      if (held.has("ArrowDown") || held.has("KeyS") || virtual.down) {
        y += 1;
      }

      if (x !== 0 && y !== 0) {
        const length = Math.hypot(x, y);
        x /= length;
        y /= length;
      }

      return { x, y };
    },
    wasPressed(code) {
      return pressed.has(code);
    },
    setVirtual(direction, value) {
      virtual[direction] = Boolean(value);
    },
    clearPressed() {
      pressed.clear();
    },
    destroy() {
      element.removeEventListener("keydown", onKeyDown);
      element.removeEventListener("keyup", onKeyUp);
    },
    aliases: KEY_ALIASES,
  };
}
