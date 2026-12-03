import assert from "node:assert/strict";
import test from "node:test";
import { GameEvents, createEventManager } from "../src/client/js/core/eventManager.js";
import { aabbOverlap, findInteractable, resolveCollisions, takeOverlappingCollectible } from "../src/client/js/game/collisionManager.js";
import { createPlayer } from "../src/client/js/game/player.js";

test("event manager delivers named gameplay events", () => {
  const events = createEventManager();
  let payload = null;
  events.on(GameEvents.PLAYER_INTERACT, (detail) => {
    payload = detail;
  });
  events.emit(GameEvents.PLAYER_INTERACT, { target: { id: "relic-lock" } });
  assert.equal(payload.target.id, "relic-lock");
});

test("AABB collision pushes the player out of a solid wall", () => {
  const player = createPlayer({ x: 90, y: 40 });
  player.width = 40;
  player.height = 20;
  player.vx = 20;
  resolveCollisions(player, [{ x: 100, y: 0, w: 40, h: 80 }]);
  assert.equal(aabbOverlap({ x: player.x, y: player.y, w: player.width, h: player.height }, { x: 100, y: 0, w: 40, h: 80 }), false);
  assert.equal(player.vx, 0);
});

test("interactables are found only when the diver is in reach", () => {
  const player = createPlayer({ x: 10, y: 10 });
  const relic = { id: "relic-lock", x: 220, y: 10, w: 40, h: 40 };
  assert.equal(findInteractable(player, [relic]), null);
  player.x = 180;
  assert.equal(findInteractable(player, [relic]).id, "relic-lock");
});

test("swimming through a fragment collectible claims it once", () => {
  const player = createPlayer({ x: 2944, y: 1264 });
  const fragment = { id: "energy-fragment", x: 2944, y: 1264, w: 36, h: 36, active: true };
  assert.equal(takeOverlappingCollectible(player, [fragment]).id, "energy-fragment");
  assert.equal(fragment.active, false);
  assert.equal(takeOverlappingCollectible(player, [fragment]), null);
});
