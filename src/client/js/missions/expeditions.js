function rect(x, y, w, h, extra = {}) {
  return { x, y, w, h, ...extra };
}

function shell(width, height) {
  return [
    rect(0, 0, width, 70, { kind: "bounds" }),
    rect(0, height - 150, width, 150, { kind: "bounds" }),
    rect(0, 0, 48, height, { kind: "bounds" }),
    rect(width - 48, 0, 48, height, { kind: "bounds" }),
  ];
}

function fragment(x, y) {
  return { id: "energy-fragment", x, y, w: 36, h: 36, active: false };
}

export function createExpedition(missionId, { rescued = false } = {}) {
  if (missionId === 2) {
    return reef(rescued);
  }
  if (missionId === 3) {
    return chamber();
  }
  if (missionId === 4) {
    return core(rescued);
  }
  return reactor();
}

function reef() {
  const width = 2500;
  const height = 1400;
  return {
    id: 2,
    name: "The Living Ocean",
    theme: "reef",
    width,
    height,
    spawn: { x: 160, y: 980 },
    time: 0,
    objective: "Swim east. Free the trapped ray, then scan the fish.",
    fishRequired: true,
    revealText: "The school is counted. Swim into the fragment of light.",
    solids: [
      ...shell(width, height),
      rect(480, 1120, 220, 140, { kind: "rock" }),
      rect(980, 760, 160, 280, { kind: "rock" }),
      rect(1680, 1100, 240, 160, { kind: "rock" }),
    ],
    hazards: [rect(1260, 900, 90, 220)],
    interactables: [
      {
        id: "trapped-ray",
        kind: "creature",
        x: 620,
        y: 900,
        w: 120,
        h: 70,
        prompt: "Press E to choose the ray's fate",
      },
      {
        id: "fish-lock",
        kind: "fish-lock",
        x: 1760,
        y: 860,
        w: 120,
        h: 150,
        prompt: "Press E to scan the living school",
      },
    ],
    collectibles: [
      { id: "reef-chest", x: 1120, y: 1040, w: 54, h: 40, active: true },
      fragment(2140, 960),
    ],
    school: school(width),
    kelp: [
      { x: 260, h: 180 },
      { x: 820, h: 240 },
      { x: 1500, h: 200 },
      { x: 2060, h: 220 },
    ],
    jellies: [
      { x: 400, y: 520, size: 18, phase: 0.4 },
      { x: 1400, y: 460, size: 22, phase: 1.6 },
    ],
  };
}

function chamber() {
  const width = 2500;
  const height = 1400;
  return {
    id: 3,
    name: "The Echo Chamber",
    theme: "chamber",
    width,
    height,
    spawn: { x: 160, y: 980 },
    time: 0,
    objective: "Cross the vents. Read the symbol, then scan the fish.",
    fishRequired: true,
    revealText: "The chamber accepts you. Take the third fragment.",
    solids: [
      ...shell(width, height),
      rect(700, 700, 180, 360, { kind: "rock" }),
      rect(1500, 1080, 280, 180, { kind: "rock" }),
    ],
    hazards: [rect(1040, 860, 110, 260), rect(1880, 820, 110, 280)],
    interactables: [
      {
        id: "symbol-tablet",
        kind: "tablet",
        decisionKey: "found-symbol",
        x: 760,
        y: 980,
        w: 90,
        h: 70,
        prompt: "Press E to read the symbol",
        message: "A spiral cut into the stone matches the reactor's last pulse. The ocean will remember that you saw it.",
      },
      {
        id: "fish-lock",
        kind: "fish-lock",
        x: 1980,
        y: 860,
        w: 120,
        h: 160,
        prompt: "Press E to scan the chamber school",
      },
    ],
    collectibles: [fragment(2240, 980)],
    school: school(width),
    kelp: [
      { x: 300, h: 160 },
      { x: 1320, h: 210 },
    ],
    jellies: [{ x: 520, y: 480, size: 16, phase: 0.8 }],
  };
}

function core(rescued) {
  const width = 2600;
  const height = 1400;
  return {
    id: 4,
    name: "The Sunken Core",
    theme: "core",
    width,
    height,
    spawn: { x: 160, y: 980 },
    time: 0,
    rescued,
    objective: rescued
      ? "The ray opened a shorter current. Light both generators."
      : "Light both generators. Without the ray, the core still wants a fish scan.",
    generatorsRequired: true,
    fishRequired: !rescued,
    revealText: "The core is awake. Swim into the fourth fragment.",
    solids: [
      ...shell(width, height),
      rect(1180, 760, 80, 500, { id: "secret-wall", kind: "temple", active: !rescued }),
      rect(860, 1120, 200, 140, { kind: "rock" }),
      rect(1680, 700, 180, 260, { kind: "rock" }),
    ],
    hazards: [rect(1460, 900, 80, 240)],
    interactables: [
      {
        id: "generator-left",
        kind: "generator",
        decisionKey: "generator-left",
        x: 520,
        y: 900,
        w: 90,
        h: 120,
        prompt: "Press E to light the left generator",
      },
      {
        id: "generator-right",
        kind: "generator",
        decisionKey: "generator-right",
        x: 1960,
        y: 900,
        w: 90,
        h: 120,
        prompt: "Press E to light the right generator",
      },
      {
        id: "fish-lock",
        kind: "fish-lock",
        x: 2140,
        y: 860,
        w: 110,
        h: 150,
        active: !rescued,
        prompt: "Press E to scan the core school",
      },
    ],
    collectibles: [fragment(2320, 980)],
    school: school(width),
    kelp: [
      { x: 280, h: 180 },
      { x: 1500, h: 160 },
    ],
    jellies: [],
  };
}

function reactor() {
  const width = 2400;
  const height = 1400;
  return {
    id: 5,
    name: "The Last Signal",
    theme: "reactor",
    width,
    height,
    spawn: { x: 180, y: 980 },
    time: 0,
    objective: "Reach the reactor and scan the final school.",
    fishRequired: true,
    revealText: "The last signal is open. Take the fifth fragment.",
    solids: [
      ...shell(width, height),
      rect(640, 760, 160, 420, { kind: "temple" }),
      rect(1200, 1080, 300, 180, { kind: "rock" }),
    ],
    hazards: [rect(980, 860, 100, 260)],
    interactables: [
      {
        id: "fish-lock",
        kind: "fish-lock",
        x: 1680,
        y: 840,
        w: 130,
        h: 170,
        prompt: "Press E to scan the reactor school",
      },
    ],
    collectibles: [fragment(2020, 960)],
    school: school(width),
    kelp: [{ x: 360, h: 200 }],
    jellies: [{ x: 500, y: 500, size: 20, phase: 2 }],
  };
}

function school(width) {
  return Array.from({ length: 12 }, (_, index) => ({
    x: 180 + ((index * 190) % (width - 200)),
    y: 280 + (index % 5) * 90,
    speed: index % 2 === 0 ? 40 : -32,
    size: 12 + (index % 4) * 3,
    phase: index,
    color: index % 2 === 0 ? "#67e8f9" : "#f4d58d",
  }));
}

export function revealFragment(world) {
  const item = world.collectibles.find((entry) => entry.id === "energy-fragment");
  if (item) {
    item.active = true;
  }
  world.objective = world.revealText;
}

export function objectivesReady(world) {
  if (world.fishRequired && !world.fishSolved) {
    return false;
  }
  if (world.generatorsRequired) {
    const generators = world.interactables.filter((item) => item.kind === "generator");
    if (!generators.every((item) => item.activated)) {
      return false;
    }
  }
  return true;
}
