import type { SteamGame } from "@/types/steam";

export type SortOption =
    | "name-asc"
    | "name-desc"
    | "playtime-desc"
    | "playtime-asc"
    | "chance-desc"
    | "chance-asc"
    | "selected-first";

export function sortGames(
    games: SteamGame[],
    sortOption: SortOption,
    probabilities: Map<number, number>,
    excludedGames: Set<number>
): SteamGame[] {

    const sortedGames = [...games];

    const compareNames = (a: SteamGame, b: SteamGame) =>
        a.name.localeCompare(b.name, "en", {
            sensitivity: "base",
            numeric: true,
        });

    switch (sortOption) {

        case "name-asc":
            return sortedGames.sort(compareNames);

        case "name-desc":
            return sortedGames.sort((a, b) =>
                compareNames(b, a)
            );

        case "playtime-desc":
            return sortedGames.sort((a, b) =>
                b.playtime_forever - a.playtime_forever ||
                compareNames(a, b)
            );

        case "playtime-asc":
            return sortedGames.sort((a, b) =>
                a.playtime_forever - b.playtime_forever ||
                compareNames(a, b)
            );

        case "chance-desc":
            return sortedGames.sort((a, b) =>
                (probabilities.get(b.appid) ?? 0) -
                (probabilities.get(a.appid) ?? 0) ||
                compareNames(a, b)
            );

        case "chance-asc":
            return sortedGames.sort((a, b) =>
                (probabilities.get(a.appid) ?? 0) -
                (probabilities.get(b.appid) ?? 0) ||
                compareNames(a, b)
            );

        case "selected-first":
            return sortedGames.sort((a, b) =>
                Number(excludedGames.has(a.appid)) -
                Number(excludedGames.has(b.appid)) ||
                compareNames(a, b)
            );

        default:
            return sortedGames;
    }
}