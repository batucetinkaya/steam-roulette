import type { SteamGame } from "@/types/steam";
import { calculateWeight } from "@/utils/roulette";

export function calculateProbabilities(
  games: SteamGame[],
  weightedMode: boolean
): Map<number, number> {
  const probabilities = new Map<number, number>();

  if (games.length === 0) {
    return probabilities;
  }

  if (!weightedMode) {
    const probability = 100 / games.length;

    games.forEach((game) => {
      probabilities.set(game.appid, probability);
    });

    return probabilities;
  }

  const totalWeight = games.reduce(
    (sum, game) => sum + calculateWeight(game),
    0
  );

  games.forEach((game) => {
    const probability =
      (calculateWeight(game) / totalWeight) * 100;

    probabilities.set(game.appid, probability);
  });

  return probabilities;
}