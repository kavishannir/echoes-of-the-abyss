export const GameEvents = {
  START_GAME: "startGame",
  PLAYER_MOVE: "playerMove",
  PLAYER_INTERACT: "playerInteract",
  PUZZLE_OPENED: "puzzleOpened",
  PUZZLE_SUBMITTED: "puzzleSubmitted",
  PUZZLE_SOLVED: "puzzleSolved",
  PUZZLE_FAILED: "puzzleFailed",
  TREASURE_DISCOVERED: "treasureDiscovered",
  MISSION_STARTED: "missionStarted",
  MISSION_COMPLETED: "missionCompleted",
  GAME_PAUSED: "gamePaused",
  GAME_RESUMED: "gameResumed",
  OBJECTIVE_CHANGED: "objectiveChanged",
};

export function createEventManager() {
  const target = new EventTarget();

  return {
    on(name, handler) {
      const wrapped = (event) => handler(event.detail);
      target.addEventListener(name, wrapped);
      return () => target.removeEventListener(name, wrapped);
    },
    emit(name, detail = {}) {
      target.dispatchEvent(new CustomEvent(name, { detail }));
    },
  };
}
