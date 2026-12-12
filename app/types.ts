export type Album = { id: number; artist: string; title: string; url: string };

export type AlbumItem = {
  key: number;
  img: HTMLImageElement;
  x: number;
  y: number;
  size: number;
  win: number;
};

export type ViewMode = "stack" | "split";
