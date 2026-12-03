export function aabbOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function resolveCollisions(player, solids) {
  const body = { x: player.x, y: player.y, w: player.width, h: player.height };

  for (const solid of solids) {
    if (!solid.active && solid.active !== undefined) {
      continue;
    }

    if (!aabbOverlap(body, solid)) {
      continue;
    }

    const overlapX = Math.min(body.x + body.w - solid.x, solid.x + solid.w - body.x);
    const overlapY = Math.min(body.y + body.h - solid.y, solid.y + solid.h - body.y);

    if (overlapX < overlapY) {
      if (body.x + body.w / 2 < solid.x + solid.w / 2) {
        player.x -= overlapX;
      } else {
        player.x += overlapX;
      }
      player.vx = 0;
      body.x = player.x;
    } else {
      if (body.y + body.h / 2 < solid.y + solid.h / 2) {
        player.y -= overlapY;
      } else {
        player.y += overlapY;
      }
      player.vy = 0;
      body.y = player.y;
    }
  }
}

export function clampToWorld(player, world) {
  player.x = Math.max(0, Math.min(world.width - player.width, player.x));
  player.y = Math.max(0, Math.min(world.height - player.height, player.y));
}

export function takeOverlappingCollectible(player, collectibles = []) {
  const body = { x: player.x, y: player.y, w: player.width, h: player.height };
  const hit = collectibles.find((item) => item.active !== false && aabbOverlap(body, item));

  if (!hit) {
    return null;
  }

  hit.active = false;
  return hit;
}

export function playerInZone(player, zones = []) {
  const body = { x: player.x, y: player.y, w: player.width, h: player.height };
  return zones.find((zone) => aabbOverlap(body, zone)) || null;
}

export function findInteractable(player, interactables, reach = 28) {
  const body = {
    x: player.x - reach,
    y: player.y - reach,
    w: player.width + reach * 2,
    h: player.height + reach * 2,
  };

  return interactables.find((item) => item.active !== false && aabbOverlap(body, item)) || null;
}
