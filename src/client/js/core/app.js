import {
  getCurrentPlayer,
  loginPlayer,
  registerPlayer,
  resetPlayerPassword,
} from "../services/authService.js";

const systemStatus = document.querySelector("#system-status");
const bubbleField = document.querySelector("#bubble-field");
const accountPanel = document.querySelector("#account-panel");
const accountForm = document.querySelector("#account-form");
const panelTitle = document.querySelector("#panel-title");
const panelCopy = document.querySelector("#panel-copy");
const panelFeedback = document.querySelector("#panel-feedback");
const panelSubmit = document.querySelector("#panel-submit");
const identityLabel = document.querySelector("#identity-label");
const identityInput = document.querySelector("#identity-input");
const emailField = document.querySelector("#email-field");
const emailInput = document.querySelector("#email-input");
const passwordInput = document.querySelector("#password-input");
const confirmField = document.querySelector("#confirm-field");
const confirmInput = document.querySelector("#confirm-input");
const panelSwitch = document.querySelector("#panel-switch");
const resetPasswordButton = document.querySelector("#reset-password-button");
const startAdventure = document.querySelector("#start-adventure");
const playerChip = document.querySelector("#player-chip");

let currentPanelMode = "login";
let currentPlayer = null;

function createBubbles() {
  if (!bubbleField) {
    return;
  }

  for (let index = 0; index < 22; index += 1) {
    const bubble = document.createElement("span");
    const size = 6 + Math.random() * 18;
    bubble.className = "bubble";
    bubble.style.left = `${Math.random() * 100}%`;
    bubble.style.width = `${size}px`;
    bubble.style.height = `${size}px`;
    bubble.style.animationDuration = `${10 + Math.random() * 16}s`;
    bubble.style.animationDelay = `${Math.random() * 8}s`;
    bubbleField.append(bubble);
  }
}

async function checkServerHealth() {
  if (!systemStatus) {
    return;
  }

  try {
    const response = await fetch("/health");
    const payload = await response.json();

    if (response.ok && payload.status === "ok") {
      systemStatus.dataset.state = "online";
      systemStatus.textContent = "Systems: online";
      return;
    }

    throw new Error("Health check failed");
  } catch (_error) {
    systemStatus.dataset.state = "offline";
    systemStatus.textContent = "Systems: offline";
  }
}

function showLoggedIn(player) {
  currentPlayer = player;
  playerChip.hidden = false;
  playerChip.textContent = player.username;
  startAdventure.textContent = "Continue adventure";
}

function showLoggedOut() {
  currentPlayer = null;
  playerChip.hidden = true;
  playerChip.textContent = "";
  startAdventure.textContent = "Start Adventure";
}

function openPanel(mode) {
  const isSignUp = mode === "signup";
  const isReset = mode === "reset";
  currentPanelMode = isReset ? "reset" : isSignUp ? "signup" : "login";
  const savedUsername = identityInput.value;

  panelTitle.textContent = isReset ? "Reset password" : isSignUp ? "New user" : "Login";
  panelCopy.textContent = isReset
    ? "Enter your username and a new password."
    : isSignUp
      ? "Choose a username, then enter the password twice."
      : "Existing players log in with username and password.";
  panelSubmit.textContent = isReset ? "Save new password" : isSignUp ? "Create account" : "Login";
  identityLabel.textContent = "Username";
  identityInput.placeholder = isSignUp ? "Choose a username" : "Enter your username";
  identityInput.autocomplete = "username";
  passwordInput.autocomplete = isSignUp || isReset ? "new-password" : "current-password";
  emailField.hidden = true;
  emailInput.required = false;
  confirmField.hidden = !(isSignUp || isReset);
  confirmInput.required = isSignUp || isReset;
  panelSwitch.textContent = isSignUp || isReset ? "Back to login" : "New user";
  resetPasswordButton.hidden = true;
  panelFeedback.textContent = "";
  accountForm.reset();
  if (isReset && savedUsername) {
    identityInput.value = savedUsername;
  }
  accountPanel.hidden = false;
  identityInput.focus();
}

function closePanel() {
  accountPanel.hidden = true;
}

function goToDashboard() {
  window.location.href = "/pages/dashboard.html";
}

async function handleAccountSubmit(event) {
  event.preventDefault();

  const username = identityInput.value.trim();
  const password = passwordInput.value;
  const isSignUp = currentPanelMode === "signup";
  const isReset = currentPanelMode === "reset";

  if (!username || password.length < 8) {
    panelFeedback.textContent = "Enter a username and a password of at least 8 characters.";
    return;
  }

  if (username.includes("@")) {
    panelFeedback.textContent = "Use a username, not an email address.";
    return;
  }

  if ((isSignUp || isReset) && password !== confirmInput.value) {
    panelFeedback.textContent = "Passwords do not match.";
    return;
  }

  panelSubmit.disabled = true;
  panelFeedback.textContent = isReset
    ? "Updating password..."
    : isSignUp
      ? "Creating your explorer identity..."
      : "Checking your identity...";

  const result = isReset
    ? await resetPlayerPassword({
        username,
        password,
        confirmPassword: confirmInput.value,
      })
    : isSignUp
      ? await registerPlayer({
          username,
          email: `${username.toLowerCase()}@echoes.abyss`,
          password,
          confirmPassword: confirmInput.value,
        })
      : await loginPlayer({ username, password });

  panelSubmit.disabled = false;

  if (!result.ok) {
    panelFeedback.textContent = result.payload?.error || "The account request failed.";
    if (!isSignUp && !isReset && result.status === 401) {
      resetPasswordButton.hidden = false;
    }
    return;
  }

  if (isReset) {
    panelFeedback.textContent = result.payload.message;
    openPanel("login");
    identityInput.value = username;
    panelFeedback.textContent = "Password updated. Login with your new password.";
    return;
  }

  showLoggedIn(result.payload.player);
  closePanel();
  goToDashboard();
}

startAdventure?.addEventListener("click", () => {
  if (currentPlayer) {
    goToDashboard();
    return;
  }

  openPanel("login");
});

document.querySelector("[data-close-panel]")?.addEventListener("click", closePanel);

accountPanel?.addEventListener("click", (event) => {
  if (event.target === accountPanel) {
    closePanel();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !accountPanel.hidden) {
    closePanel();
  }
});

accountForm?.addEventListener("submit", handleAccountSubmit);

panelSwitch?.addEventListener("click", () => {
  openPanel(currentPanelMode === "login" ? "signup" : "login");
});

resetPasswordButton?.addEventListener("click", () => {
  openPanel("reset");
});

function prepareCinematic() {
  const video = document.querySelector("#cinematic");

  if (!video) {
    return;
  }

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    video.pause();
    return;
  }

  video.muted = true;
  video.play().catch(() => {});
}

async function start() {
  prepareCinematic();
  createBubbles();
  await checkServerHealth();
  const player = await getCurrentPlayer();

  if (player) {
    showLoggedIn(player);
  } else {
    showLoggedOut();
  }
}

start();
