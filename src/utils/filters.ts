import type { SteamGame, GameFilters } from "@/types/steam";

export type LibraryFilters = GameFilters & { genreMatch?: "any" | "all" };

export const defaultFilters: LibraryFilters = {
  genreMatch: "all",
  neverPlayed: false,
  minPlaytime: null,
  maxPlaytime: null,
  weightedMode: false,
  genres: [],
  modes: [],
  tags: [],
};

const modeNames = new Map<string, string>([
  ["single-player", "Single-player"],
  ["multi-player", "Multiplayer"],
  ["multiplayer", "Multiplayer"],
  ["co-op", "Co-op"],
  ["online co-op", "Online Co-op"],
  ["lan co-op", "LAN Co-op"],
  ["shared/split screen co-op", "Local Co-op"],
  ["local co-op", "Local Co-op"],
  ["pvp", "PvP"],
  ["online pvp", "Online PvP"],
  ["lan pvp", "LAN PvP"],
  ["shared/split screen pvp", "Local PvP"],
  ["local pvp", "Local PvP"],
  ["cross-platform multiplayer", "Cross-platform Multiplayer"],
  ["mmo", "MMO"],
]);

function modesFor(game: SteamGame) {
  const modes = new Set<string>();
  for (const category of game.categories ?? []) {
    const mode = modeNames.get(category.trim().toLowerCase());
    if (!mode) continue;
    modes.add(mode);
    if (mode.endsWith("Co-op")) modes.add("Co-op");
    if (mode.endsWith("PvP")) modes.add("PvP");
    if (mode !== "Single-player") modes.add("Multiplayer");
  }
  return [...modes];
}

function matches(selected: string[], values?: string[]) {
  return !selected.length || selected.some(label => values?.includes(label));
}

export function filterGames(games: SteamGame[], filters: LibraryFilters): SteamGame[] {
  return games.filter(game => {
    if (filters.neverPlayed) {
      if (game.playtime_forever !== 0) return false;
    } else {
      const hours = game.playtime_forever / 60;
      if (filters.minPlaytime !== null && hours < filters.minPlaytime) return false;
      if (filters.maxPlaytime !== null && hours > filters.maxPlaytime) return false;
    }
    const genreMatch = filters.genreMatch === "any"
      ? matches(filters.genres, game.genres)
      : filters.genres.every(name => game.genres?.includes(name));
    return genreMatch
      && (!filters.modes.length || matches(filters.modes, modesFor(game)))
      && matches(filters.tags, game.tags);
  });
}

export function getFilterOptions(
  games: SteamGame[],
  filters: LibraryFilters = defaultFilters,
  excluded?: ReadonlySet<number>
) {
  const eligible = games.filter(game => !excluded?.has(game.appid));
  function collect(pool: SteamGame[], read: (game: SteamGame) => string[]) {
    const counts = new Map<string, number>();
    for (const game of games) {
      for (const label of read(game)) counts.set(label, 0);
    }
    for (const game of pool) {
      for (const label of new Set(read(game))) {
        counts.set(label, (counts.get(label) ?? 0) + 1);
      }
    }
    return [...counts].sort(([a], [b]) => a.localeCompare(b, "en"));
  }

  // In All mode each additional genre narrows the current pool.
  // In Any groups show each option's own count under the other filters.
  const genrePool = filters.genreMatch === "any" ? { ...filters, genres: [] } : filters;
  return {
    genres: collect(filterGames(eligible, genrePool), g => g.genres ?? []),
    modes: collect(filterGames(eligible, { ...filters, modes: [] }), modesFor),
    tags: collect(filterGames(eligible, { ...filters, tags: [] }), g => g.tags ?? []),
  };
}
