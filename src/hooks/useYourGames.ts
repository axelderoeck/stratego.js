import { useEffect, useState } from "react";
import { sortSummaries } from "@shared/client/summary";
import type { GameSummary } from "@shared/protocol";
import { fetchSummaries } from "@/utils/api";
import { forgetSeat, recentSeats } from "@/utils/seats";

/** How often the list refreshes while the page is in view. */
const REFRESH = 60_000;

/**
 * The games this device holds a seat in, as the server sums them up, the most
 * urgent first. `games` is null until the first answer. The list refreshes
 * every minute and when the page comes back into view; games the server no
 * longer has are forgotten.
 */
export function useYourGames() {
  const [seats, setSeats] = useState(recentSeats);
  const [games, setGames] = useState<GameSummary[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      const held = recentSeats();
      if (held.length === 0 || document.visibilityState === "hidden") return;
      try {
        const answer = await fetchSummaries(held.map(({ code, token }) => ({ code, token })));
        if (!active) return;
        answer.gone.forEach(forgetSeat);
        setSeats(recentSeats());
        setGames(sortSummaries(answer.games));
        setFailed(false);
      } catch {
        if (active) setFailed(true);
      }
    }
    void load();
    const timer = window.setInterval(load, REFRESH);
    document.addEventListener("visibilitychange", load);
    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", load);
    };
  }, []);

  return { seats, games, failed };
}
