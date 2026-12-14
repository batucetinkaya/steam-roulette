"use client";

import type { SortOption } from "@/utils/sorting";

interface LibraryToolbarProps {
    searchQuery: string;
    setSearchQuery: (value: string) => void;

    sortOption: SortOption;
    setSortOption: (value: SortOption) => void;

    selectedOnly: boolean;
    setSelectedOnly: (value: boolean) => void;

    onSelectAll: () => void;
    onDeselectAll: () => void;

    visibleCount: number;
}

export default function LibraryToolbar({
    searchQuery,
    setSearchQuery,
    sortOption,
    setSortOption,
    selectedOnly,
    setSelectedOnly,
    onSelectAll,
    onDeselectAll,
    visibleCount,
}: LibraryToolbarProps) {

    return (
        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">

            {/* Search Bar */}

            <div className="relative min-w-48 flex-1">

                <input
                    type="search"
                    placeholder="Search games..."
                    aria-label="Search games"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-sm text-white outline-none transition placeholder:text-zinc-500 focus:border-blue-500"
                />

            </div>

            {/* Sorting Dropdown */}

            <select
                value={sortOption}
                aria-label="Sort games"
                onChange={(e) =>
                    setSortOption(e.target.value as SortOption)
                }
                className="cursor-pointer rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
            >
                <option value="name-asc">
                    Name (A-Z)
                </option>

                <option value="name-desc">
                    Name (Z-A)
                </option>

                <option value="playtime-desc">
                    Most Played
                </option>

                <option value="playtime-asc">
                    Least Played
                </option>

                <option value="chance-desc">
                    Highest Chance
                </option>

                <option value="chance-asc">
                    Lowest Chance
                </option>

                <option value="selected-first">
                    Selected First
                </option>
            </select>

            {/* Selected Only */}

            <button
                type="button"
                aria-pressed={selectedOnly}
                onClick={() => setSelectedOnly(!selectedOnly)}
                className={`cursor-pointer rounded-lg border px-4 py-2.5 text-sm font-medium transition ${selectedOnly
                        ? "border-blue-500 bg-blue-500/20 text-blue-400"
                        : "border-zinc-700 bg-zinc-950 text-zinc-300 hover:bg-zinc-800"
                    }`}
            >
                Selected Only
            </button>

            {/* Divider */}

            <div className="hidden h-7 w-px bg-zinc-700 xl:block" />

            {/* Select All */}

            <button
                type="button"
                onClick={onSelectAll}
                disabled={visibleCount === 0}
                className="cursor-pointer rounded-lg border border-blue-500/30 bg-blue-500/10 px-4 py-2.5 text-sm font-medium text-blue-400 transition hover:bg-blue-500/20 disabled:cursor-not-allowed disabled:opacity-40"
            >
                Select All
            </button>

            {/* Deselect All */}

            <button
                type="button"
                onClick={onDeselectAll}
                disabled={visibleCount === 0}
                className="cursor-pointer rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-sm font-medium text-zinc-300 transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
                Deselect All
            </button>

        </div>
    );
}