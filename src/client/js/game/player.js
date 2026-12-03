export function createPlayer(spawn) {
  return {
    x: spawn.x,
    y: spawn.y,
    width: 46,
    height: 28,
    vx: 0,
    vy: 0,
    facing: 1,
    moving: false,
    wasMoving: false,
    bob: 0,
  };
}

export function playerBounds(player) {
  return {
    x: player.x,
    y: player.y,
    w: player.width,
    h: player.height,
  };
}
