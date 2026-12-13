"use client";

import { useEffect, useMemo, useState } from "react";

import GameCard from "@/components/GameCard";
import Roulette from "@/components/Roulette";
import FilterPanel from "@/components/FilterPanel";

import { getSteamGames } from "@/services/steamService";

import { defaultFilters, filterGames } from "@/utils/filters";
import { calculateProbabilities } from "@/utils/probability";

import type { SteamGame, GameFilters } from "@/types/steam";

export default function Home() {

  // States

  const [games, setGames] = useState<SteamGame[]>([]);

  const [filters, setFilters] =
    useState<GameFilters>(defaultFilters);

  const [excludedGames, setExcludedGames] =
    useState<Set<number>>(new Set());

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  // Fetch Steam Games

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

  // Apply Filters

  const filteredGames = useMemo(() => {
    return filterGames(games, filters);
  }, [games, filters]);

  // Apply Manual Selection

  const selectedGames = useMemo(() => {
    return filteredGames.filter(
      (game) => !excludedGames.has(game.appid)
    );
  }, [filteredGames, excludedGames]);

  // Calculate Probabilities

  const probabilities = useMemo(() => {
    return calculateProbabilities(
      selectedGames,
      filters.weightedMode
    );
  }, [selectedGames, filters.weightedMode]);

  // Toggle Single Game

  function toggleGame(appId: number) {
    setExcludedGames((previous) => {
      const updated = new Set(previous);

      if (updated.has(appId)) {
        updated.delete(appId);
      } else {
        updated.add(appId);
      }

      return updated;
    });
  }

  // Select All Filtered Games

  function selectAllGames() {
    setExcludedGames((previous) => {
      const updated = new Set(previous);

      filteredGames.forEach((game) => {
        updated.delete(game.appid);
      });

      return updated;
    });
  }

  // Deselect All Filtered Games

  function deselectAllGames() {
    setExcludedGames((previous) => {
      const updated = new Set(previous);

      filteredGames.forEach((game) => {
        updated.add(game.appid);
      });

      return updated;
    });
  }

  // Loading Screen

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-zinc-950 text-white">
        <p className="animate-pulse text-xl">
          Loading your Steam library...
        </p>
      </main>
    );
  }

  // Error Screen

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

            {selectedGames.length > 0 ? (
              <Roulette
                key={JSON.stringify([
                  filters,
                  selectedGames.map((game) => game.appid),
                ])}
                games={selectedGames}
                weightedMode={filters.weightedMode}
              />
            ) : (
              <div className="flex min-h-80 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">

                <div className="text-center">

                  <h2 className="text-xl font-bold">
                    {filteredGames.length === 0
                      ? "No games found"
                      : "No games selected"}
                  </h2>

                  <p className="mt-2 text-zinc-400">
                    {filteredGames.length === 0
                      ? "Try changing your filters."
                      : "Select games from your library."}
                  </p>

                  {filteredGames.length > 0 && (
                    <button
                      onClick={selectAllGames}
                      className="mt-5 cursor-pointer rounded-lg bg-blue-600 px-6 py-3 font-medium transition hover:bg-blue-500"
                    >
                      Select All Games
                    </button>
                  )}

                </div>

              </div>
            )}

          </div>

          <FilterPanel
            filters={filters}
            setFilters={setFilters}
            gameCount={selectedGames.length}
            totalGames={games.length}
          />

        </div>

        {/* Library Header */}

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4">

          <div>

            <h2 className="text-2xl font-bold">
              Your Library
            </h2>

            <p className="mt-1 text-sm text-zinc-400">
              <span className="font-semibold text-blue-400">
                {selectedGames.length}
              </span>
              {" "}of {filteredGames.length} games selected
            </p>

          </div>

          {/* Selection Buttons */}

          <div className="flex gap-3">

            <button
              onClick={selectAllGames}
              className="cursor-pointer rounded-lg border border-blue-500/30 bg-blue-500/10 px-4 py-2 text-sm font-medium text-blue-400 transition hover:bg-blue-500/20"
            >
              Select All
            </button>

            <button
              onClick={deselectAllGames}
              className="cursor-pointer rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-300 transition hover:bg-zinc-800"
            >
              Deselect All
            </button>

          </div>

        </div>

        {/* Game Cards */}

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">

          {filteredGames.map((game) => (
            <GameCard
              key={game.appid}
              game={game}
              isSelected={!excludedGames.has(game.appid)}
              probability={probabilities.get(game.appid) ?? 0}
              onToggle={toggleGame}
            />
          ))}

        </div>

      </div>

    </main>
  );
}