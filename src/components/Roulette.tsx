"use client";

import { useEffect, useRef, useState } from "react";
import GameCover from "@/components/GameCover";
import {
    Volume2,
    VolumeX,
    Dices,
    Shuffle,
} from "lucide-react";
import type { SteamGame } from "@/types/steam";

import {
    generateRoulette,
    WINNER_INDEX,
} from "@/utils/roulette";

import {
    initializeAudio,
    playTickSound,
    playWinnerSound,
} from "@/utils/audio";

import WinnerModal from "@/components/WinnerModal";

interface RouletteProps {
    games: SteamGame[];
    weightedMode: boolean;
}

export default function Roulette({
    games,
    weightedMode,
}: RouletteProps) {

    // ==========================================
    // STATES
    // ==========================================

    const [items, setItems] = useState<SteamGame[]>([]);

    const [winner, setWinner] =
        useState<SteamGame | null>(null);

    const [isSpinning, setIsSpinning] = useState(false);

    const [isMuted, setIsMuted] = useState(false);

    // ==========================================
    // REFS
    // ==========================================

    const trackRef = useRef<HTMLDivElement>(null);

    const animationRef = useRef<Animation | null>(null);

    const frameRef = useRef<number | null>(null);

    const mutedRef = useRef(false);

    const spinningRef = useRef(false);

    // ==========================================
    // LOAD SOUND PREFERENCE AND CLEANUP
    // ==========================================

    useEffect(() => {
        try {
            const savedMute =
                localStorage.getItem("steam-roulette-muted");

            mutedRef.current = savedMute === "true";

            setIsMuted(mutedRef.current);
        } catch {
            mutedRef.current = false;
        }

        return () => {
            if (animationRef.current) {
                animationRef.current.onfinish = null;
                animationRef.current.cancel();
            }

            if (frameRef.current !== null) {
                cancelAnimationFrame(frameRef.current);
            }
        };
    }, []);

    // ==========================================
    // TOGGLE SOUND
    // ==========================================

    function toggleSound() {
        const newMuted = !mutedRef.current;

        mutedRef.current = newMuted;

        setIsMuted(newMuted);

        if (!newMuted) {
            initializeAudio();
        }

        try {
            localStorage.setItem(
                "steam-roulette-muted",
                String(newMuted)
            );
        } catch {
            console.warn("Could not save sound preference.");
        }
    }

    // ==========================================
    // SPIN LOGIC
    // ==========================================

    function handleSpin() {
        if (spinningRef.current || games.length === 0) {
            return;
        }

        if (!mutedRef.current) {
            initializeAudio();
        }

        spinningRef.current = true;

        setIsSpinning(true);
        setWinner(null);

        // Generate roulette result

        const result = generateRoulette(
            games,
            weightedMode
        );

        // Cancel previous animation

        animationRef.current?.cancel();

        if (frameRef.current !== null) {
            cancelAnimationFrame(frameRef.current);
        }

        setItems(result.items);

        // Start animation

        frameRef.current = requestAnimationFrame(() => {
            const track = trackRef.current;

            if (!track) {
                spinningRef.current = false;
                setIsSpinning(false);
                return;
            }

            // ========================================
            // RANDOM ANIMATION SETTINGS
            // ========================================

            const randomOffset =
                Math.random() * 0.76 - 0.38;

            const duration =
                5500 + Math.random() * 2000;

            const travelDistance =
                WINNER_INDEX - 1 + randomOffset;

            const targetPosition =
                travelDistance * (100 / 3);

            // ========================================
            // CREATE ANIMATION
            // ========================================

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
                    duration,
                    easing: "cubic-bezier(0.10, 0.65, 0.12, 1)",
                    fill: "forwards",
                }
            );

            animationRef.current = animation;

            // ========================================
            // SYNCHRONIZED TICK SOUND
            // ========================================

            let lastCardIndex = 0;

            function updateTickSound() {
                if (animation.playState === "idle") {
                    return;
                }

                const progress =
                    animation.effect?.getComputedTiming().progress;

                if (progress !== null && progress !== undefined) {

                    const currentCardIndex = Math.floor(
                        progress * travelDistance + 0.5
                    );

                    if (currentCardIndex !== lastCardIndex) {
                        lastCardIndex = currentCardIndex;

                        if (!mutedRef.current) {
                            playTickSound();
                        }
                    }
                }

                if (
                    animation.playState === "running" ||
                    animation.pending
                ) {
                    frameRef.current =
                        requestAnimationFrame(updateTickSound);
                }
            }

            frameRef.current =
                requestAnimationFrame(updateTickSound);

            // ========================================
            // ANIMATION COMPLETE
            // ========================================

            animation.onfinish = () => {
                if (frameRef.current !== null) {
                    cancelAnimationFrame(frameRef.current);
                }

                if (!mutedRef.current) {
                    playWinnerSound();
                }

                setWinner(result.winner);

                spinningRef.current = false;

                setIsSpinning(false);
            };
        });
    }

    // ==========================================
    // INITIAL DISPLAY
    // ==========================================

    const displayedItems =
        items.length > 0
            ? items
            : Array.from(
                { length: 3 },
                (_, index) => games[index % games.length]
            );

    // ==========================================
    // COMPONENT UI
    // ==========================================

    return (
        <section className="flex h-full flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">

            {/* Header */}

            <div className="mb-6 flex items-center justify-between gap-3">

                <h2 className="flex items-center gap-3 text-xl font-bold text-white">

                    <Dices
                        size={23}
                        className="text-blue-400"
                    />

                    Game Roulette

                </h2>
                <div className="flex items-center gap-3">

                    {/* Sound Button */}

                    <button
                        type="button"
                        onClick={toggleSound}
                        aria-label={isMuted ? "Enable sound" : "Mute sound"}
                        aria-pressed={isMuted}
                        title={isMuted ? "Enable sound" : "Mute sound"}
                        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-zinc-700 bg-zinc-800 text-lg transition hover:border-blue-500 hover:bg-zinc-700"
                    >
                        {isMuted ? (
                            <VolumeX size={20} className="text-zinc-400" />
                        ) : (
                            <Volume2 size={20} className="text-blue-400" />
                        )}
                    </button>

                    {/* Game Counter */}

                    <span className="rounded-full bg-blue-500/10 px-4 py-2 text-sm text-blue-400">
                        {games.length} Games
                    </span>

                </div>

            </div>

            {/* ======================================
          ROULETTE WINDOW
      ====================================== */}

            <div
                className={`relative overflow-hidden rounded-xl border bg-zinc-950 py-6 transition-all duration-500 ${isSpinning
                    ? "border-blue-500/50 shadow-[0_0_30px_rgba(59,130,246,0.15)]"
                    : "border-zinc-800"
                    }`}
            >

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

                            <div
                                className={`overflow-hidden rounded-lg border bg-zinc-800 transition-all duration-300 ${winner && index === WINNER_INDEX
                                    ? "border-blue-500 shadow-[0_0_25px_rgba(59,130,246,0.6)]"
                                    : "border-zinc-700"
                                    }`}
                            >

                                {/* Game Cover */}

                                <GameCover
                                    appId={game.appid}
                                    name={game.name}
                                    eager
                                />

                                {/* Game Name */}

                                <p className="truncate px-3 py-3 text-center text-sm font-medium text-white">
                                    {game.name}
                                </p>

                            </div>

                        </div>

                    ))}

                </div>

            </div>

            {/* ======================================
          SPIN BUTTON
      ====================================== */}

            <div className="mt-8 flex flex-col items-center gap-4">

                <button
                    type="button"
                    onClick={handleSpin}
                    disabled={isSpinning || games.length === 0}
                    className={`w-full max-w-sm rounded-xl px-12 py-4 text-xl font-bold tracking-widest text-white transition-all duration-300 ${isSpinning
                        ? "cursor-not-allowed bg-blue-900 opacity-70"
                        : "cursor-pointer bg-blue-600 shadow-[0_0_20px_rgba(37,99,235,0.25)] hover:scale-105 hover:bg-blue-500 hover:shadow-[0_0_35px_rgba(37,99,235,0.5)] active:scale-95"
                        }`}
                >

                    <span
                        className={`flex items-center justify-center gap-3 ${isSpinning ? "animate-pulse" : ""
                            }`}
                    >

                        <Shuffle size={22} strokeWidth={2.5} />

                        {isSpinning ? "SPINNING..." : "SPIN"}

                    </span>

                </button>

                {/* Winner Modal */}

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