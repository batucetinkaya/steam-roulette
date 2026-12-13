export interface SteamGame {
  appid: number;
  name: string;
  playtime_forever: number;
  img_icon_url: string;
}

export interface SteamLibrary {
  game_count: number;
  games: SteamGame[];
}

export interface GameFilters {
  neverPlayed: boolean;
  minPlaytime: number | null;
  maxPlaytime: number | null;
  weightedMode: boolean;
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