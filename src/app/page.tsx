"use client";

import { useEffect, useState } from "react";
import GameCard from "@/components/GameCard";
import { getSteamGames } from "@/services/steamService";
import type { SteamGame } from "@/types/steam";
import Roulette from "@/components/Roulette";

export default function Home() {
  const [games, setGames] = useState<SteamGame[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadGames() {
      try {
        const data = await getSteamGames();

        setGames(data.games);
      } catch (error) {
        console.error(error);
        setError("Could not load your Steam library.");
      } finally {
        setLoading(false);
      }
    }

    loadGames();
  }, []);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-zinc-950 text-white">
        <p className="animate-pulse text-xl">
          Loading your Steam library...
        </p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-zinc-950 text-red-400">
        <p>{error}</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-zinc-950 px-6 py-12 text-white">

      <div className="mx-auto max-w-7xl">

        <h1 className="text-4xl font-bold">
          Steam <span className="text-blue-500">Roulette</span>
        </h1>

        <p className="mt-2 text-zinc-400">
          {games.length} games in your library
        </p>
        
        <div className="mt-10">
          <Roulette games={games} />
        </div>

        <h2 className="mt-14 text-2xl font-bold">
          Your Library
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">

          {games.map((game) => (
            <GameCard key={game.appid} game={game} />
          ))}

        </div>

      </div>

    </main>
  );
}