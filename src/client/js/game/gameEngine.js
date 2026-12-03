import { GameEvents } from "../core/eventManager.js";
import { createCamera, updateCamera } from "./cameraController.js";
import { clampToWorld, findInteractable, resolveCollisions, takeOverlappingCollectible } from "./collisionManager.js";
import { createInputController } from "./inputController.js";
import { updateMovement } from "./movementController.js";
import { createPlayer } from "./player.js";
import { renderWorld } from "./worldRenderer.js";

export function createGameEngine({ canvas, world, events, updateWorld, onTick }) {
  const ctx = canvas.getContext("2d");
  const player = createPlayer(world.spawn);
  const camera = createCamera(canvas.clientWidth, canvas.clientHeight);
  const input = createInputController(window);
  let running = false;
  let paused = false;
  let frame = 0;
  let last = 0;

  function viewSize() {
    return {
      width: canvas.clientWidth || window.innerWidth,
      height: canvas.clientHeight || window.innerHeight,
    };
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { width, height } = viewSize();
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    camera.viewWidth = width;
    camera.viewHeight = height;
  }

  function tick(now) {
    if (!running) {
      return;
    }

    frame = requestAnimationFrame(tick);
    const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
    last = now;

    if (!paused) {
      updateMovement(player, input, dt);
      resolveCollisions(player, world.solids);
      clampToWorld(player, world);
      updateCamera(camera, player, world);
      updateWorld?.(world, dt);

      if (player.moving !== player.wasMoving) {
        events.emit(GameEvents.PLAYER_MOVE, {
          x: player.x,
          y: player.y,
          moving: player.moving,
        });
        player.wasMoving = player.moving;
      }

      const collected = takeOverlappingCollectible(player, world.collectibles);
      if (collected) {
        events.emit(GameEvents.TREASURE_DISCOVERED, { target: collected });
      }

      if (input.wasPressed("KeyE") || input.wasPressed("Enter") || input.wasPressed("Space")) {
        tryInteract();
      }

      onTick?.(dt, player);
    }

    input.clearPressed();
    const { width, height } = viewSize();
    renderWorld(ctx, {
      world,
      player,
      camera,
      viewWidth: width,
      viewHeight: height,
    });
  }

  function respawn() {
    player.x = world.spawn.x;
    player.y = world.spawn.y;
    player.vx = 0;
    player.vy = 0;
  }

  function tryInteract() {
    const target = findInteractable(player, world.interactables);
    if (target) {
      events.emit(GameEvents.PLAYER_INTERACT, { target });
    }
  }

  function start() {
    if (running) {
      return;
    }
    running = true;
    paused = false;
    last = performance.now();
    resize();
    events.emit(GameEvents.START_GAME, { missionId: world.id });
    events.emit(GameEvents.MISSION_STARTED, { missionId: world.id, name: world.name });
    frame = requestAnimationFrame(tick);
  }

  function pause() {
    if (!running || paused) {
      return;
    }
    paused = true;
    events.emit(GameEvents.GAME_PAUSED);
  }

  function resume() {
    if (!running || !paused) {
      return;
    }
    paused = false;
    last = performance.now();
    events.emit(GameEvents.GAME_RESUMED);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(frame);
    input.destroy();
    window.removeEventListener("resize", resize);
  }

  window.addEventListener("resize", resize);

  return {
    start,
    pause,
    resume,
    stop,
    resize,
    isPaused: () => paused,
    getPlayer: () => player,
    getWorld: () => world,
    getNearbyInteractable: () => findInteractable(player, world.interactables),
    setVirtual: input.setVirtual,
    tryInteract,
    respawn,
  };
}
