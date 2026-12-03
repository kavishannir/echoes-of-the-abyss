import { transaction } from "./query.js";
import { createProfileForUser } from "./repositories/profileRepository.js";
import { createProgressForUser } from "./repositories/progressRepository.js";
import { initialiseMissionsForUser } from "./repositories/missionRepository.js";
import { createUser, findUserById } from "./repositories/userRepository.js";

export function createPlayerIdentity({ username, email, passwordHash }) {
  return transaction(() => {
    const user = createUser({ username, email, passwordHash });
    createProfileForUser(user.id);
    createProgressForUser(user.id);
    initialiseMissionsForUser(user.id);
    return findUserById(user.id);
  });
}
