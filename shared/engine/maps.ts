import data from "../data/maps.json" with { type: "json" };
import { blockedAreas, capacityOf, fieldOf } from "./board.ts";
import type { Area, Field } from "./board.ts";

/** How a style draws its blocked areas; see src/maps.css. */
export type Obstacle = "water" | "ice" | "lava" | "rock" | "forest" | "chasm";

export interface GameMap {
  id: string;
  /** The shape of the field, shared by maps that only differ in look. */
  layout: string;
  /** The look, styled in src/maps.css. */
  style: string;
  obstacle: Obstacle;
  field: Field;
  /** The blocked areas, for drawing. */
  areas: Area[];
  /** Not the classic field: other blocked areas or more rows. */
  special: boolean;
  /** The most pieces each side can set up: 40, or more where open rows give room. */
  capacity: number;
}

/** The rows between the setup zones, per layout; "#" is blocked. */
export const LAYOUTS = data.layouts as Record<string, string[]>;
const OBSTACLES = data.styles as Record<string, Obstacle>;

export const MAPS: GameMap[] = (data.maps as { id: string; layout: string; style: string }[]).map(
  (map) => {
    const field = fieldOf(LAYOUTS[map.layout]);
    return {
      ...map,
      obstacle: OBSTACLES[map.style],
      field,
      areas: blockedAreas(field),
      special: map.layout !== "classic",
      capacity: capacityOf(field),
    };
  },
);

/** The map of games created before there were maps, and of unknown ids. */
export const DEFAULT_MAP = "meadow";
/** A map choice that lets the server pick any map when it creates the game. */
export const RANDOM_MAP = "random";

/** The biggest army any map has room for. */
export const MAX_ARMY = Math.max(...MAPS.map((map) => map.capacity));

const BY_ID = new Map(MAPS.map((map) => [map.id, map]));

export const isMapId = (value: unknown): value is string =>
  typeof value === "string" && BY_ID.has(value);

/** The map with this id, or the default map for an id that no longer exists. */
export const mapOf = (id: string): GameMap => BY_ID.get(id) ?? BY_ID.get(DEFAULT_MAP)!;
