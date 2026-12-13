const EXCLUDED_GAMES_KEY = "steam-roulette-excluded-games";

export function saveExcludedGames(
    excludedGames: Set<number>
): void {
    try {
        const gamesArray = Array.from(excludedGames);

        localStorage.setItem(
            EXCLUDED_GAMES_KEY,
            JSON.stringify(gamesArray)
        );
    } catch (error) {
        console.error("Failed to save excluded games:", error);
    }
}

export function loadExcludedGames(): Set<number> {
    try {
        const storedGames = localStorage.getItem(
            EXCLUDED_GAMES_KEY
        );

        if (!storedGames) {
            return new Set<number>();
        }

        const parsedGames: unknown = JSON.parse(storedGames);

        if (!Array.isArray(parsedGames)) {
            return new Set<number>();
        }

        return new Set<number>(
            parsedGames.filter(
                (id): id is number =>
                    typeof id === "number" &&
                    Number.isSafeInteger(id) &&
                    id > 0
            )
        );
    } catch (error) {
        console.error("Failed to load excluded games:", error);

        return new Set<number>();
    }
}