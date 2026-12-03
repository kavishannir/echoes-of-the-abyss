import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { initializeDatabase } from "./database/index.js";
import { get } from "./database/query.js";

initializeDatabase();

const tableCount = get(`
  SELECT COUNT(*) AS count
  FROM sqlite_master
  WHERE type = 'table' AND name NOT LIKE 'sqlite_%'
`).count;

const app = createApp();

app.listen(env.port, () => {
  console.log(`Echoes of the Abyss is running at http://localhost:${env.port}`);
  console.log(`Health check: http://localhost:${env.port}/health`);
  console.log(`Database ready at ${env.databasePath} (${tableCount} tables)`);
});
