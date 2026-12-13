function getStorageKey(steamId: string): string {
  return `steam-roulette-excluded-games-${steamId}`;
}

export function saveExcludedGames(
  excludedGames: Set<number>,
  steamId: string
): void {
  try {
    const gamesArray = Array.from(excludedGames);

    localStorage.setItem(
      getStorageKey(steamId),
      JSON.stringify(gamesArray)
    );

  } catch (error) {
    console.error("Failed to save excluded games:", error);
  }
}

export function loadExcludedGames(
  steamId: string
): Set<number> {
  try {
    const storedGames = localStorage.getItem(
      getStorageKey(steamId)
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