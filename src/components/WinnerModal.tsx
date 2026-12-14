"use client";

import { useEffect, useRef } from "react";

import {
    X,
    Play,
    RotateCcw,
    ExternalLink,
    Clock,
    Trophy,
} from "lucide-react";

import GameCover from "@/components/GameCover";

import type { SteamGame } from "@/types/steam";

interface WinnerModalProps {
    game: SteamGame;
    onClose: () => void;
    onSpinAgain: () => void;
}

export default function WinnerModal({
    game,
    onClose,
    onSpinAgain,
}: WinnerModalProps) {

    const dialogRef = useRef<HTMLDialogElement>(null);

    const playtimeHours = (
        game.playtime_forever / 60
    ).toFixed(1);

    useEffect(() => {
        const dialog = dialogRef.current;

        const timer = setTimeout(() => {
            dialog?.showModal();
        }, 500);

        return () => {
            clearTimeout(timer);
            dialog?.close();
        };
    }, []);

    return (
        <dialog
            ref={dialogRef}
            onCancel={onClose}
            aria-labelledby="winner-title"
            className="winner-modal fixed inset-0 m-auto w-[92%] max-w-lg overflow-y-auto rounded-2xl border border-blue-500/40 bg-zinc-900 p-0 text-white shadow-[0_0_80px_rgba(59,130,246,0.25)] backdrop:bg-black/80 backdrop:backdrop-blur-md"
        >

            <div className="relative">

                {/* Close Button */}

                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close"
                    className="absolute right-4 top-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-black/70 text-white transition hover:bg-red-500"
                >
                    <X size={19} />
                </button>

                {/* Game Cover */}

                <div className="relative">

                    <GameCover
                        appId={game.appid}
                        name={game.name}
                        eager
                    />

                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-zinc-900 to-transparent" />

                </div>

                {/* Content */}

                <div className="px-7 pb-7 pt-4 text-center">

                    {/* Winner Label */}

                    <div className="mb-4 flex items-center justify-center gap-2 text-blue-400">

                        <Trophy size={17} />

                        <p className="text-xs font-bold tracking-[0.25em]">
                            YOUR NEXT GAME IS
                        </p>

                    </div>

                    {/* Title */}

                    <h2
                        id="winner-title"
                        className="text-3xl font-bold tracking-tight"
                    >
                        {game.name}
                    </h2>

                    {/* Playtime */}

                    <div className="mt-5 flex justify-center">

                        {game.playtime_forever === 0 ? (

                            <span className="flex items-center gap-2 rounded-full border border-green-500/20 bg-green-500/10 px-4 py-2 text-sm text-green-400">

                                <Clock size={15} />

                                Never played

                            </span>

                        ) : (

                            <span className="flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-800 px-4 py-2 text-sm text-zinc-300">

                                <Clock size={15} />

                                {playtimeHours} hours played

                            </span>

                        )}

                    </div>

                    {/* Buttons */}

                    <div className="mt-8 flex flex-col gap-3">

                        {/* Play Now */}

                        <a
                            href={`steam://run/${game.appid}`}
                            className="flex items-center justify-center gap-3 rounded-xl bg-green-600 py-4 text-lg font-bold transition hover:bg-green-500 hover:shadow-[0_0_25px_rgba(34,197,94,0.25)] active:scale-95"
                        >

                            <Play size={20} fill="currentColor" />

                            Play Now

                        </a>

                        {/* Spin Again */}

                        <button
                            type="button"
                            onClick={onSpinAgain}
                            className="flex cursor-pointer items-center justify-center gap-3 rounded-xl bg-blue-600 py-4 text-lg font-bold transition hover:bg-blue-500 hover:shadow-[0_0_25px_rgba(59,130,246,0.25)] active:scale-95"
                        >

                            <RotateCcw size={20} />

                            Spin Again

                        </button>

                        {/* Steam Store */}

                        <a
                            href={`https://store.steampowered.com/app/${game.appid}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center gap-2 rounded-xl border border-zinc-700 py-3 text-sm text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
                        >

                            <ExternalLink size={16} />

                            View on Steam

                        </a>

                    </div>

                </div>

            </div>

        </dialog>
    );
}