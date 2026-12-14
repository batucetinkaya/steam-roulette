"use client";

import type { GameFilters } from "@/types/steam";
import { defaultFilters } from "@/utils/filters";
import {
    SlidersHorizontal,
    RotateCcw,
    Check,
} from "lucide-react";

interface FilterPanelProps {
    filters: GameFilters;
    setFilters: (filters: GameFilters) => void;
    gameCount: number;
    totalGames: number;
}

export default function FilterPanel({
    filters,
    setFilters,
    gameCount,
    totalGames,
}: FilterPanelProps) {
    return (
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">

            {/* Header */}

            <div className="mb-6 flex items-center justify-between">
                <h2 className="flex items-center gap-3 text-xl font-bold">

                    <SlidersHorizontal
                        size={21}
                        className="text-blue-400"
                    />

                    Filters

                </h2>

                <button
                    onClick={() => setFilters(defaultFilters)}
                    className="flex cursor-pointer items-center gap-1.5 text-sm text-blue-400 transition hover:text-blue-300"
                >
                    <RotateCcw size={15} />

                    Reset
                </button>
            </div>

            {/* Never Played */}

            {/* Never Played */}

<label className="flex cursor-pointer items-center justify-between">

  <span className="text-sm font-medium">
    Never Played
  </span>

  <div className="relative">

    <input
      type="checkbox"
      checked={filters.neverPlayed}
      onChange={(e) =>
        setFilters({
          ...filters,
          neverPlayed: e.target.checked,
        })
      }
      className="peer sr-only"
    />

    <div
      className={`flex h-6 w-6 items-center justify-center rounded-md border transition-all duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-blue-400 ${
        filters.neverPlayed
          ? "border-blue-500 bg-blue-600 shadow-[0_0_12px_rgba(59,130,246,0.35)]"
          : "border-zinc-600 bg-zinc-950 hover:border-blue-500"
      }`}
    >

      {filters.neverPlayed && (
        <Check
          size={16}
          strokeWidth={3}
          className="text-white"
        />
      )}

    </div>

  </div>

</label>

            <div className="my-5 border-t border-zinc-800" />

            {/* Playtime */}

            <p className="mb-3 text-sm font-medium">
                Playtime (Hours)
            </p>

            <div className="flex gap-3">

                <input
                    type="number"
                    min="0"
                    step="any"
                    placeholder="Min"
                    aria-label="Minimum playtime"
                    disabled={filters.neverPlayed}
                    value={filters.minPlaytime ?? ""}
                    onChange={(e) =>
                        setFilters({
                            ...filters,
                            minPlaytime:
                                e.target.value === ""
                                    ? null
                                    : Math.max(0, Number(e.target.value)),
                        })
                    }
                    className="w-full min-w-0 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white outline-none focus:border-blue-500 disabled:opacity-30"
                />

                <input
                    type="number"
                    min="0"
                    step="any"
                    placeholder="Max"
                    aria-label="Maximum playtime"
                    disabled={filters.neverPlayed}
                    value={filters.maxPlaytime ?? ""}
                    onChange={(e) =>
                        setFilters({
                            ...filters,
                            maxPlaytime:
                                e.target.value === ""
                                    ? null
                                    : Math.max(0, Number(e.target.value)),
                        })
                    }
                    className="w-full min-w-0 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white outline-none focus:border-blue-500 disabled:opacity-30"
                />

            </div>

            {!filters.neverPlayed &&
                filters.minPlaytime !== null &&
                filters.maxPlaytime !== null &&
                filters.minPlaytime > filters.maxPlaytime && (
                    <p className="mt-2 text-xs text-red-400">
                        Minimum cannot exceed maximum.
                    </p>
                )}

            <div className="my-5 border-t border-zinc-800" />

            {/* Weighted Mode */}

            <div className="flex items-center justify-between gap-4">

                <div>
                    <p className="text-sm font-medium">
                        Weighted Mode
                    </p>

                    <p className="mt-1 text-xs text-zinc-400">
                        Prioritize less played games
                    </p>
                </div>

                <button
                    type="button"
                    role="switch"
                    aria-label="Weighted Mode"
                    aria-checked={filters.weightedMode}
                    onClick={() =>
                        setFilters({
                            ...filters,
                            weightedMode: !filters.weightedMode,
                        })
                    }
                    className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${filters.weightedMode
                        ? "bg-blue-600"
                        : "bg-zinc-700"
                        }`}
                >
                    <div
                        className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${filters.weightedMode
                            ? "left-6"
                            : "left-1"
                            }`}
                    />
                </button>

            </div>

            <div className="my-5 border-t border-zinc-800" />

            {/* Game Counter */}

            <div className="rounded-xl border border-blue-500/20 bg-blue-500/10 p-4 text-center">

                <p className="text-2xl font-bold text-blue-400">
                    {gameCount}
                    <span className="text-base text-zinc-500">
                        {" "}/ {totalGames}
                    </span>
                </p>

                <p className="mt-1 text-xs text-zinc-400">
                    Games in roulette
                </p>

            </div>

        </section>
    );
}