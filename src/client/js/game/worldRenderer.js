function visible(camera, x, y, w = 0, h = 0, pad = 220) {
  return x + w > camera.x - pad && x < camera.x + camera.viewWidth + pad && y + h > camera.y - pad && y < camera.y + camera.viewHeight + pad;
}

function drawKelp(ctx, kelp, time) {
  const sway = Math.sin(time * 1.4 + kelp.x * 0.01) * 28;
  for (let strand = 0; strand < 3; strand += 1) {
    ctx.beginPath();
    ctx.strokeStyle = strand === 1 ? "#0f766e" : "#115e59";
    ctx.lineWidth = 5 - strand;
    ctx.moveTo(kelp.x + strand * 7, 1960);
    ctx.quadraticCurveTo(
      kelp.x + sway + strand * 10,
      1960 - kelp.h * 0.55,
      kelp.x + sway * 0.45 + strand * 4,
      1960 - kelp.h - strand * 12,
    );
    ctx.stroke();
  }
}

function drawRock(ctx, rock) {
  const { x, y, w, h } = rock;
  const cx = x + w * 0.5;
  const cy = y + h * 0.62;
  ctx.fillStyle = "#1c1917";
  ctx.beginPath();
  ctx.ellipse(cx, cy, w * 0.58, h * 0.46, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#292524";
  ctx.beginPath();
  ctx.ellipse(x + w * 0.38, y + h * 0.38, w * 0.42, h * 0.34, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#44403c";
  ctx.beginPath();
  ctx.ellipse(x + w * 0.62, y + h * 0.5, w * 0.28, h * 0.22, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(45, 212, 191, 0.16)";
  ctx.beginPath();
  ctx.ellipse(x + w * 0.32, y + h * 0.28, w * 0.16, h * 0.08, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(251, 113, 133, 0.18)";
  ctx.beginPath();
  ctx.arc(x + w * 0.7, y + h * 0.42, 7, 0, Math.PI * 2);
  ctx.fill();
}

function drawTempleBlock(ctx, block) {
  const { x, y, w, h } = block;
  const stone = ctx.createLinearGradient(x, y, x + w, y + h);
  stone.addColorStop(0, "#334155");
  stone.addColorStop(0.5, "#1e293b");
  stone.addColorStop(1, "#0f172a");
  ctx.fillStyle = stone;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "rgba(125, 211, 252, 0.12)";
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 6, y + 6, Math.max(8, w - 12), Math.max(8, h - 12));
  ctx.fillStyle = "rgba(250, 204, 21, 0.12)";
  for (let gy = y + 24; gy < y + h - 20; gy += 48) {
    ctx.fillRect(x + 14, gy, Math.max(10, w - 28), 3);
  }
}

function drawTemple(ctx, world, camera) {
  if (world.theme) {
    for (const solid of world.solids) {
      if (solid.kind === "temple" && solid.active !== false && visible(camera, solid.x, solid.y, solid.w, solid.h)) {
        drawTempleBlock(ctx, solid);
      }
    }
    return;
  }

  const doorX = 2680;
  const doorY = 910;

  for (const solid of world.solids) {
    if (solid.kind === "temple" && solid.active !== false && visible(camera, solid.x, solid.y, solid.w, solid.h)) {
      drawTempleBlock(ctx, solid);
    }
  }

  ctx.fillStyle = "#cbd5e1";
  ctx.font = "700 22px Segoe UI, sans-serif";
  ctx.fillText("FORGOTTEN", 2368, 1128);
  ctx.fillStyle = "#f4d58d";
  ctx.font = "600 14px Segoe UI, sans-serif";
  ctx.fillText("ENTRANCE", 2390, 1152);

  ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
  ctx.fillRect(2628, 900, 28, 650);
  ctx.fillRect(2788, 900, 28, 650);
  ctx.fillStyle = "rgba(103, 232, 249, 0.35)";
  ctx.fillRect(2634, 980, 8, 80);
  ctx.fillRect(2800, 980, 8, 80);

  if (world.doorOpen) {
    const glow = ctx.createRadialGradient(2960, 1280, 20, 2960, 1280, 360);
    glow.addColorStop(0, "rgba(250, 204, 21, 0.5)");
    glow.addColorStop(0.35, "rgba(45, 212, 191, 0.22)");
    glow.addColorStop(1, "rgba(8, 47, 73, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(2680, 910, 520, 640);

    ctx.fillStyle = "rgba(15, 23, 42, 0.62)";
    ctx.fillRect(2810, 1460, 360, 80);
    ctx.fillStyle = "rgba(250, 204, 21, 0.28)";
    ctx.fillRect(2938, 1446, 90, 16);

    ctx.strokeStyle = "rgba(165, 243, 252, 0.85)";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(doorX, doorY + 630);
    ctx.lineTo(doorX, doorY + 70);
    ctx.quadraticCurveTo(doorX + 60, doorY - 10, doorX + 120, doorY + 70);
    ctx.lineTo(doorX + 120, doorY + 630);
    ctx.stroke();
  } else {
    const door = ctx.createLinearGradient(doorX, doorY, doorX + 120, doorY);
    door.addColorStop(0, "#0f172a");
    door.addColorStop(0.5, "#155e75");
    door.addColorStop(1, "#0f172a");
    ctx.fillStyle = door;
    ctx.fillRect(doorX, doorY, 120, 630);
    ctx.shadowColor = "#67e8f9";
    ctx.shadowBlur = 22;
    ctx.fillStyle = "#f43f5e";
    ctx.beginPath();
    ctx.moveTo(doorX + 60, doorY + 268);
    ctx.bezierCurveTo(doorX + 38, doorY + 248, doorX + 28, doorY + 288, doorX + 60, doorY + 312);
    ctx.bezierCurveTo(doorX + 92, doorY + 288, doorX + 82, doorY + 248, doorX + 60, doorY + 268);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
}

function drawTablet(ctx, item, time) {
  ctx.fillStyle = "#94a3b8";
  ctx.beginPath();
  ctx.roundRect(item.x, item.y, item.w, item.h, 8);
  ctx.fill();
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(item.x + 12, item.y + 14, item.w - 24, 6);
  ctx.fillRect(item.x + 18, item.y + 28, item.w - 36, 6);
  ctx.fillRect(item.x + 16, item.y + 42, item.w - 40, 6);
  ctx.fillStyle = `rgba(250, 204, 21, ${0.35 + Math.sin(time * 3) * 0.2})`;
  ctx.fillRect(item.x + 8, item.y + 8, 8, item.h - 16);
}

function drawLock(ctx, item, time) {
  const pulse = 0.45 + Math.sin(time * 4) * 0.2;
  ctx.shadowColor = "#f43f5e";
  ctx.shadowBlur = 24;
  ctx.fillStyle = "#334155";
  ctx.beginPath();
  ctx.roundRect(item.x, item.y, item.w, item.h, 16);
  ctx.fill();
  ctx.fillStyle = `rgba(244, 63, 94, ${pulse})`;
  ctx.beginPath();
  ctx.moveTo(item.x + item.w / 2, item.y + 54);
  ctx.bezierCurveTo(item.x + 28, item.y + 28, item.x + 18, item.y + 88, item.x + item.w / 2, item.y + 118);
  ctx.bezierCurveTo(item.x + item.w - 18, item.y + 88, item.x + item.w - 28, item.y + 28, item.x + item.w / 2, item.y + 54);
  ctx.fill();
  ctx.shadowBlur = 0;
}

function drawFragment(ctx, fragment, time) {
  const cx = fragment.x + fragment.w / 2;
  const cy = fragment.y + fragment.h / 2;
  const pulse = 16 + Math.sin(time * 3.2) * 5;
  ctx.shadowColor = "#fde68a";
  ctx.shadowBlur = 36;
  ctx.fillStyle = "rgba(250, 204, 21, 0.18)";
  ctx.beginPath();
  ctx.arc(cx, cy, pulse * 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#facc15";
  ctx.beginPath();
  ctx.moveTo(cx, cy - pulse);
  ctx.lineTo(cx + pulse * 0.7, cy);
  ctx.lineTo(cx, cy + pulse);
  ctx.lineTo(cx - pulse * 0.7, cy);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#fff7ed";
  ctx.beginPath();
  ctx.arc(cx, cy, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
}

function drawJelly(ctx, jelly, time) {
  const y = jelly.y + Math.sin(time * 1.2 + jelly.phase) * 18;
  ctx.save();
  ctx.translate(jelly.x, y);
  ctx.fillStyle = "rgba(244, 114, 182, 0.35)";
  ctx.beginPath();
  ctx.ellipse(0, 0, jelly.size, jelly.size * 0.7, 0, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = "rgba(253, 186, 116, 0.45)";
  ctx.lineWidth = 1.5;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 4, 2);
    ctx.quadraticCurveTo(i * 6, 18 + Math.sin(time * 3 + i) * 4, i * 3, 34);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFish(ctx, fish) {
  ctx.save();
  ctx.translate(fish.x, fish.y);
  ctx.scale(fish.speed >= 0 ? 1 : -1, 1);
  ctx.shadowColor = fish.color;
  ctx.shadowBlur = 12;
  ctx.fillStyle = fish.color;
  ctx.beginPath();
  ctx.ellipse(0, 0, fish.size, fish.size * 0.48, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-fish.size, 0);
  ctx.lineTo(-fish.size - 9, -7);
  ctx.lineTo(-fish.size - 9, 7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.beginPath();
  ctx.ellipse(2, -2, fish.size * 0.35, fish.size * 0.16, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#03111f";
  ctx.beginPath();
  ctx.arc(fish.size * 0.45, -1, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDiver(ctx, player) {
  const cx = player.x + player.width / 2;
  const cy = player.y + player.height / 2 + Math.sin(player.bob) * 2.2;
  const kick = Math.sin(player.bob * 2.4) * (player.moving ? 11 : 5);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(player.facing * 1.55, 1.55);

  if (player.moving) {
    ctx.fillStyle = "rgba(186, 230, 253, 0.35)";
    ctx.beginPath();
    ctx.arc(-10, -22, 3.2, 0, Math.PI * 2);
    ctx.arc(-6, -30, 2.4, 0, Math.PI * 2);
    ctx.arc(-12, -38, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "#115e59";
  ctx.beginPath();
  ctx.ellipse(-14, -2, 7, 5, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-18, -8, 8, 14);

  ctx.fillStyle = "#0e7490";
  ctx.beginPath();
  ctx.ellipse(-2, 4, 10, 13, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#67e8f9";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-6, -4);
  ctx.lineTo(8, -1);
  ctx.stroke();

  ctx.fillStyle = "#e2e8f0";
  ctx.beginPath();
  ctx.arc(10, -8, 9, 0, Math.PI * 2);
  ctx.fill();
  const visor = ctx.createLinearGradient(6, -14, 16, 0);
  visor.addColorStop(0, "#a5f3fc");
  visor.addColorStop(1, "#155e75");
  ctx.fillStyle = visor;
  ctx.beginPath();
  ctx.ellipse(12, -7, 6, 5.2, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.65)";
  ctx.beginPath();
  ctx.ellipse(10, -9, 2, 1.2, -0.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#5eead4";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(6, 2);
  ctx.lineTo(14, 8);
  ctx.stroke();

  ctx.fillStyle = "#134e4a";
  ctx.beginPath();
  ctx.ellipse(-16, 14 + kick * 0.12, 11, 4, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-10, 16 - kick * 0.12, 11, 4, 0.15, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawExpedition(ctx, world, camera) {
  for (const vent of world.hazards || []) {
    if (!visible(camera, vent.x, vent.y, vent.w, vent.h)) {
      continue;
    }
    ctx.fillStyle = "rgba(251, 113, 133, 0.28)";
    ctx.fillRect(vent.x, vent.y, vent.w, vent.h);
    ctx.fillStyle = "rgba(254, 202, 202, 0.7)";
    ctx.beginPath();
    ctx.arc(vent.x + vent.w / 2, vent.y + 20 + (world.time * 40) % vent.h, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const item of world.interactables || []) {
    if (item.active === false || !visible(camera, item.x, item.y, item.w, item.h)) {
      continue;
    }
    if (item.kind === "creature") {
      ctx.fillStyle = "#f472b6";
      ctx.beginPath();
      ctx.ellipse(item.x + 40, item.y + 36, 36, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fb7185";
      ctx.beginPath();
      ctx.moveTo(item.x + 70, item.y + 36);
      ctx.lineTo(item.x + 110, item.y + 16);
      ctx.lineTo(item.x + 110, item.y + 56);
      ctx.closePath();
      ctx.fill();
    }
    if (item.kind === "fish-lock") {
      ctx.fillStyle = "#155e75";
      ctx.fillRect(item.x, item.y, item.w, item.h);
      ctx.fillStyle = "#67e8f9";
      ctx.beginPath();
      ctx.ellipse(item.x + item.w / 2, item.y + item.h / 2, 28, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (item.kind === "generator") {
      ctx.fillStyle = item.activated ? "#facc15" : "#334155";
      ctx.fillRect(item.x, item.y, item.w, item.h);
      ctx.fillStyle = item.activated ? "#fef3c7" : "#0f172a";
      ctx.beginPath();
      ctx.arc(item.x + item.w / 2, item.y + 36, 16, 0, Math.PI * 2);
      ctx.fill();
    }
    if (item.kind === "heart-lock") {
      drawLock(ctx, item, world.time);
    }
    if (item.kind === "tablet") {
      drawTablet(ctx, item, world.time);
    }
  }

  for (const chest of world.collectibles || []) {
    if (chest.id !== "reef-chest" || chest.active === false) {
      continue;
    }
    ctx.fillStyle = "#b45309";
    ctx.fillRect(chest.x, chest.y, chest.w, chest.h);
    ctx.fillStyle = "#facc15";
    ctx.fillRect(chest.x, chest.y + 14, chest.w, 6);
  }
}

function drawSand(ctx, world) {
  const sand = ctx.createLinearGradient(0, 1880, 0, world.height);
  sand.addColorStop(0, "rgba(120, 53, 15, 0)");
  sand.addColorStop(0.18, "#78350f");
  sand.addColorStop(1, "#1c1917");
  ctx.fillStyle = sand;
  ctx.beginPath();
  ctx.moveTo(0, 1960);
  for (let x = 0; x <= world.width; x += 80) {
    ctx.quadraticCurveTo(x + 40, 1928 + ((x / 80) % 2) * 18, x + 80, 1960);
  }
  ctx.lineTo(world.width, world.height);
  ctx.lineTo(0, world.height);
  ctx.closePath();
  ctx.fill();
}

function drawBubbles(ctx, world, camera) {
  ctx.strokeStyle = "rgba(186, 230, 253, 0.28)";
  ctx.fillStyle = "rgba(165, 243, 252, 0.08)";
  for (let i = 0; i < 42; i += 1) {
    const x = ((i * 167 + world.time * 18) % world.width);
    const y = (world.height - ((world.time * 46 + i * 73) % world.height));
    if (!visible(camera, x, y, 8, 8)) {
      continue;
    }
    const r = 2 + (i % 5);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

export function renderWorld(ctx, { world, player, camera, viewWidth, viewHeight }) {
  ctx.clearRect(0, 0, viewWidth, viewHeight);
  ctx.save();
  ctx.translate(-camera.x, -camera.y);

  const palette = {
    reef: ["#0f766e", "#115e59", "#083344", "#020617"],
    chamber: ["#3730a3", "#1e1b4b", "#111827", "#020617"],
    core: ["#9a3412", "#431407", "#1c1917", "#020617"],
    reactor: ["#991b1b", "#450a0a", "#111827", "#020617"],
  }[world.theme] || ["#155e75", "#0e4a5c", "#082f49", "#020617"];
  const sky = ctx.createLinearGradient(0, 0, 0, world.height);
  sky.addColorStop(0, palette[0]);
  sky.addColorStop(0.22, palette[1]);
  sky.addColorStop(0.55, palette[2]);
  sky.addColorStop(1, palette[3]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, world.width, world.height);

  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 4; i += 1) {
    const x = camera.x + 80 + i * 210 + Math.sin(world.time * 0.4 + i) * 30;
    ctx.fillStyle = "rgba(125, 211, 252, 0.035)";
    ctx.beginPath();
    ctx.ellipse(x, camera.y + 90, 26, 220, 0.55, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  drawBubbles(ctx, world, camera);

  for (const kelp of world.kelp) {
    if (visible(camera, kelp.x, 1700, 40, 300)) {
      drawKelp(ctx, kelp, world.time);
    }
  }

  for (const jelly of world.jellies || []) {
    if (visible(camera, jelly.x, jelly.y, 40, 40)) {
      drawJelly(ctx, jelly, world.time);
    }
  }

  for (const solid of world.solids) {
    if (solid.kind === "rock" && solid.active !== false && visible(camera, solid.x, solid.y, solid.w, solid.h)) {
      drawRock(ctx, solid);
    }
  }

  drawTemple(ctx, world, camera);

  for (const item of world.interactables) {
    if (item.active === false || !visible(camera, item.x, item.y, item.w, item.h)) {
      continue;
    }
    if (item.id === "stone-tablet") {
      drawTablet(ctx, item, world.time);
    } else if (item.id === "relic-lock") {
      drawLock(ctx, item, world.time);
    }
  }

  drawExpedition(ctx, world, camera);

  const fragment = world.collectibles?.find((item) => item.id === "energy-fragment" && item.active !== false);
  if (fragment) {
    drawFragment(ctx, fragment, world.time);
  }

  drawSand(ctx, world);

  for (const fish of world.school) {
    if (visible(camera, fish.x, fish.y, 40, 20)) {
      drawFish(ctx, fish);
    }
  }

  drawDiver(ctx, player);
  ctx.restore();

  const vignette = ctx.createRadialGradient(
    viewWidth * 0.5,
    viewHeight * 0.45,
    viewHeight * 0.18,
    viewWidth * 0.5,
    viewHeight * 0.5,
    viewHeight * 0.78,
  );
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, "rgba(1, 6, 14, 0.58)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, viewWidth, viewHeight);
}
