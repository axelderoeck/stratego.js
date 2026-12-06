import { createContext, useContext } from "react";
import { DEFAULT_COLOR, colorsFor } from "@shared/colors";
import type { ArmyColor } from "@shared/colors";
import type { Side } from "@shared/engine";

/**
 * The color of each side's army: in a game the ones its creator picked
 * (GameScreen), elsewhere the player's own choice for new games, which side a
 * stands for (RootLayout).
 */
export const ArmyColors = createContext<Readonly<Record<Side, ArmyColor>>>(
  colorsFor(DEFAULT_COLOR),
);

export const useArmyColors = () => useContext(ArmyColors);
