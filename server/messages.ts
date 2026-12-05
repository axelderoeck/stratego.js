import {
  DEFAULT_MAP,
  MAPS,
  RANDOM_MAP,
  isKind,
  isMapId,
  isSquare,
} from "../shared/engine/index.ts";
import type { Placement } from "../shared/engine/index.ts";
import { NAME_MAX } from "../shared/protocol.ts";
import type { ClientMessage } from "../shared/protocol.ts";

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
      if (typeof code !== "string" || code.length > 16) return null;
      if (token !== undefined && (typeof token !== "string" || token.length > 64)) return null;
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
