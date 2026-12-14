import Image from "next/image";
import { LoaderCircle } from "lucide-react";

export default function LoadingScreen() {
  return (
    <main className="dashboard-background flex min-h-[80vh] items-center justify-center">

      <div
        role="status"
        className="flex flex-col items-center text-center"
      >

        {/* Logo */}

        <div className="relative">

          <div className="absolute inset-0 animate-pulse rounded-full bg-blue-500/25 blur-3xl" />

          <Image
            src="/logo.svg"
            alt=""
            width={85}
            height={85}
            priority
            className="floating-logo relative"
          />

        </div>

        {/* Title */}

        <h2 className="mt-8 text-2xl font-bold text-white">

          Steam{" "}

          <span className="text-blue-500">
            Roulette
          </span>

        </h2>

        {/* Loading Indicator */}

        <div className="mt-5 flex items-center gap-3 text-sm text-zinc-400">

          <LoaderCircle
            size={18}
            className="animate-spin text-blue-400"
          />

          Loading your Steam library...

        </div>

      </div>

    </main>
  );
}