import Image from "next/image";
import Link from "next/link";

import {
  Code2,
  Bug,
  Coffee,
  ShieldCheck,
  Heart,
} from "lucide-react";

export default function Footer() {
  const coffeeUrl = process.env.BUY_ME_A_COFFEE_URL;

  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-zinc-800/80 bg-zinc-950">

      <div className="mx-auto max-w-7xl px-6 py-10">

        {/* Main Footer */}

        <div className="flex flex-wrap items-center justify-between gap-8">

          {/* Brand */}

          <div>

            <div className="flex items-center gap-3">

              <Image
                src="/logo.svg"
                alt=""
                width={34}
                height={34}
              />

              <span className="text-xl font-bold text-white">

                Steam{" "}

                <span className="text-blue-500">
                  Roulette
                </span>

              </span>

            </div>

            <p className="mt-3 text-sm text-zinc-500">
              Stop scrolling. Start playing.
            </p>

          </div>

          {/* Navigation Links */}

          <div className="flex flex-wrap items-center gap-6">

            <a
              href="https://github.com/batucetinkaya/steam-roulette"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-zinc-400 transition hover:text-white"
            >

              <Code2 size={17} />

              GitHub

            </a>

            <a
              href="https://github.com/batucetinkaya/steam-roulette/issues/new"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-zinc-400 transition hover:text-white"
            >

              <Bug size={17} />

              Report a Bug

            </a>

            <Link
              href="/privacy"
              className="flex items-center gap-2 text-sm text-zinc-400 transition hover:text-white"
            >

              <ShieldCheck size={17} />

              Privacy Policy

            </Link>

            {/* Buy Me a Coffee */}

            {coffeeUrl && (

              <a
                href={coffeeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-xl border border-yellow-500/25 bg-yellow-500/10 px-4 py-2.5 text-sm font-semibold text-yellow-400 transition hover:bg-yellow-500/20"
              >

                <Coffee size={18} />

                Buy Me a Coffee

              </a>

            )}

          </div>

        </div>

        {/* Divider */}

        <div className="my-7 border-t border-zinc-800/80" />

        {/* Bottom Footer */}

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div className="flex items-center gap-1.5 text-xs text-zinc-500">

            <span>
              © {currentYear} Steam Roulette. Built with
            </span>

            <Heart
              size={13}
              className="text-blue-500"
              fill="currentColor"
            />

            <span>by</span>

            <a
              href="https://github.com/batucetinkaya"
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-300 transition hover:text-blue-400"
            >
              Batu Çetinkaya
            </a>

          </div>

          <p className="text-xs text-zinc-500">
            Steam Roulette is not affiliated with Valve Corporation.
          </p>

        </div>

      </div>

    </footer>
  );
}