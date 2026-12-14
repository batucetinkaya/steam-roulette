import "server-only";

import type { GameMetadata } from "@/types/steam";

interface SteamStoreItem {
    id: number | string;
    description: string;
}

interface SteamStoreData {
    steam_appid: number;
    name: string;
    genres?: SteamStoreItem[];
    categories?: SteamStoreItem[];
    is_free?: boolean;
    release_date?: {
        date: string;
    };
    developers?: string[];
    publishers?: string[];
}

export async function fetchGameMetadata(
    appId: number
): Promise<GameMetadata | null> {

    const url = new URL(
        "https://store.steampowered.com/api/appdetails"
    );

    url.searchParams.set("appids", String(appId));
    url.searchParams.set("l", "english");

    const response = await fetch(url, {
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
        throw new Error(
            `Steam Store API error: ${response.status}`
        );
    }

    const result = await response.json();

    const game = result[String(appId)];

    if (!game?.success || !game.data) {
        return null;
    }

    const data: SteamStoreData = game.data;

    if (data.steam_appid !== appId || !data.name) {
        return null;
    }

    return {
        app_id: appId,

        name: data.name,

        genres:
            data.genres?.map(
                (genre) => genre.description
            ) ?? [],

        categories:
            data.categories?.map(
                (category) => category.description
            ) ?? [],

        is_free: data.is_free ?? null,

        release_date: data.release_date?.date || null,

        developers: data.developers ?? [],

        publishers: data.publishers ?? [],

        updated_at: new Date().toISOString(),
    };
}