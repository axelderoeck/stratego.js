import type { CreatedGame } from "@shared/protocol";

/** Create a game on the server; the creator gets seat a. */
export async function createGame(name: string): Promise<CreatedGame> {
  const response = await fetch("/api/games", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name }),
  });
  if (!response.ok) throw new Error(`Creating a game failed with ${response.status}`);
  return response.json();
}
