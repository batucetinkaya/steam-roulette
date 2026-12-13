"use client";

import { useEffect, useMemo, useState } from "react";

import GameCard from "@/components/GameCard";
import Roulette from "@/components/Roulette";
import FilterPanel from "@/components/FilterPanel";

import { getSteamGames } from "@/services/steamService";
import { defaultFilters, filterGames } from "@/utils/filters";

import type { SteamGame, GameFilters } from "@/types/steam";

export default function Home() {
  const [games, setGames] = useState<SteamGame[]>([]);

  const [filters, setFilters] =
    useState<GameFilters>(defaultFilters);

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

  const filteredGames = useMemo(() => {
    return filterGames(games, filters);
  }, [games, filters]);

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

        {/* Header */}

        <h1 className="text-4xl font-bold">
          Steam <span className="text-blue-500">Roulette</span>
        </h1>

        <p className="mt-2 text-zinc-400">
          {games.length} games in your library
        </p>

        {/* Roulette & Filters */}

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">

          <div className="min-w-0 lg:col-span-2">

            {filteredGames.length > 0 ? (
              <Roulette
                key={JSON.stringify(filters)}
                games={filteredGames}
                weightedMode={filters.weightedMode}
              />
            ) : (
              <div className="flex min-h-80 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">

                <div className="text-center">
                  <h2 className="text-xl font-bold">
                    No games found
                  </h2>

                  <p className="mt-2 text-zinc-400">
                    Try changing your filters.
                  </p>
                </div>

              </div>
            )}

          </div>

          <FilterPanel
            filters={filters}
            setFilters={setFilters}
            gameCount={filteredGames.length}
            totalGames={games.length}
          />

        </div>

        {/* Library */}

        <div className="mt-14 flex items-center justify-between">

          <h2 className="text-2xl font-bold">
            Your Library
          </h2>

          <span className="text-sm text-zinc-400">
            {filteredGames.length} Games
          </span>

        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">

          {filteredGames.map((game) => (
            <GameCard
              key={game.appid}
              game={game}
            />
          ))}

        </div>

      </div>

    </main>
  );
}