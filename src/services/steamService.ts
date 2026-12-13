import type { SteamLibrary } from "@/types/steam";

// ==========================================
// ERROR TYPES
// ==========================================

export type SteamErrorCode =
  | "UNAUTHORIZED"
  | "LIBRARY_UNAVAILABLE"
  | "EMPTY_LIBRARY"
  | "STEAM_API_ERROR"
  | "NETWORK_ERROR"
  | "INTERNAL_ERROR";

// ==========================================
// CUSTOM ERROR CLASS
// ==========================================

export class SteamError extends Error {
  code: SteamErrorCode;

  constructor(code: SteamErrorCode, message: string) {
    super(message);

    this.name = "SteamError";
    this.code = code;
  }
}

// ==========================================
// FETCH STEAM GAMES
// ==========================================

export async function getSteamGames(): Promise<SteamLibrary> {
  let response: Response;

  try {
    response = await fetch("/api/steam/games", {
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw new SteamError(
      "NETWORK_ERROR",
      "Could not connect to the server."
    );
  }

  // Session expired

  if (response.status === 401) {
    throw new SteamError(
      "UNAUTHORIZED",
      "Your session has expired."
    );
  }

  // Private or inaccessible library

  if (response.status === 403) {
    throw new SteamError(
      "LIBRARY_UNAVAILABLE",
      "Your Steam library is unavailable."
    );
  }

  // Steam API error

  if (response.status === 502) {
    throw new SteamError(
      "STEAM_API_ERROR",
      "Steam services are unavailable."
    );
  }

  // Other errors

  if (!response.ok) {
    throw new SteamError(
      "INTERNAL_ERROR",
      "An unexpected error occurred."
    );
  }

  const data = await response.json();

  if (!Array.isArray(data.games)) {
    throw new SteamError(
      "INTERNAL_ERROR",
      "Invalid game library response."
    );
  }

  if (data.games.length === 0) {
    throw new SteamError(
      "EMPTY_LIBRARY",
      "Your Steam library is empty."
    );
  }

  return data;
}