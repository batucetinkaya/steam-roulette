import type { SteamLibrary } from "@/types/steam";

export async function getSteamGames(): Promise<SteamLibrary> {
  const response = await fetch("/api/steam/games");

  if (!response.ok) {
    throw new Error("Failed to fetch Steam games.");
  }

  const data = await response.json();

  if (!Array.isArray(data.games)) {
    throw new Error("Steam library is unavailable.");
  }

  return data;
}