import {
  DEFAULT_DAYS,
  DEFAULT_MAP,
  MAPS,
  RANDOM_MAP,
  isDays,
  isKind,
  isMapId,
  isSquare,
} from "../shared/engine/index.ts";
import type { Placement } from "../shared/engine/index.ts";
import { NAME_MAX } from "../shared/protocol.ts";
import type { ClientMessage, SummaryRequest } from "../shared/protocol.ts";

/** Longer codes and tokens are not ours, so they are refused before any lookup. */
const CODE_MAX = 16;
const TOKEN_MAX = 64;
/** The most games one request for summaries may ask about. */
export const SUMMARIES_MAX = 50;

const isCode = (value: unknown): value is string =>
  typeof value === "string" && value.length <= CODE_MAX;
const isToken = (value: unknown): value is string =>
  typeof value === "string" && value.length <= TOKEN_MAX;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isPlacement = (value: unknown): value is Placement =>
  isRecord(value) && isSquare(value.square) && isKind(value.kind);

/** A display name without control characters or runs of spaces, at most NAME_MAX long. */
export function cleanName(value: unknown) {
  if (typeof value !== "string") return "";
  // eslint-disable-next-line no-control-regex
  const clean = value.replace(/[\u0000-\u001f\u007f]/g, "").replace(/\s+/g, " ");
  return clean.trim().slice(0, NAME_MAX).trim();
}

/** A map id the server knows: the one asked for, any map for "random", or the default. */
export function cleanMap(value: unknown, random = Math.random) {
  if (value === RANDOM_MAP) return MAPS[Math.floor(random() * MAPS.length)].id;
  return isMapId(value) ? value : DEFAULT_MAP;
}

/** A time per move the server offers: the one asked for, or the default. */
export const cleanDays = (value: unknown) => (isDays(value) ? value : DEFAULT_DAYS);

/** The seats of a summaries request: each game once, at most SUMMARIES_MAX, bad ones left out. */
export function parseSeats(body: unknown): SummaryRequest["seats"] {
  if (!isRecord(body) || !Array.isArray(body.seats)) return [];
  const seats = new Map<string, string>();
  for (const seat of body.seats.slice(0, SUMMARIES_MAX)) {
    if (isRecord(seat) && isCode(seat.code) && isToken(seat.token)) {
      seats.set(seat.code.toUpperCase(), seat.token);
    }
  }
  return [...seats].map(([code, token]) => ({ code, token }));
}

/** Parse and check a message from a client; null when it is not one we know. */
export function parseMessage(raw: string): ClientMessage | null {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(data)) return null;
  switch (data.t) {
    case "join": {
      const { code, token } = data;
      if (!isCode(code) || (token !== undefined && !isToken(token))) return null;
      return { t: "join", code: code.toUpperCase(), name: cleanName(data.name), token };
    }
    case "ready": {
      const { setup } = data;
      if (!Array.isArray(setup) || setup.length > 100 || !setup.every(isPlacement)) return null;
      return { t: "ready", setup: setup.map(({ square, kind }) => ({ square, kind })) };
    }
    case "move":
      return isSquare(data.from) && isSquare(data.to)
        ? { t: "move", from: data.from, to: data.to }
        : null;
    case "unready":
    case "resign":
    case "rematch":
    case "ping":
      return { t: data.t };
    default:
      return null;
  }
}
