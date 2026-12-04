import path from "node:path";
import dotenv from "dotenv";

dotenv.config({ quiet: true });

/** Kept apart from PORT, which dev tools may set to Vite's own port. */
export const API_PORT = Number(process.env.API_PORT) || 3001;
export const DATA_DIR = path.resolve(process.env.DATA_DIR || "data");
export const DIST_DIR = path.resolve(import.meta.dirname, "../dist");
