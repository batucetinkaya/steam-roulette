"use client";

import Image from "next/image";
import { useState } from "react";

interface GameCoverProps {
  appId: number;
  name: string;
  className?: string;
  eager?: boolean;
}

export default function GameCover({
  appId,
  name,
  className = "",
  eager = false,
}: GameCoverProps) {

  const [failedAppId, setFailedAppId] =
    useState<number | null>(null);

  const imageUrl =
    `https://cdn.cloudflare.steamstatic.com/steam/apps/${appId}/header.jpg`;

  const hasError = failedAppId === appId;

  return (
    <div
      className={`relative aspect-[460/215] w-full overflow-hidden bg-zinc-800 ${className}`}
    >

      {!hasError ? (

        <Image
          key={appId}
          src={imageUrl}
          alt={name}
          fill
          unoptimized
          loading={eager ? "eager" : "lazy"}
          className="object-cover"
          onError={() => setFailedAppId(appId)}
        />

      ) : (

        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-zinc-800 via-zinc-900 to-blue-950">

          <Image
            src="/logo.svg"
            alt=""
            width={48}
            height={48}
            className="mb-3 opacity-70"
          />

          <span className="max-w-[85%] truncate text-center text-xs font-medium text-zinc-400">
            {name}
          </span>

        </div>

      )}

    </div>
  );
}