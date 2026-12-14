export interface SteamGame {
  appid: number;
  name: string;
  playtime_forever: number;
  img_icon_url: string;
  genres?: string[];
  categories?: string[];
  tags?: string[];
}

export interface SteamLibrary {
  game_count: number;
  games: SteamGame[];
  metadata_status?: "ok" | "partial" | "unavailable";
}

export interface GameFilters {
  neverPlayed: boolean;
  minPlaytime: number | null;
  maxPlaytime: number | null;
  weightedMode: boolean;
  genres: string[];
  modes: string[];
  tags: string[];
}

export interface SteamUser {
  steamId: string;
  username: string;
  avatar: string;
  avatarMedium: string;
  avatarFull: string;
  profileUrl: string;
  personaState: number;
}

export interface GameMetadata {
  app_id: number;
  name: string;
  genres: string[];
  categories: string[];
  tags?: string[];
  is_free: boolean | null;
  release_date: string | null;
  developers: string[];
  publishers: string[];
  updated_at: string;
}
