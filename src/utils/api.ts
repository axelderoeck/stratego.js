import type { CreatedGame, NewGame } from "@shared/protocol";

/** Create a game on the server; the creator gets seat a. The map may be "random". */
export async function createGame(game: NewGame): Promise<CreatedGame> {
  const response = await fetch("/api/games", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(game),
  });
  if (!response.ok) throw new Error(`Creating a game failed with ${response.status}`);
  return response.json();
}
