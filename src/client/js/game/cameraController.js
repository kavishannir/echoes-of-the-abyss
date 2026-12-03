export function createCamera(viewWidth, viewHeight) {
  return {
    x: 0,
    y: 0,
    viewWidth,
    viewHeight,
  };
}

export function updateCamera(camera, player, world) {
  const targetX = player.x + player.width / 2 - camera.viewWidth / 2;
  const targetY = player.y + player.height / 2 - camera.viewHeight / 2;
  camera.x += (targetX - camera.x) * 0.08;
  camera.y += (targetY - camera.y) * 0.08;
  camera.x = Math.max(0, Math.min(world.width - camera.viewWidth, camera.x));
  camera.y = Math.max(0, Math.min(world.height - camera.viewHeight, camera.y));
}
