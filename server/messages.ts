import {
  CLASSIC_ARMY,
  DEFAULT_DAYS,
  DEFAULT_MAP,
  MAPS,
  MAX_ARMY,
  RANDOM_MAP,
  armyError,
  armySize,
  isDays,
  isKind,
  isMapId,
  isSquare,
  mapOf,
  parseArmy,
} from "../shared/engine/index.ts";
import type { Army, Placement } from "../shared/engine/index.ts";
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

/** Any map with room for the army. */
function randomMap(army: Army, random: () => number) {
  const maps = MAPS.filter((map) => armySize(army) <= map.capacity);
  return maps[Math.floor(random() * maps.length)].id;
}

/**
 * The map and army of a new game. An unknown map becomes the default, and
 * "random" picks a map with room for the army. An army that cannot play
 * becomes the classic army, and so does one with no room on the map.
 */
export function cleanRules(map: unknown, army: unknown, random = Math.random) {
  const parsed = parseArmy(army);
  const asked = parsed && !armyError(parsed, MAX_ARMY) ? parsed : CLASSIC_ARMY;
  const id = map === RANDOM_MAP ? randomMap(asked, random) : isMapId(map) ? map : DEFAULT_MAP;
  return { map: id, army: armySize(asked) <= mapOf(id).capacity ? asked : CLASSIC_ARMY };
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
