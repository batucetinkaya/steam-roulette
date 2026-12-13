import { NextResponse } from "next/server";

export async function GET() {
  try {
    const apiKey = process.env.STEAM_API_KEY;
    const steamId = process.env.STEAM_ID;

    if (!apiKey || !steamId) {
      return NextResponse.json(
        { error: "Steam API credentials are missing." },
        { status: 500 }
      );
    }

    const url = new URL(
      "https://api.steampowered.com/IPlayerService/GetOwnedGames/v1/"
    );

    url.searchParams.set("key", apiKey);
    url.searchParams.set("steamid", steamId);
    url.searchParams.set("include_appinfo", "true");
    url.searchParams.set("include_played_free_games", "true");

    const response = await fetch(url, {
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Failed to fetch games from Steam." },
        { status: 502 }
      );
    }

    const data = await response.json();

    return NextResponse.json(data.response);
  } catch {
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}