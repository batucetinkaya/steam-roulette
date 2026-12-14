import "server-only";

import { getSupabase } from "@/lib/supabase";
import { fetchGameMetadata } from "@/lib/steamStore";

import type { GameMetadata } from "@/types/steam";

const CACHE_DURATION = 30 * 24 * 60 * 60 * 1000;

export async function getGameMetadata(
    appId: number
): Promise<{
    data: GameMetadata | null;
    source: "database" | "steam" | "unavailable";
}> {

    const supabase = getSupabase();

    // Check database

    const { data: cachedGame, error } = await supabase
        .from("game_metadata")
        .select("*")
        .eq("app_id", appId)
        .maybeSingle();

    if (error) {
        throw new Error(error.message);
    }

    // Return cached game

    if (cachedGame) {
        const lastUpdate = new Date(
            cachedGame.updated_at
        ).getTime();

        const isCached =
            Date.now() - lastUpdate < CACHE_DURATION;

        if (isCached) {
            return {
                data: cachedGame,
                source: "database",
            };
        }
    }

    // Fetch from Steam

    const metadata = await fetchGameMetadata(appId);

    if (!metadata) {
        return {
            data: null,
            source: "unavailable",
        };
    }

    // Save to database

    const { error: saveError } = await supabase
        .from("game_metadata")
        .upsert(metadata, {
            onConflict: "app_id",
        });

    if (saveError) {
        throw new Error(saveError.message);
    }

    return {
        data: metadata,
        source: "steam",
    };
}