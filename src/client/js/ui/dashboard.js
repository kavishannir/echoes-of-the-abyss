import { getCurrentPlayer, logoutPlayer } from "../services/authService.js";
import { loadExpedition } from "../services/gameService.js";

const welcomeTitle = document.querySelector("#welcome-title");
const playerChip = document.querySelector("#player-chip");
const missionStatus = document.querySelector("#mission-status");

function renderPlayer(player) {
  welcomeTitle.textContent = `Welcome back, ${player.username}`;
  playerChip.textContent = player.username;
  document.querySelector("#stat-level").textContent = player.playerLevel;
  document.querySelector("#stat-score").textContent = player.totalScore;
  document.querySelector("#stat-lives").textContent = player.lives;
  document.querySelector("#stat-oxygen").textContent = player.oxygen;
  document.querySelector("#stat-fragments").textContent = `${player.energyFragments} / 5`;
  document.querySelector("#stat-mission").textContent = player.currentMission;
  missionStatus.textContent = `${player.energyFragments} of 5 fragments recovered. Oxygen falls while you swim. A wrong count costs air. Pause stops the drain.`;
}

function renderExpedition(expedition) {
  const board = document.querySelector("#mission-board");
  board.replaceChildren();
  for (const mission of expedition.missions) {
    const card = document.createElement("article");
    card.className = "mission-card";
    const title = document.createElement("h3");
    title.textContent = `${mission.id}. ${mission.name}`;
    const copy = document.createElement("p");
    copy.textContent = mission.blurb;
    const state = document.createElement("p");
    state.className = "mission-state";
    state.textContent = mission.status.replace("_", " ");
    card.append(title, copy, state);
    if (mission.status !== "locked") {
      const link = document.createElement("a");
      link.className = "btn btn-primary";
      link.href = `/pages/dive.html?mission=${mission.id}`;
      link.textContent = mission.status === "completed" ? "Replay" : "Dive";
      card.append(link);
    }
    board.append(card);
  }

  const journal = document.querySelector("#journal-list");
  journal.replaceChildren();
  if (!expedition.journal.length) {
    journal.textContent = "Nothing recorded yet. Read a tablet or open a chest during a dive.";
  }
  for (const entry of expedition.journal) {
    const item = document.createElement("li");
    item.textContent = entry.description;
    journal.append(item);
  }

  const achievements = document.querySelector("#achievement-list");
  achievements.replaceChildren();
  if (!expedition.achievements.length) {
    achievements.textContent = "No achievements yet.";
  }
  for (const entry of expedition.achievements) {
    const item = document.createElement("li");
    item.textContent = `${entry.name}: ${entry.description}`;
    achievements.append(item);
  }
}

async function loadDashboard() {
  const player = await getCurrentPlayer();

  if (!player) {
    window.location.replace("/");
    return;
  }

  renderPlayer(player);
  const expedition = await loadExpedition();
  renderPlayer(expedition.player);
  renderExpedition(expedition);
}

document.querySelector("#logout-button")?.addEventListener("click", async () => {
  await logoutPlayer();
  window.location.replace("/");
});

loadDashboard();
