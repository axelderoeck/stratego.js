import type { CreatedGame, NewGame, SummaryRequest, SummaryResponse } from "@shared/protocol";

async function post<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`${path} failed with ${response.status}`);
  return response.json();
}

/** Create a game on the server; the creator gets seat a. The map may be "random". */
export const createGame = (game: NewGame) => post<CreatedGame>("/api/games", game);

/** Where the games of these seats stand, and which games are gone. */
export const fetchSummaries = (seats: SummaryRequest["seats"]) =>
  post<SummaryResponse>("/api/games/summaries", { seats } satisfies SummaryRequest);
