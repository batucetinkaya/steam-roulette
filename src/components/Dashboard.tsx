"use client";

import { useEffect, useMemo, useState } from "react";
import {
    Library,
    ChevronDown,
    ChevronUp,
    ChevronsDown,
} from "lucide-react";

// Components
import GameCard from "@/components/GameCard";
import Roulette from "@/components/Roulette";
import FilterPanel from "@/components/FilterPanel";
import LibraryToolbar from "@/components/LibraryToolbar";
import LoadingScreen from "@/components/LoadingScreen";


// Services
import {
    getSteamGames,
    SteamError,
} from "@/services/steamService";

import type {
    SteamErrorCode,
} from "@/services/steamService";

import LibraryError from "@/components/LibraryError";

// Utilities
import { defaultFilters, filterGames, type LibraryFilters } from "@/utils/filters";
import { calculateProbabilities } from "@/utils/probability";
import { sortGames } from "@/utils/sorting";

import {
    saveExcludedGames,
    loadExcludedGames,
} from "@/utils/storage";

// Types
import type { SteamGame } from "@/types/steam";
import type { SortOption } from "@/utils/sorting";

const GAMES_PER_PAGE = 12;

interface DashboardProps {
    steamId: string;
}

export default function Dashboard({
    steamId,
}: DashboardProps) {
    // ==========================================
    // STATES
    // ==========================================

    const [games, setGames] = useState<SteamGame[]>([]);

    const [filters, setFilters] =
        useState<LibraryFilters>(defaultFilters);

    const [excludedGames, setExcludedGames] =
        useState<Set<number>>(new Set());

    const [searchQuery, setSearchQuery] = useState("");

    const [sortOption, setSortOption] =
        useState<SortOption>("name-asc");

    const [selectedOnly, setSelectedOnly] = useState(false);

    const [storageReady, setStorageReady] = useState(false);

    const [loading, setLoading] = useState(true);

    const [error, setError] =
        useState<SteamErrorCode | null>(null);

    const [retryCount, setRetryCount] = useState(0);

    const [displayCount, setDisplayCount] =
        useState(GAMES_PER_PAGE);

    // ==========================================
    // FETCH STEAM GAMES
    // ==========================================

    // ==========================================
    // FETCH STEAM GAMES
    // ==========================================

    useEffect(() => {
        let cancelled = false;

        async function loadGames() {
            try {
                const data = await getSteamGames();

                if (cancelled) return;

                setGames(data.games);

                setExcludedGames(
                    loadExcludedGames(steamId)
                );

                setStorageReady(true);

                setError(null);

            } catch (error) {
                if (cancelled) return;

                if (error instanceof SteamError) {

                    if (error.code === "UNAUTHORIZED") {
                        window.location.replace("/");
                        return;
                    }

                    setError(error.code);

                } else {
                    setError("INTERNAL_ERROR");
                }

            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadGames();

        return () => {
            cancelled = true;
        };

    }, [steamId, retryCount]);

    // ==========================================
    // SAVE GAME SELECTIONS
    // ==========================================

    useEffect(() => {
        if (!storageReady) return;

        saveExcludedGames(excludedGames, steamId);
    }, [excludedGames, storageReady, steamId]);

    // ==========================================
    // APPLY LIBRARY FILTERS
    // ==========================================

    const filteredGames = useMemo(() => {
        return filterGames(games, filters);
    }, [games, filters]);

    // ==========================================
    // APPLY MANUAL SELECTION
    // ==========================================

    const selectedGames = useMemo(() => {
        return filteredGames.filter(
            (game) => !excludedGames.has(game.appid)
        );
    }, [filteredGames, excludedGames]);

    // ==========================================
    // CALCULATE WINNING PROBABILITIES
    // ==========================================

    const probabilities = useMemo(() => {
        return calculateProbabilities(
            selectedGames,
            filters.weightedMode
        );
    }, [selectedGames, filters.weightedMode]);

    // ==========================================
    // SEARCH AND SORT LIBRARY
    // ==========================================

    const visibleGames = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        const results = filteredGames.filter((game) => {
            const matchesSearch = game.name
                .toLowerCase()
                .includes(query);

            const matchesSelection =
                !selectedOnly || !excludedGames.has(game.appid);

            return matchesSearch && matchesSelection;
        });

        return sortGames(
            results,
            sortOption,
            probabilities,
            excludedGames
        );
    }, [
        filteredGames,
        searchQuery,
        selectedOnly,
        sortOption,
        probabilities,
        excludedGames,
    ]);

    // ==========================================
    // PROGRESSIVE GAME DISPLAY
    // ==========================================

    const displayedGames = visibleGames.slice(0, displayCount);

    const hasMoreGames = displayCount < visibleGames.length;

    const remainingGames =
        visibleGames.length - displayedGames.length;

    // ==========================================
    // TOGGLE SINGLE GAME
    // ==========================================

    // ==========================================
    // RETRY LIBRARY FETCH
    // ==========================================

    function handleRetry() {
        setLoading(true);
        setError(null);

        setRetryCount((previous) => previous + 1);
    }

    // ==========================================
    // SHOW MORE GAMES
    // ==========================================

    function handleShowMore() {
        setDisplayCount(
            (previous) => previous + GAMES_PER_PAGE
        );
    }

    // ==========================================
    // SHOW ALL GAMES
    // ==========================================

    function handleShowAll() {
        setDisplayCount(visibleGames.length);
    }

    // ==========================================
    // SHOW LESS GAMES
    // ==========================================

    function handleShowLess() {
        setDisplayCount(GAMES_PER_PAGE);

        document.getElementById("library-section")?.scrollIntoView({
            behavior: "smooth",
            block: "start",
        });
    }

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

    // ==========================================
    // SELECT ALL VISIBLE GAMES
    // ==========================================

    function selectAllGames() {
        setExcludedGames((previous) => {
            const updated = new Set(previous);

            visibleGames.forEach((game) => {
                updated.delete(game.appid);
            });

            return updated;
        });
    }

    // ==========================================
    // DESELECT ALL VISIBLE GAMES
    // ==========================================

    function deselectAllGames() {
        setExcludedGames((previous) => {
            const updated = new Set(previous);

            visibleGames.forEach((game) => {
                updated.add(game.appid);
            });

            return updated;
        });
    }

    // ==========================================
    // RESTORE ALL FILTERED GAMES
    // ==========================================

    function restoreAllGames() {
        setExcludedGames((previous) => {
            const updated = new Set(previous);

            filteredGames.forEach((game) => {
                updated.delete(game.appid);
            });

            return updated;
        });

        setSelectedOnly(false);
        setSearchQuery("");
        setDisplayCount(GAMES_PER_PAGE);
    }

    // ==========================================
    // CLEAR SEARCH AND FILTERS
    // ==========================================

    function clearSearchAndFilters() {
        setSearchQuery("");
        setSelectedOnly(false);
        setFilters(defaultFilters);
        setDisplayCount(GAMES_PER_PAGE);
    }

    // ==========================================
    // LOADING SCREEN
    // ==========================================

    if (loading) {
        return <LoadingScreen />;
    }

    // ==========================================
    // ERROR SCREEN
    // ==========================================

    // ==========================================
    // ERROR SCREEN
    // ==========================================

    if (error) {
        return (
            <LibraryError
                errorCode={error}
                onRetry={handleRetry}
            />
        );
    }

    // ==========================================
    // MAIN PAGE
    // ==========================================

    return (
        <main className="dashboard-background min-h-screen px-4 py-6 text-white md:px-6">

            <div className="mx-auto max-w-7xl">

                {/* ======================================
            HEADER
        ====================================== */}



                {/* ======================================
            ROULETTE AND FILTERS
        ====================================== */}

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

                    {/* Roulette Section */}

                    <div className="min-w-0 self-start lg:col-span-2">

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

                            /* Empty Roulette */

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

                                    {filteredGames.length > 0 ? (

                                        <button
                                            type="button"
                                            onClick={restoreAllGames}
                                            className="mt-5 cursor-pointer rounded-lg bg-blue-600 px-6 py-3 font-medium transition hover:bg-blue-500"
                                        >
                                            Select All Games
                                        </button>

                                    ) : (

                                        <button
                                            type="button"
                                            onClick={clearSearchAndFilters}
                                            className="mt-5 cursor-pointer rounded-lg bg-blue-600 px-6 py-3 font-medium transition hover:bg-blue-500"
                                        >
                                            Reset Filters
                                        </button>

                                    )}

                                </div>

                            </div>

                        )}

                    </div>

                    {/* Filter Panel */}

                    <FilterPanel
                        excludedGames={excludedGames}
                        games={games}
                        filters={filters}
                        setFilters={(newFilters) => {
                            setFilters(newFilters);
                            setDisplayCount(GAMES_PER_PAGE);
                        }}
                        gameCount={selectedGames.length}
                        totalGames={games.length}
                    />

                </div>

                {/* ======================================
            LIBRARY HEADER
        ====================================== */}

                <div
                    id="library-section"
                    className="mt-14 flex scroll-mt-28 flex-wrap items-center justify-between gap-4"
                >

                    <div>

                        <h2 className="flex items-center gap-3 text-2xl font-bold">

                            <Library
                                size={25}
                                className="text-blue-400"
                            />

                            Your Library

                        </h2>

                        <p className="mt-1 text-sm text-zinc-400">

                            <span className="font-semibold text-blue-400">
                                {selectedGames.length}
                            </span>

                            {" "}of {filteredGames.length} games selected

                        </p>

                    </div>

                    <span className="text-sm text-zinc-400">

                        Showing{" "}

                        <span className="font-semibold text-white">
                            {displayedGames.length}
                        </span>

                        {" "}of{" "}

                        <span className="font-semibold text-white">
                            {visibleGames.length}
                        </span>

                        {" "}games

                    </span>

                </div>

                {/* ======================================
            LIBRARY TOOLBAR
        ====================================== */}

                <LibraryToolbar
                    searchQuery={searchQuery}
                    setSearchQuery={(value) => {
                        setSearchQuery(value);
                        setDisplayCount(GAMES_PER_PAGE);
                    }}
                    sortOption={sortOption}
                    setSortOption={(value) => {
                        setSortOption(value);
                        setDisplayCount(GAMES_PER_PAGE);
                    }}
                    selectedOnly={selectedOnly}
                    setSelectedOnly={(value) => {
                        setSelectedOnly(value);
                        setDisplayCount(GAMES_PER_PAGE);
                    }}
                    onSelectAll={selectAllGames}
                    onDeselectAll={deselectAllGames}
                    visibleCount={visibleGames.length}
                />

                {/* ======================================
            GAME CARDS
        ====================================== */}

                {visibleGames.length > 0 ? (

                    <>

                        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">

                            {displayedGames.map((game) => (

                                <GameCard
                                    key={game.appid}
                                    game={game}
                                    isSelected={!excludedGames.has(game.appid)}
                                    probability={probabilities.get(game.appid) ?? 0}
                                    onToggle={toggleGame}
                                />

                            ))}

                        </div>

                        {/* ======================================
                SHOW MORE / SHOW LESS
            ====================================== */}

                        {visibleGames.length > GAMES_PER_PAGE && (

                            <div className="mb-8 mt-10 flex flex-col items-center gap-5">

                                {/* Progress Information */}

                                <div className="w-full max-w-xs">

                                    <p className="mb-3 text-center text-sm text-zinc-400">

                                        <span className="font-semibold text-white">
                                            {displayedGames.length}
                                        </span>

                                        {" "}of {visibleGames.length} games displayed

                                    </p>

                                    {/* Progress Bar */}

                                    <div className="h-1.5 overflow-hidden rounded-full bg-zinc-800">

                                        <div
                                            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500"
                                            style={{
                                                width: `${(displayedGames.length /
                                                    visibleGames.length) *
                                                    100
                                                    }%`,
                                            }}
                                        />

                                    </div>

                                </div>

                                {/* Buttons */}

                                <div className="flex flex-wrap items-center justify-center gap-3">

                                    {/* Show More */}

                                    {hasMoreGames && (

                                        <button
                                            type="button"
                                            onClick={handleShowMore}
                                            className="group flex cursor-pointer items-center gap-3 rounded-xl border border-blue-500/30 bg-blue-500/10 px-7 py-3 text-sm font-semibold text-blue-400 transition-all duration-200 hover:border-blue-500/60 hover:bg-blue-500/20"
                                        >

                                            Show More

                                            <span className="rounded-md bg-blue-500/15 px-2 py-0.5 text-xs">

                                                +{Math.min(
                                                    GAMES_PER_PAGE,
                                                    remainingGames
                                                )}

                                            </span>

                                            <ChevronDown
                                                size={18}
                                                className="transition-transform group-hover:translate-y-1"
                                            />

                                        </button>

                                    )}

                                    {/* Show All */}

                                    {hasMoreGames && remainingGames > GAMES_PER_PAGE && (

                                        <button
                                            type="button"
                                            onClick={handleShowAll}
                                            className="group flex cursor-pointer items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-6 py-3 text-sm font-medium text-zinc-300 transition-all duration-200 hover:border-blue-500/50 hover:bg-zinc-800 hover:text-white"
                                        >

                                            Show All

                                            <ChevronsDown
                                                size={18}
                                                className="transition-transform group-hover:translate-y-1"
                                            />

                                        </button>

                                    )}

                                    {/* Show Less */}

                                    {displayCount > GAMES_PER_PAGE && (

                                        <button
                                            type="button"
                                            onClick={handleShowLess}
                                            className="group flex cursor-pointer items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-6 py-3 text-sm font-medium text-zinc-400 transition hover:border-zinc-500 hover:text-white"
                                        >

                                            Show Less

                                            <ChevronUp
                                                size={18}
                                                className="transition-transform group-hover:-translate-y-1"
                                            />

                                        </button>

                                    )}

                                </div>

                            </div>

                        )}

                    </>

                ) : (

                    /* Empty Library */

                    <div className="mt-8 rounded-xl border border-zinc-800 bg-zinc-900/50 py-16 text-center">

                        <h3 className="text-xl font-semibold">
                            No games found
                        </h3>

                        <p className="mt-2 text-zinc-400">
                            Try changing your search or filters.
                        </p>

                        <button
                            type="button"
                            onClick={clearSearchAndFilters}
                            className="mt-5 cursor-pointer text-sm text-blue-400 transition hover:text-blue-300 hover:underline"
                        >
                            Clear search and filters
                        </button>

                    </div>

                )}

            </div>

        </main>
    );
}