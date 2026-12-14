import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { getSupabase } from "@/lib/supabase";
import type { GameMetadata, SteamGame, SteamLibrary } from "@/types/steam";

type Labels = Pick<GameMetadata, "genres" | "categories" | "tags">;
const headers = { "Cache-Control": "private, no-store" };
const batchSize = 300;

async function enrich(games: SteamGame[]): Promise<SteamLibrary> {
  const byId = new Map<number, Labels>();
  const ids = [...new Set(games.map((game) => game.appid))];
  let failed = false;

  if (ids.length) {
    try {
      const db = getSupabase();
      // Share one time budget across all batches, including large libraries.
      const signal = AbortSignal.timeout(3500);
      let next = 0;
      async function worker() {
        while (next < ids.length && !signal.aborted) {
          const batch = ids.slice(next, next + batchSize);
          next += batchSize;
          const { data, error } = await db
            .from("game_metadata")
            .select("app_id,genres,categories,tags")
            .in("app_id", batch)
            .abortSignal(signal);
          if (error) {
            failed = true;
            console.warn("Metadata query failed", error.code);
            return;
          }
          for (const row of data ?? []) byId.set(row.app_id, row);
        }
      }
      const results = await Promise.allSettled([worker(), worker(), worker()]);
      if (results.some((r) => r.status === "rejected") || next < ids.length) {
        failed = true;
        console.warn("Metadata lookup incomplete");
      }
    } catch {
      failed = true;
      console.warn("Metadata service unavailable");
    }
  }

  return {
    game_count: games.length,
    metadata_status: !failed ? "ok" : byId.size ? "partial" : "unavailable",
    games: games.map((game) => {
      const row = byId.get(game.appid);
      return {
        ...game,
        genres: row?.genres ?? [],
        categories: row?.categories ?? [],
        tags: row?.tags ?? [],
      };
    }),
  };
}

function failure(status: number, code: string, error: string) {
  return NextResponse.json({ error, code }, { status, headers });
}

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return failure(401, "UNAUTHORIZED", "Unauthorized");

    const apiKey = process.env.STEAM_API_KEY;
    if (!apiKey) return failure(500, "MISSING_API_KEY", "Steam API key is missing.");

    const url = new URL("https://api.steampowered.com/IPlayerService/GetOwnedGames/v1/");
    url.searchParams.set("steamid", session.steamId);
    url.searchParams.set("include_appinfo", "true");
    url.searchParams.set("include_played_free_games", "true");

    const response = await fetch(url, {
      headers: { "x-webapi-key": apiKey },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      return failure(502, "STEAM_API_ERROR", "Failed to fetch games from Steam.");
    }

    const library = (await response.json())?.response;
    if (!library || typeof library.game_count !== "number") {
      return failure(403, "LIBRARY_UNAVAILABLE", "Steam library is unavailable.");
    }
    const games = library.game_count === 0 ? [] : library.games;
    if (!Array.isArray(games) || games.some((g) => !Number.isSafeInteger(g?.appid))) {
      return failure(502, "INVALID_LIBRARY_RESPONSE", "Invalid Steam library response.");
    }

    const result = await enrich(games);
    return NextResponse.json({ ...result, game_count: library.game_count }, { headers });
  } catch {
    return failure(500, "INTERNAL_ERROR", "Failed to load Steam library.");
  }
}
