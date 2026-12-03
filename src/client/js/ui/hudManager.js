export function createHud({
  oxygenEl,
  oxygenFillEl,
  livesEl,
  scoreEl,
  fragmentsEl,
  objectiveEl,
  promptEl,
  toastEl,
}) {
  function render(player) {
    oxygenEl.textContent = `${player.oxygen}`;
    if (oxygenFillEl) {
      oxygenFillEl.style.width = `${Math.max(0, Math.min(100, player.oxygen))}%`;
    }
    livesEl.textContent = `${"♥ ".repeat(Math.max(0, player.lives)).trim()}` || "—";
    scoreEl.textContent = `${player.totalScore}`;
    fragmentsEl.textContent = `${player.energyFragments} / 5`;
  }

  function setObjective(text) {
    objectiveEl.textContent = text;
  }

  function setPrompt(text) {
    promptEl.hidden = !text;
    promptEl.textContent = text || "";
  }

  let toastTimer = 0;
  function toast(text) {
    toastEl.textContent = text;
    toastEl.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 3200);
  }

  return { render, setObjective, setPrompt, toast };
}
