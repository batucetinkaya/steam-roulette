import type { SteamGame } from "@/types/steam";

export const TOTAL_ITEMS = 60;
export const WINNER_INDEX = 55;

export function getRandomGame(
    games: SteamGame[]
): SteamGame {
    if (games.length === 0) {
        throw new Error("No games available.");
    }

    const randomIndex = Math.floor(
        Math.random() * games.length
    );

    return games[randomIndex];
}

export function calculateWeight(game: SteamGame): number {
    const hours = game.playtime_forever / 60;

    return 1 / (1 + Math.sqrt(hours));
}

export function getWeightedRandomGame(
    games: SteamGame[]
): SteamGame {
    if (games.length === 0) {
        throw new Error("No games available.");
    }

    const weights = games.map(calculateWeight);

    const totalWeight = weights.reduce(
        (sum, weight) => sum + weight,
        0
    );

    let random = Math.random() * totalWeight;

    for (let i = 0; i < games.length; i++) {
        random -= weights[i];

        if (random < 0) {
            return games[i];
        }
    }

    return games[games.length - 1];
}

export function generateRoulette(
    games: SteamGame[],
    weightedMode: boolean = false
) {
    const winner = weightedMode
        ? getWeightedRandomGame(games)
        : getRandomGame(games);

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