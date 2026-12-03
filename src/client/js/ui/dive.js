import { GameEvents, createEventManager } from "../core/eventManager.js";
import { playerInZone } from "../game/collisionManager.js";
import { createGameEngine } from "../game/gameEngine.js";
import { createExpedition, objectivesReady, revealFragment } from "../missions/expeditions.js";
import { createForgottenEntrance, openTempleGate, takeEnergyFragment, updateAmbient } from "../missions/mission1.js";
import { getCurrentPlayer } from "../services/authService.js";
import { requestFishChallenge, submitFishAnswer } from "../services/fishApiService.js";
import {
  claimReward,
  completeMission,
  reportLifeLost,
  saveDecision,
  startMissionDive,
  unlockForgottenEntrance,
} from "../services/gameService.js";
import { bindChallengePanel } from "./challengePanel.js";
import { createHud } from "./hudManager.js";

const missionId = Number(new URLSearchParams(window.location.search).get("mission") || 1);
const canvas = document.querySelector("#game-canvas");
const pauseOverlay = document.querySelector("#pause-overlay");
const confirmOverlay = document.querySelector("#confirm-overlay");
const tabletOverlay = document.querySelector("#tablet-overlay");
const scanOverlay = document.querySelector("#scan-overlay");
const completeOverlay = document.querySelector("#complete-overlay");
const choiceOverlay = document.querySelector("#choice-overlay");
const gameOverOverlay = document.querySelector("#gameover-overlay");
const events = createEventManager();
const hud = createHud({
  oxygenEl: document.querySelector("#hud-oxygen"),
  oxygenFillEl: document.querySelector("#hud-oxygen-fill"),
  livesEl: document.querySelector("#hud-lives"),
  scoreEl: document.querySelector("#hud-score"),
  fragmentsEl: document.querySelector("#hud-fragments"),
  objectiveEl: document.querySelector("#hud-objective"),
  promptEl: document.querySelector("#hud-prompt"),
  toastEl: document.querySelector("#hud-toast"),
});

let world;
let engine;
let overlayOpen = false;
let missionComplete = false;
let drowning = false;
let account = null;
const survival = {
  oxygen: 100,
  bank: 0,
  alive: true,
  difficulty: "normal",
};

function paint(player = account) {
  if (!player) {
    return;
  }
  account = player;
  hud.render({ ...player, oxygen: Math.max(0, Math.round(survival.oxygen)) });
}

function showOverlay(element) {
  overlayOpen = true;
  engine?.pause();
  element.hidden = false;
}

function hideOverlay(element) {
  element.hidden = true;
}

function closeAllOverlays() {
  for (const element of [pauseOverlay, confirmOverlay, tabletOverlay, scanOverlay, completeOverlay, choiceOverlay]) {
    hideOverlay(element);
  }
  overlayOpen = false;
}

function resumeSwim() {
  if (!survival.alive) {
    return;
  }
  closeAllOverlays();
  engine.resume();
}

function showComplete(title, copy, kicker = "Fragment recovered") {
  document.querySelector("#complete-kicker").textContent = kicker;
  document.querySelector("#complete-title").textContent = title;
  document.querySelector("#complete-copy").textContent = copy;
  document.querySelector("#complete-explore").textContent =
    missionId < 5 ? "Continue swimming" : "Return to dashboard";
  showOverlay(completeOverlay);
}

function punishWrongAnswer() {
  survival.oxygen = Math.max(0, survival.oxygen - 12);
  paint();
  if (survival.oxygen <= 0) {
    drown();
  }
}

function markReady(flag) {
  world[flag] = true;
  if (objectivesReady(world)) {
    revealFragment(world);
    hud.setObjective(world.objective);
    hud.toast("The fragment of light is ahead.");
  }
}

const fishPanel = bindChallengePanel(document.querySelector("#fish-challenge"), {
  loadChallenge: requestFishChallenge,
  submitAnswer: submitFishAnswer,
  onSolved: async () => {
    events.emit(GameEvents.PUZZLE_SOLVED, { source: "fish" });
    if (missionId === 1) {
      try {
        const result = await unlockForgottenEntrance();
        paint(result.player);
        openTempleGate(world);
        hud.setObjective(world.objective);
        hud.toast(result.alreadyComplete ? "The gate is already mapped. Swim through." : "The gate opened. Swim through and take the light.");
        window.setTimeout(() => resumeSwim(), 700);
      } catch (error) {
        hud.toast(error.message);
      }
      return;
    }

    markReady("fishSolved");
    window.setTimeout(() => resumeSwim(), 500);
  },
  onFailed: () => {
    events.emit(GameEvents.PUZZLE_FAILED, { source: "fish" });
    punishWrongAnswer();
  },
});

async function drown() {
  if (drowning || !survival.alive) {
    return;
  }
  drowning = true;
  survival.alive = false;
  engine.pause();
  try {
    const result = await reportLifeLost();
    survival.oxygen = 0;
    paint(result.player);
    if (result.gameOver) {
      closeAllOverlays();
      overlayOpen = true;
      engine.pause();
      gameOverOverlay.hidden = false;
      return;
    }
    survival.oxygen = 100;
    survival.bank = 0;
    survival.alive = true;
    engine.respawn();
    paint(result.player);
    hud.toast("The current dragged you to the last safe water. One life is gone.");
    if (!overlayOpen) {
      engine.resume();
    }
  } catch (error) {
    survival.alive = true;
    hud.toast(error.message);
    engine.resume();
  } finally {
    drowning = false;
  }
}

function onTick(dt, player) {
  if (!survival.alive || missionComplete) {
    return;
  }
  const vent = playerInZone(player, world.hazards || []);
  const pace = player.moving ? 1 : 0.35;
  const base = survival.difficulty === "hard" ? 7 : survival.difficulty === "easy" ? 2.4 : 4.2;
  survival.bank += dt * base * pace + (vent ? dt * 14 : 0);
  if (survival.bank < 1) {
    return;
  }
  const loss = Math.floor(survival.bank);
  survival.bank -= loss;
  survival.oxygen = Math.max(0, survival.oxygen - loss);
  paint();
  if (survival.oxygen <= 0) {
    drown();
  }
}

events.on(GameEvents.TREASURE_DISCOVERED, async ({ target }) => {
  if (target.id === "reef-chest") {
    try {
      const result = await claimReward("reef-chest");
      paint(result.player);
      hud.toast(result.alreadyClaimed ? "That chest is already empty." : "Hidden treasure saved. +150 score.");
    } catch (error) {
      hud.toast(error.message);
    }
    return;
  }

  if (target.id !== "energy-fragment" || missionComplete) {
    return;
  }

  if (missionId === 1) {
    takeEnergyFragment(world);
    hud.setObjective(world.objective);
    missionComplete = true;
    events.emit(GameEvents.MISSION_COMPLETED, { missionId: 1 });
    showComplete(
      "The first fragment answers",
      "The forgotten entrance is open. The fragment is stored on your account. Continue swimming to start Mission 2, the living ocean.",
    );
    return;
  }

  try {
    const result = await completeMission(missionId);
    paint(result.player);
    missionComplete = true;
    events.emit(GameEvents.MISSION_COMPLETED, { missionId });
    if (result.ending) {
      showComplete(result.ending.title, result.ending.text, "The reactor answers");
      return;
    }
    const next =
      missionId < 5
        ? ` Continue swimming to start Mission ${missionId + 1}.`
        : " This was the last dive.";
    showComplete(
      result.alreadyComplete ? "Already recovered" : `Fragment ${result.player.energyFragments} of 5`,
      result.alreadyComplete
        ? `This fragment was already saved. Replaying it does not award another.${missionId < 5 ? ` Continue swimming still opens Mission ${missionId + 1}.` : ""}`
        : `The server saved this fragment.${next}`,
    );
  } catch (error) {
    target.active = true;
    hud.toast(error.message);
  }
});

events.on(GameEvents.PLAYER_INTERACT, ({ target }) => {
  if (target.id === "stone-tablet" || target.kind === "tablet") {
    document.querySelector("#tablet-message").textContent = target.message;
    showOverlay(tabletOverlay);
    if (target.decisionKey) {
      saveDecision(target.decisionKey, "yes").catch((error) => hud.toast(error.message));
    }
    return;
  }

  if (target.id === "relic-lock" || target.kind === "fish-lock") {
    events.emit(GameEvents.PUZZLE_OPENED, { source: "fish" });
    showOverlay(scanOverlay);
    fishPanel.load();
    return;
  }

  if (target.kind === "creature") {
    showOverlay(choiceOverlay);
    return;
  }

  if (target.kind === "generator" && !target.activated) {
    target.activated = true;
    saveDecision(target.decisionKey, "yes")
      .then(() => {
        hud.toast("Generator lit. The ocean recorded it.");
        markReady("generatorsReady");
      })
      .catch((error) => {
        target.activated = false;
        hud.toast(error.message);
      });
  }
});

document.querySelector("#rescue-ray").addEventListener("click", async () => {
  const ray = world.interactables.find((item) => item.kind === "creature");
  try {
    await saveDecision("rescued-creature", "yes");
    if (ray) {
      ray.active = false;
    }
    hud.toast("The ray is free. It will remember you in the sunken core.");
    resumeSwim();
  } catch (error) {
    hud.toast(error.message);
  }
});

document.querySelector("#leave-ray").addEventListener("click", () => {
  hud.toast("You left the ray. The later current stays shut.");
  resumeSwim();
});

document.querySelector("#pause-button").addEventListener("click", () => {
  if (overlayOpen || !survival.alive) {
    return;
  }
  showOverlay(pauseOverlay);
});

document.querySelector("#resume-button").addEventListener("click", () => {
  resumeSwim();
});

document.querySelector("#surface-button").addEventListener("click", () => {
  hideOverlay(pauseOverlay);
  showOverlay(confirmOverlay);
});

document.querySelector("#confirm-stay").addEventListener("click", () => {
  hideOverlay(confirmOverlay);
  showOverlay(pauseOverlay);
});

document.querySelector("#confirm-leave").addEventListener("click", () => {
  window.location.replace("/pages/dashboard.html");
});

document.querySelector("#tablet-close").addEventListener("click", resumeSwim);
document.querySelector("#scan-close").addEventListener("click", resumeSwim);
document.querySelector("#complete-explore").addEventListener("click", () => {
  if (missionId >= 5) {
    window.location.assign("/pages/dashboard.html");
    return;
  }
  window.location.assign(`/pages/dive.html?mission=${missionId + 1}`);
});

document.querySelector("#complete-dashboard").addEventListener("click", () => {
  window.location.assign("/pages/dashboard.html");
});

document.querySelector("#gameover-dashboard").addEventListener("click", () => {
  window.location.assign("/pages/dashboard.html");
});

window.addEventListener("keydown", (event) => {
  if (event.code !== "Escape" || !engine) {
    return;
  }
  if (!overlayOpen && survival.alive) {
    showOverlay(pauseOverlay);
    return;
  }
  if (!pauseOverlay.hidden) {
    resumeSwim();
  }
});

for (const button of document.querySelectorAll(".touch-pad [data-dir]")) {
  const direction = button.dataset.dir;
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    engine?.setVirtual(direction, true);
  });
  button.addEventListener("pointerup", () => engine?.setVirtual(direction, false));
  button.addEventListener("pointerleave", () => engine?.setVirtual(direction, false));
}

document.querySelector("#touch-interact").addEventListener("click", () => {
  engine?.tryInteract();
});

window.setInterval(() => {
  if (!engine || overlayOpen) {
    return;
  }
  const nearby = engine.getNearbyInteractable();
  hud.setPrompt(nearby?.prompt || "");
}, 180);

function prepareReplay() {
  if (missionId === 1) {
    openTempleGate(world);
    return;
  }
  world.fishSolved = !world.fishRequired;
  for (const item of world.interactables) {
    if (item.kind === "generator") {
      item.activated = true;
    }
  }
  revealFragment(world);
}

async function boot() {
  const player = await getCurrentPlayer();
  if (!player) {
    window.location.replace("/");
    return;
  }

  const start = await startMissionDive(missionId);
  account = start.player;
  survival.difficulty = start.player.difficulty || "normal";
  const rescued = start.decisions?.["rescued-creature"] === "yes";
  world = missionId === 1 ? createForgottenEntrance() : createExpedition(missionId, { rescued });
  paint(start.player);
  hud.setObjective(world.objective);
  document.querySelector("#hud-mission").textContent = world.name;

  if (start.revived) {
    hud.toast("Three lives restored for this expedition.");
  }
  if (start.alreadyComplete) {
    prepareReplay();
    hud.setObjective(world.objective);
    hud.toast("This dive is already complete. The fragment will not be awarded again.");
  }

  engine = createGameEngine({
    canvas,
    world,
    events,
    updateWorld: updateAmbient,
    onTick,
  });
  engine.start();
}

boot().catch((error) => {
  hud.toast(error.message || "The dive failed to start.");
});
