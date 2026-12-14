"use client";

import type { SteamGame } from "@/types/steam";
import GameCover from "@/components/GameCover";
import { Check } from "lucide-react";

interface GameCardProps {
    game: SteamGame;
    isSelected: boolean;
    probability: number;
    onToggle: (appId: number) => void;
}

export default function GameCard({
    game,
    isSelected,
    probability,
    onToggle,
}: GameCardProps) {
    const playtimeHours = (game.playtime_forever / 60).toFixed(1);



    return (
        <button
            type="button"
            onClick={() => onToggle(game.appid)}
            aria-pressed={isSelected}
            title={game.name}
            className={`group relative w-full cursor-pointer overflow-hidden rounded-xl border bg-zinc-900 text-left transition-all duration-300 hover:-translate-y-1 ${isSelected
                ? "border-zinc-800 hover:border-blue-500"
                : "border-zinc-800 opacity-50 hover:opacity-80"
                }`}
        >

            {/* Game Cover */}

            <div className="relative overflow-hidden">

                <GameCover
                    appId={game.appid}
                    name={game.name}
                    className={`transition-all duration-300 group-hover:scale-105 ${!isSelected ? "grayscale" : ""
                        }`}
                />

                {/* Probability Badge */}

                <div
                    className={`absolute left-3 top-3 rounded-lg px-3 py-1.5 text-xs font-bold backdrop-blur-md ${isSelected
                        ? "bg-black/75 text-blue-300"
                        : "bg-black/75 text-zinc-400"
                        }`}
                >
                    {isSelected
                        ? probability < 0.01
                            ? "<0.01%"
                            : `${probability.toFixed(2)}%`
                        : "0%"}
                </div>

                {/* Selection Checkbox */}

                <div
                    className={`absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-md border text-sm font-bold transition-all ${isSelected
                        ? "border-blue-500 bg-blue-600 text-white"
                        : "border-zinc-400 bg-black/60"
                        }`}
                >
                    {isSelected && (
                        <Check size={16} strokeWidth={3} />
                    )}
                </div>

            </div>

            {/* Game Information */}

            <div className="p-4">

                <h3 className="truncate text-lg font-semibold text-white">
                    {game.name}
                </h3>

                <div className="mt-2 flex items-center justify-between">

                    {game.playtime_forever === 0 ? (
                        <p className="text-sm text-green-400">
                            Never played
                        </p>
                    ) : (
                        <p className="text-sm text-zinc-400">
                            {playtimeHours} hours played
                        </p>
                    )}

                    {!isSelected && (
                        <span className="text-xs text-red-400">
                            Excluded
                        </span>
                    )}

                </div>

            </div>

        </button>
    );
}