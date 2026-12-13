"use client";

import { useEffect, useRef } from "react";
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

  const playtimeHours = (game.playtime_forever / 60).toFixed(1);

  const imageUrl =
    `https://cdn.cloudflare.steamstatic.com/steam/apps/${game.appid}/header.jpg`;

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
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black/70 text-xl text-white transition hover:bg-red-500"
        >
          ✕
        </button>

        {/* Game Image */}

        <div
          className="aspect-[460/215] w-full bg-zinc-800 bg-cover bg-center"
          style={{
            backgroundImage: `url("${imageUrl}")`,
          }}
        />

        {/* Content */}

        <div className="p-7 text-center">

          <p className="mb-3 text-xs font-bold tracking-[0.3em] text-blue-400">
            YOUR NEXT GAME IS
          </p>

          <h2
            id="winner-title"
            className="text-3xl font-bold"
          >
            {game.name}
          </h2>

          {/* Playtime */}

          <div className="mt-4">
            {game.playtime_forever === 0 ? (
              <span className="rounded-full bg-green-500/10 px-4 py-2 text-sm text-green-400">
                Never played
              </span>
            ) : (
              <span className="rounded-full bg-zinc-800 px-4 py-2 text-sm text-zinc-300">
                {playtimeHours} hours played
              </span>
            )}
          </div>

          {/* Buttons */}

          <div className="mt-8 flex flex-col gap-3">

            <a
              href={`steam://run/${game.appid}`}
              className="rounded-xl bg-green-600 py-4 text-lg font-bold transition hover:bg-green-500 active:scale-95"
            >
              ▶ Play Now
            </a>

            <button
              onClick={onSpinAgain}
              className="cursor-pointer rounded-xl bg-blue-600 py-4 text-lg font-bold transition hover:bg-blue-500 active:scale-95"
            >
              ↻ Spin Again
            </button>

            <a
              href={`https://store.steampowered.com/app/${game.appid}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-zinc-700 py-3 text-sm text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
            >
              View on Steam ↗
            </a>

          </div>

        </div>
      </div>
    </dialog>
  );
}