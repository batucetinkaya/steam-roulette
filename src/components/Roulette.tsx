"use client";

import WinnerModal from "@/components/WinnerModal";
import { useRef, useState } from "react";
import type { SteamGame } from "@/types/steam";
import {
    generateRoulette,
    WINNER_INDEX,
} from "@/utils/roulette";

interface RouletteProps {
    games: SteamGame[];
    weightedMode: boolean;
}

export default function Roulette({
    games,
    weightedMode,
}: RouletteProps) {
    const [items, setItems] = useState<SteamGame[]>([]);
    const [winner, setWinner] = useState<SteamGame | null>(null);
    const [isSpinning, setIsSpinning] = useState(false);

    const trackRef = useRef<HTMLDivElement>(null);
    const animationRef = useRef<Animation | null>(null);

    function handleSpin() {
        if (isSpinning || games.length === 0) return;

        setIsSpinning(true);
        setWinner(null);

        const result = generateRoulette(games, weightedMode);

        animationRef.current?.cancel();

        setItems(result.items);

        requestAnimationFrame(() => {
            const track = trackRef.current;

            if (!track) {
                setIsSpinning(false);
                return;
            }

            const targetPosition = (WINNER_INDEX - 1) * (100 / 3);

            const animation = track.animate(
                [
                    {
                        transform: "translateX(0%)",
                    },
                    {
                        transform: `translateX(-${targetPosition}%)`,
                    },
                ],
                {
                    duration: 6000,
                    easing: "cubic-bezier(0.12, 0.65, 0.12, 1)",
                    fill: "forwards",
                }
            );

            animationRef.current = animation;

            animation.onfinish = () => {
                setWinner(result.winner);
                setIsSpinning(false);
            };
        });
    }

    const displayedItems =
        items.length > 0 ? items : games.slice(0, 3);

    return (
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">

            {/* Header */}

            <div className="mb-6 flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">
                    Game Roulette
                </h2>

                <span className="rounded-full bg-blue-500/10 px-4 py-2 text-sm text-blue-400">
                    {games.length} Games
                </span>
            </div>

            {/* Roulette Window */}

            <div className="relative overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 py-6">

                {/* Center Indicator */}

                <div className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-1 -translate-x-1/2 bg-blue-500 shadow-[0_0_18px_#3b82f6]" />

                {/* Top Triangle */}

                <div className="absolute left-1/2 top-0 z-30 -translate-x-1/2 border-x-[12px] border-t-[16px] border-x-transparent border-t-blue-500" />

                {/* Bottom Triangle */}

                <div className="absolute bottom-0 left-1/2 z-30 -translate-x-1/2 border-x-[12px] border-b-[16px] border-x-transparent border-b-blue-500" />

                {/* Left Shadow */}

                <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-1/6 bg-gradient-to-r from-zinc-950 to-transparent" />

                {/* Right Shadow */}

                <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-1/6 bg-gradient-to-l from-zinc-950 to-transparent" />

                {/* Moving Track */}

                <div
                    ref={trackRef}
                    className="flex w-full will-change-transform"
                >
                    {displayedItems.map((game, index) => (
                        <div
                            key={`${game.appid}-${index}`}
                            className="w-1/3 shrink-0 px-1.5"
                        >
                            <div className="overflow-hidden rounded-lg border border-zinc-700 bg-zinc-800">

                                <div
                                    className="aspect-[460/215] w-full bg-cover bg-center"
                                    style={{
                                        backgroundImage: `url("https://cdn.cloudflare.steamstatic.com/steam/apps/${game.appid}/header.jpg")`,
                                    }}
                                />

                                <p className="truncate px-3 py-3 text-center text-sm font-medium text-white">
                                    {game.name}
                                </p>

                            </div>
                        </div>
                    ))}
                </div>

            </div>

            {/* Spin Button */}

            <div className="mt-8 flex flex-col items-center gap-4">

                <button
                    onClick={handleSpin}
                    disabled={isSpinning || games.length === 0}
                    className="w-full max-w-sm cursor-pointer rounded-xl bg-blue-600 px-12 py-4 text-xl font-bold tracking-widest text-white transition-all duration-200 hover:scale-105 hover:bg-blue-500 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
                >
                    {isSpinning ? "SPINNING..." : "SPIN"}
                </button>

                {winner && (
                    <WinnerModal
                        game={winner}
                        onClose={() => setWinner(null)}
                        onSpinAgain={handleSpin}
                    />
                )}

            </div>

        </section>
    );
}