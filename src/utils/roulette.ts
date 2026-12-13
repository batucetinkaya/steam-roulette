import type { SteamGame } from "@/types/steam";

export const TOTAL_ITEMS = 60;
export const WINNER_INDEX = 55;

export function getRandomGame(games: SteamGame[]): SteamGame {
  if (games.length === 0) {
    throw new Error("No games available.");
  }

  const randomIndex = Math.floor(Math.random() * games.length);

  return games[randomIndex];
}

export function generateRoulette(games: SteamGame[]) {
  const winner = getRandomGame(games);

  const items = Array.from(
    { length: TOTAL_ITEMS },
    () => getRandomGame(games)
  );

  items[WINNER_INDEX] = winner;

  return {
    items,
    winner,
  };
}