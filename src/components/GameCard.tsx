import type { SteamGame } from "@/types/steam";

interface GameCardProps {
  game: SteamGame;
}

export default function GameCard({ game }: GameCardProps) {
  const playtimeHours = (game.playtime_forever / 60).toFixed(1);

  const imageUrl =
    `https://cdn.cloudflare.steamstatic.com/steam/apps/${game.appid}/header.jpg`;

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 transition duration-300 hover:-translate-y-1 hover:border-blue-500">

      <div
        className="aspect-[460/215] w-full bg-zinc-800 bg-cover bg-center"
        style={{ backgroundImage: `url("${imageUrl}")` }}
      />

      <div className="p-4">
        <h2 className="truncate text-lg font-semibold text-white">
          {game.name}
        </h2>

        {game.playtime_forever === 0 ? (
          <p className="mt-2 text-sm text-green-400">
            Never played
          </p>
        ) : (
          <p className="mt-2 text-sm text-zinc-400">
            {playtimeHours} hours played
          </p>
        )}
      </div>

    </div>
  );
}