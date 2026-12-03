const ACCELERATION = 1400;
const MAX_SPEED = 360;
const DRAG = 6.2;

export function updateMovement(player, input, dt) {
  const axis = input.axis();
  player.vx += axis.x * ACCELERATION * dt;
  player.vy += axis.y * ACCELERATION * dt;
  player.vx -= player.vx * DRAG * dt;
  player.vy -= player.vy * DRAG * dt;

  const speed = Math.hypot(player.vx, player.vy);
  if (speed > MAX_SPEED) {
    player.vx = (player.vx / speed) * MAX_SPEED;
    player.vy = (player.vy / speed) * MAX_SPEED;
  }

  player.x += player.vx * dt;
  player.y += player.vy * dt;
  player.moving = speed > 18;
  player.bob += dt * (player.moving ? 10 : 3);

  if (axis.x > 0.1) {
    player.facing = 1;
  } else if (axis.x < -0.1) {
    player.facing = -1;
  }
}
