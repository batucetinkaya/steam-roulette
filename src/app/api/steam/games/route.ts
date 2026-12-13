import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";

export async function GET() {
  try {
    // ==========================================
    // SESSION VALIDATION
    // ==========================================

    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        {
          error: "Unauthorized",
          code: "UNAUTHORIZED",
        },
        { status: 401 }
      );
    }

    // ==========================================
    // API KEY VALIDATION
    // ==========================================

    const apiKey = process.env.STEAM_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        {
          error: "Steam API key is missing.",
          code: "MISSING_API_KEY",
        },
        { status: 500 }
      );
    }

    // ==========================================
    // GET AUTHENTICATED USER ID
    // ==========================================

    const steamId = session.steamId;

    // ==========================================
    // FETCH STEAM LIBRARY
    // ==========================================

    const url = new URL(
      "https://api.steampowered.com/IPlayerService/GetOwnedGames/v1/"
    );

    url.searchParams.set("steamid", steamId);

    url.searchParams.set(
      "include_appinfo",
      "true"
    );

    url.searchParams.set(
      "include_played_free_games",
      "true"
    );

    const response = await fetch(url, {
      headers: {
        "x-webapi-key": apiKey,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      return NextResponse.json(
        {
          error: "Failed to fetch games from Steam.",
          code: "STEAM_API_ERROR",
        },
        { status: 502 }
      );
    }

    const data = await response.json();

    const library = data.response;

    // ==========================================
    // CHECK LIBRARY VISIBILITY
    // ==========================================

    if (
      !library ||
      typeof library.game_count !== "number"
    ) {
      return NextResponse.json(
        {
          error: "Steam library is unavailable.",
          code: "LIBRARY_UNAVAILABLE",
        },
        { status: 403 }
      );
    }

    // ==========================================
    // HANDLE EMPTY LIBRARY
    // ==========================================

    if (library.game_count === 0) {
      return NextResponse.json(
        {
          game_count: 0,
          games: [],
        },
        {
          headers: {
            "Cache-Control": "private, no-store",
          },
        }
      );
    }

    // ==========================================
    // VALIDATE GAME DATA
    // ==========================================

    if (!Array.isArray(library.games)) {
      return NextResponse.json(
        {
          error: "Invalid Steam library response.",
          code: "INVALID_LIBRARY_RESPONSE",
        },
        { status: 502 }
      );
    }

    // ==========================================
    // RETURN USER LIBRARY
    // ==========================================

    return NextResponse.json(
      {
        game_count: library.game_count,
        games: library.games,
      },
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );

  } catch {
    return NextResponse.json(
      {
        error: "Failed to load Steam library.",
        code: "INTERNAL_ERROR",
      },
      { status: 500 }
    );
  }
}