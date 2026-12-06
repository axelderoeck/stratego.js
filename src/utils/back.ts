/** Where a screen's back button leads. */
export interface Back {
  to: string;
  /** The screen before this one in history is `to`: go back instead of forward. */
  pop: boolean;
}

/** What an in-app link leaves on the next screen: the screen it came from. */
export const fromHere = (pathname: string) => ({ from: pathname });

/**
 * Back leads to the screen the player came from inside the app, through
 * history, so the browser's own back stays in step. A screen opened from
 * outside the app (a link, a reload of a fresh tab) goes up to its parent.
 * Null without a parent: the menu has no way back.
 */
export function backOf(state: unknown, parent: string | undefined): Back | null {
  if (parent === undefined) return null;
  const from = (state as { from?: unknown } | null)?.from;
  return typeof from === "string" ? { to: from, pop: true } : { to: parent, pop: false };
}
