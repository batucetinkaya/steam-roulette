"use client";

import type { SteamErrorCode } from "@/services/steamService";

interface LibraryErrorProps {
  errorCode: SteamErrorCode;
  onRetry: () => void;
}

export default function LibraryError({
  errorCode,
  onRetry,
}: LibraryErrorProps) {

  const errorConfig = {
    LIBRARY_UNAVAILABLE: {
      icon: "🔒",
      title: "We can't access your library",
      description:
        "Your Steam game details may be private. Make sure your profile and game details are set to Public.",
    },

    EMPTY_LIBRARY: {
      icon: "🎮",
      title: "Your library is empty",
      description:
        "We couldn't find any games in your Steam library. Add some games and come back to spin.",
    },

    STEAM_API_ERROR: {
      icon: "⚠️",
      title: "Steam is unavailable",
      description:
        "We're having trouble connecting to Steam. Please try again in a few moments.",
    },

    NETWORK_ERROR: {
      icon: "📡",
      title: "Connection error",
      description:
        "We couldn't reach the server. Check your internet connection and try again.",
    },

    INTERNAL_ERROR: {
      icon: "⚠️",
      title: "Something went wrong",
      description:
        "An unexpected error occurred while loading your library.",
    },

    UNAUTHORIZED: {
      icon: "🔑",
      title: "Session expired",
      description:
        "Please sign in again to continue.",
    },
  };

  const error = errorConfig[errorCode];

  return (
    <main className="flex min-h-[80vh] items-center justify-center bg-zinc-950 px-6 py-12 text-white">

      <div className="relative w-full max-w-lg">

        {/* Background Glow */}

        <div className="pointer-events-none absolute inset-0 rounded-full bg-blue-600/10 blur-[100px]" />

        {/* Error Card */}

        <div className="relative rounded-3xl border border-zinc-800 bg-zinc-900/80 p-8 text-center shadow-2xl md:p-10">

          {/* Icon */}

          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl border border-zinc-700 bg-zinc-800 text-4xl">
            {error.icon}
          </div>

          {/* Title */}

          <h1 className="text-2xl font-bold tracking-tight">
            {error.title}
          </h1>

          {/* Description */}

          <p className="mt-4 text-sm leading-6 text-zinc-400">
            {error.description}
          </p>

          {/* Privacy Instructions */}

          {errorCode === "LIBRARY_UNAVAILABLE" && (

            <div className="mt-6 rounded-xl border border-zinc-800 bg-zinc-950/70 p-5 text-left">

              <p className="mb-4 text-sm font-semibold text-zinc-200">
                How to fix this
              </p>

              <ol className="list-decimal space-y-3 pl-5 text-sm text-zinc-400">

                <li>
                  Open your Steam privacy settings.
                </li>

                <li>
                  Set{" "}
                  <span className="font-medium text-white">
                    My Profile
                  </span>
                  {" "}to Public.
                </li>

                <li>
                  Set{" "}
                  <span className="font-medium text-white">
                    Game details
                  </span>
                  {" "}to Public.
                </li>

                <li>
                  Return here and click Try Again.
                </li>

              </ol>

              <p className="mt-4 text-xs leading-5 text-zinc-500">
                Public game details may also be visible
                to other Steam users.
              </p>

            </div>

          )}

          {/* Action Buttons */}

          <div className="mt-8 flex flex-col gap-3">

            {errorCode === "LIBRARY_UNAVAILABLE" && (

              <a
                href="https://steamcommunity.com/my/edit/settings"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-blue-600 px-6 py-3.5 font-semibold transition hover:bg-blue-500"
              >
                Open Privacy Settings ↗
              </a>

            )}

            {errorCode === "EMPTY_LIBRARY" && (

              <a
                href="https://store.steampowered.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-blue-600 px-6 py-3.5 font-semibold transition hover:bg-blue-500"
              >
                Visit Steam Store ↗
              </a>

            )}

            {errorCode === "UNAUTHORIZED" ? (

              <a
                href="/api/auth/steam"
                className="rounded-xl bg-blue-600 px-6 py-3.5 font-semibold transition hover:bg-blue-500"
              >
                Sign in again
              </a>

            ) : (

              <button
                type="button"
                onClick={onRetry}
                className="cursor-pointer rounded-xl border border-zinc-700 bg-zinc-800 px-6 py-3.5 font-semibold transition hover:border-blue-500 hover:bg-zinc-700"
              >
                ↻ Try Again
              </button>

            )}

          </div>

        </div>

      </div>

    </main>
  );
}