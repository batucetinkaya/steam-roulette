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