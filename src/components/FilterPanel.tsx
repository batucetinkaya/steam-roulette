"use client";

import { useMemo, useState } from "react";
import { ChevronDown, RotateCcw, SlidersHorizontal, X } from "lucide-react";
import type { SteamGame } from "@/types/steam";
import { defaultFilters, getFilterOptions, type LibraryFilters } from "@/utils/filters";

interface FilterPanelProps {
  games: SteamGame[];
  excludedGames?: ReadonlySet<number>;
  filters: LibraryFilters;
  setFilters: (filters: LibraryFilters) => void;
  gameCount: number;
  totalGames: number;
}

const groups = [
  ["genres", "Genres"],
  ["modes", "Game Modes"],
  ["tags", "Tags"],
] as const;

const inputStyle = "w-full min-w-0 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-blue-500 disabled:opacity-30";

export default function FilterPanel({
  games, excludedGames, filters, setFilters, gameCount, totalGames,
}: FilterPanelProps) {
  const options = useMemo(() => getFilterOptions(games, filters, excludedGames), [games, filters, excludedGames]);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const search = query.trim().toLowerCase();

  return (
    <section className="[overflow-anchor:none] min-w-0 self-start rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 text-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-3 text-xl font-bold">
          <SlidersHorizontal size={21} className="text-blue-400" /> Filters
        </h2>
        <button type="button" className="flex cursor-pointer items-center gap-1.5 text-blue-400 hover:text-blue-300"
          onClick={() => { setFilters(defaultFilters); setQuery(""); setOpen(null); }}>
          <RotateCcw size={15} /> Reset
        </button>
      </div>

      <label className="flex cursor-pointer items-center justify-between font-medium">
        Never Played
        <input type="checkbox" className="size-5 cursor-pointer accent-blue-600"
          checked={filters.neverPlayed}
          onChange={e => setFilters({ ...filters, neverPlayed: e.target.checked })} />
      </label>

      <fieldset className="my-4" disabled={filters.neverPlayed}>
        <legend className="mb-2 font-medium">Playtime (Hours)</legend>
        <div className="flex gap-3">
          {(["minPlaytime", "maxPlaytime"] as const).map(field => (
            <input key={field} type="number" min="0" step="any" className={inputStyle}
              placeholder={field === "minPlaytime" ? "Min" : "Max"}
              aria-label={field === "minPlaytime" ? "Minimum playtime" : "Maximum playtime"}
              value={filters[field] ?? ""}
              onChange={e => setFilters({
                ...filters, [field]: e.target.value === "" ? null : Math.max(0, Number(e.target.value)),
              })} />
          ))}
        </div>
        {!filters.neverPlayed && filters.minPlaytime !== null && filters.maxPlaytime !== null &&
          filters.minPlaytime > filters.maxPlaytime && (
            <p className="mt-2 text-xs text-red-400">Minimum cannot exceed maximum.</p>
          )}
      </fieldset>

      {groups.map(([field, title]) => {
        const selected = filters[field];
        const expanded = open === field;
        const items = field === "tags" && search
          ? options[field].filter(([name]) => name.toLowerCase().includes(search))
          : options[field];
        function toggle(name: string) {
          setFilters({ ...filters, [field]: selected.includes(name)
            ? selected.filter(value => value !== name) : [...selected, name] });
        }
        return (
          <div key={field} className="border-t border-zinc-800">
            <button type="button" aria-expanded={expanded}
              onClick={() => { setOpen(expanded ? null : field); setQuery(""); }}
              className="flex w-full cursor-pointer items-center gap-2 py-2.5 font-medium hover:text-blue-300">
              {title}
              <span className="ml-auto text-xs text-blue-400">{selected.length || "Any"}</span>
              <ChevronDown size={16} className={expanded ? "rotate-180" : ""} />
            </button>
            {!expanded && selected.length > 0 && (
              <div className="mb-2 flex flex-wrap gap-1.5">
                {selected.map(name => (
                  <button key={name} type="button" aria-label={`Remove ${name}`} onClick={() => toggle(name)}
                    className="flex cursor-pointer items-center gap-1 rounded-md bg-blue-500/15 px-2 py-1 text-xs text-blue-300 hover:bg-blue-500/25">
                    {name} <X size={12} />
                  </button>
                ))}
              </div>
            )}
            {expanded && (
              <div className="mb-3 rounded-lg border border-zinc-800 bg-zinc-950 p-2">
                {field === "genres" && (
                  <div className="mb-2 flex gap-1 rounded-lg bg-zinc-900 p-1" role="group" aria-label="Genre matching">
                    {(["all", "any"] as const).map(mode => {
                      const active = (filters.genreMatch ?? "all") === mode;
                      return (
                        <button key={mode} type="button" aria-pressed={active}
                          onClick={() => setFilters({ ...filters, genreMatch: mode })}
                          className={`flex-1 cursor-pointer rounded-md py-1.5 text-xs font-semibold ${active ? "bg-blue-600 text-white" : "text-zinc-400 hover:text-white"}`}>
                          {mode === "all" ? "Match all" : "Match any"}
                        </button>
                      );
                    })}
                  </div>
                )}
                {field === "tags" && (
                  <input type="search" aria-label="Search tags" placeholder="Search tags..."
                    value={query} onChange={e => setQuery(e.target.value)} className={inputStyle + " mb-2"} />
                )}
                <div className="max-h-48 overflow-y-auto">
                  {items.map(([name, count]) => (
                    <label key={name} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 hover:bg-zinc-800">
                      <input type="checkbox" checked={selected.includes(name)}
                        onChange={() => toggle(name)} className="size-4 accent-blue-600" />
                      {name}
                      <span className="ml-auto text-xs text-zinc-400">{count}</span>
                    </label>
                  ))}
                  {!items.length && <p className="p-2 text-zinc-400">{search ? "No matching tags" : "No data available"}</p>}
                </div>
              </div>
            )}
          </div>
        );
      })}

      <div className="flex items-center justify-between gap-4 border-t border-zinc-800 py-4">
        <div>
          <p className="font-medium">Weighted Mode</p>
          <p className="mt-1 text-xs text-zinc-400">Prioritize less played games</p>
        </div>
        <button type="button" role="switch" aria-label="Weighted Mode" aria-checked={filters.weightedMode}
          onClick={() => setFilters({ ...filters, weightedMode: !filters.weightedMode })}
          className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${filters.weightedMode ? "bg-blue-600" : "bg-zinc-700"}`}>
          <span className={`absolute top-1 size-4 rounded-full bg-white transition-all ${filters.weightedMode ? "left-6" : "left-1"}`} />
        </button>
      </div>
      <div aria-live="polite" className="rounded-xl border border-blue-500/20 bg-blue-500/10 py-2 text-center">
        <p className="text-xl font-bold text-blue-400">{gameCount} <span className="text-sm text-zinc-400">/ {totalGames}</span></p>
        <p className="text-xs text-zinc-400">Games in roulette</p>
      </div>
    </section>
  );
}
