import { existsSync } from "node:fs";
import path from "node:path";
import express from "express";
import type { ErrorRequestHandler, Response } from "express";
import { DEFAULT_COLOR, isArmyColor } from "../shared/colors.ts";
import { cleanDays, cleanName, cleanRules, parseSeats } from "./messages.ts";
import type { Rooms } from "./rooms.ts";
import { APP_VERSION } from "./version.ts";

/** The JSON API, plus the built app when there is one (production). */
export function createApp(rooms: Rooms, distDir: string) {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "4kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, version: APP_VERSION });
  });

  app.post("/api/games", (req, res) => {
    const body = req.body ?? {};
    const { map, army } = cleanRules(body.map, body.army);
    const bot = body.bot === true;
    const color = isArmyColor(body.color) ? body.color : DEFAULT_COLOR;
    const name = cleanName(body.name);
    const created = rooms.create(name, map, cleanDays(body.days), army, bot, color);
    res.status(201).json(created);
  });

  // A POST, so the seat tokens stay out of URLs and logs.
  app.post("/api/games/summaries", (req, res) => {
    res.json(rooms.summaries(parseSeats(req.body)));
  });

  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "Not found" });
  });

  const index = path.join(distDir, "index.html");
  if (existsSync(index)) {
    app.use(express.static(distDir, { index: false, setHeaders: cacheHeaders }));
    app.get("/{*path}", (_req, res) => {
      res.setHeader("Cache-Control", "no-cache");
      res.sendFile(index);
    });
  }

  app.use(errorHandler);
  return app;
}

/** Hashed build files never change; everything else is checked on each visit. */
function cacheHeaders(res: Response, file: string) {
  const hashed = file.includes(`${path.sep}assets${path.sep}`);
  res.setHeader("Cache-Control", hashed ? "public, max-age=31536000, immutable" : "no-cache");
}

const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  const status = Number(error?.status) || 500;
  if (status >= 500) console.error(error);
  res.status(status).json({ error: status >= 500 ? "Internal error" : "Bad request" });
};
