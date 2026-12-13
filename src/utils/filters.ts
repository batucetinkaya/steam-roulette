import type { SteamGame, GameFilters } from "@/types/steam";

export const defaultFilters: GameFilters = {
    neverPlayed: false,
    minPlaytime: null,
    maxPlaytime: null,
    weightedMode: false,
};

export function filterGames(
    games: SteamGame[],
    filters: GameFilters
): SteamGame[] {
    return games.filter((game) => {
        const hours = game.playtime_forever / 60;

        if (filters.neverPlayed) {
            return game.playtime_forever === 0;
        }

        if (
            filters.minPlaytime !== null &&
            hours < filters.minPlaytime
        ) {
            return false;
        }

        if (
            filters.maxPlaytime !== null &&
            hours > filters.maxPlaytime
        ) {
            return false;
        }

        return true;
    });
}