import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";

import type { SteamUser } from "@/types/steam";

export async function GET() {
  try {
    // ==========================================
    // SESSION VALIDATION
    // ==========================================

    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // ==========================================
    // API KEY VALIDATION
    // ==========================================

    const apiKey = process.env.STEAM_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Steam API key is missing." },
        { status: 500 }
      );
    }

    // ==========================================
    // FETCH STEAM PROFILE
    // ==========================================

    const url = new URL(
      "https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/"
    );

    url.searchParams.set("steamids", session.steamId);

    const response = await fetch(url, {
      headers: {
        "x-webapi-key": apiKey,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Failed to fetch Steam profile." },
        { status: 502 }
      );
    }

    const data = await response.json();

    const player = data.response?.players?.[0];

    if (!player || player.steamid !== session.steamId) {
      return NextResponse.json(
        { error: "Steam profile not found." },
        { status: 404 }
      );
    }

    // ==========================================
    // FORMAT USER DATA
    // ==========================================

    const user: SteamUser = {
      steamId: player.steamid,
      username: player.personaname,
      avatar: player.avatar,
      avatarMedium: player.avatarmedium,
      avatarFull: player.avatarfull,
      profileUrl: player.profileurl,
      personaState: player.personastate ?? 0,
    };

    return NextResponse.json(user, {
      headers: {
        "Cache-Control": "private, no-store",
      },
    });

  } catch {
    return NextResponse.json(
      { error: "Failed to load user profile." },
      { status: 500 }
    );
  }
}