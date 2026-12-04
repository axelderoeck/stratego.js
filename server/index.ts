import { API_PORT, DATA_DIR, DIST_DIR } from "./config.ts";
import { startServer } from "./server.ts";
import { APP_VERSION } from "./version.ts";

const server = startServer({ port: API_PORT, dataDir: DATA_DIR, distDir: DIST_DIR });

void server.ready.then((port) => {
  console.info(`Fogline ${APP_VERSION} listening on http://localhost:${port}`);
  console.info(`Data dir: ${DATA_DIR}`);
});

// Docker runs the app as PID 1, which gets no default signal handling.
for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.once(signal, () => void server.close().then(() => process.exit(0)));
}
