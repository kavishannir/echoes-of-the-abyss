function rect(x, y, w, h, extra = {}) {
  return { x, y, w, h, ...extra };
}

export function createForgottenEntrance() {
  const width = 4200;
  const height = 2200;

  return {
    id: 1,
    name: "The Forgotten Entrance",
    width,
    height,
    spawn: { x: 340, y: 1688 },
    doorOpen: false,
    time: 0,
    objective: "Swim east. Find the forgotten entrance.",
    fragmentTaken: false,
    solids: [
      rect(0, 0, width, 90, { kind: "bounds" }),
      rect(0, 1960, width, 240, { kind: "bounds" }),
      rect(0, 0, 70, height, { kind: "bounds" }),
      rect(width - 70, 0, 70, height, { kind: "bounds" }),
      rect(620, 1580, 260, 400, { kind: "rock" }),
      rect(980, 900, 180, 520, { kind: "rock" }),
      rect(1320, 1480, 340, 500, { kind: "rock" }),
      rect(1780, 720, 210, 460, { kind: "rock" }),
      rect(2140, 1280, 280, 700, { kind: "rock" }),
      rect(2680, 820, 120, 720, { id: "temple-gate", kind: "gate", active: true }),
      rect(2680, 1540, 620, 440, { kind: "temple" }),
      rect(3180, 820, 140, 1140, { kind: "temple" }),
      rect(2680, 820, 640, 90, { kind: "temple" }),
    ],
    jellies: [
      { x: 540, y: 620, size: 22, phase: 0.2 },
      { x: 1680, y: 480, size: 16, phase: 1.1 },
      { x: 2380, y: 700, size: 20, phase: 2.4 },
      { x: 3440, y: 560, size: 18, phase: 3.2 },
    ],
    interactables: [
      {
        id: "stone-tablet",
        x: 1080,
        y: 1680,
        w: 90,
        h: 70,
        prompt: "Press E to read the stone tablet",
        message: "The lock counts living fish. Chests are not fish.",
      },
      {
        id: "relic-lock",
        x: 2548,
        y: 1340,
        w: 120,
        h: 180,
        prompt: "Press E to scan the ancient lock",
      },
    ],
    collectibles: [
      {
        id: "energy-fragment",
        x: 2944,
        y: 1264,
        w: 36,
        h: 36,
        active: false,
      },
    ],
    school: Array.from({ length: 18 }, (_, index) => ({
      x: 200 + ((index * 230) % (width - 200)),
      y: 400 + (index % 7) * 180,
      speed: index % 2 === 0 ? 36 + (index % 5) * 8 : -(28 + (index % 4) * 10),
      size: 10 + (index % 5) * 3,
      phase: index * 0.7,
      color: index % 3 === 0 ? "#67e8f9" : index % 3 === 1 ? "#f4d58d" : "#5eead4",
    })),
    kelp: [
      { x: 220, h: 190 },
      { x: 420, h: 220 },
      { x: 520, h: 160 },
      { x: 760, h: 280 },
      { x: 1500, h: 250 },
      { x: 1640, h: 180 },
      { x: 2010, h: 310 },
      { x: 2460, h: 180 },
      { x: 3520, h: 260 },
      { x: 3680, h: 210 },
    ],
  };
}

export function openTempleGate(world) {
  world.doorOpen = true;
  world.objective = "Swim through the open gate and take the fragment of light.";
  const gate = world.solids.find((solid) => solid.id === "temple-gate");
  if (gate) {
    gate.active = false;
  }
  const lock = world.interactables.find((item) => item.id === "relic-lock");
  if (lock) {
    lock.active = false;
  }
  const fragment = world.collectibles.find((item) => item.id === "energy-fragment");
  if (fragment && !world.fragmentTaken) {
    fragment.active = true;
  }
}

export function takeEnergyFragment(world) {
  world.fragmentTaken = true;
  world.objective = "The first fragment is yours. Return to the surface.";
  const fragment = world.collectibles.find((item) => item.id === "energy-fragment");
  if (fragment) {
    fragment.active = false;
  }
}

export function updateAmbient(world, dt) {
  world.time += dt;
  for (const fish of world.school) {
    fish.x += fish.speed * dt;
    fish.y += Math.sin(world.time * 1.4 + fish.phase) * 18 * dt;
    if (fish.x > world.width + 50) {
      fish.x = -40;
    }
    if (fish.x < -50) {
      fish.x = world.width + 40;
    }
  }
}
