const FISH_COLORS = ["cyan", "gold", "teal", "foam"];
const TREASURE_SPOTS = ["8%", "26%", "48%", "69%", "86%"];

export function createSwimmingFish(root = document.querySelector("#fish-school")) {
  if (!root) {
    return;
  }

  for (let index = 0; index < 8; index += 1) {
    const fish = document.createElement("span");
    const goingLeft = Math.random() > 0.5;
    const size = 0.65 + Math.random() * 0.9;

    fish.className = `fish fish-${FISH_COLORS[index % FISH_COLORS.length]}`;
    fish.style.top = `${12 + Math.random() * 52}%`;
    fish.style.setProperty("--fish-size", String(size));
    fish.style.animationDuration = `${18 + Math.random() * 16}s`;
    fish.style.animationDelay = `${Math.random() * -20}s`;
    fish.style.animationName = goingLeft ? "swim-left" : "swim-right";
    root.append(fish);
  }
}

export function createTreasures(root = document.querySelector("#treasure-field")) {
  if (!root) {
    return;
  }

  TREASURE_SPOTS.forEach((left, index) => {
    const chest = document.createElement("span");
    chest.className = `treasure treasure-${index % 3}`;
    chest.style.left = left;
    chest.style.animationDelay = `${index * 0.4}s`;
    root.append(chest);
  });
}
