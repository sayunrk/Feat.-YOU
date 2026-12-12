"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { Album } from "../types";

type ItunesAlbum = {
  collectionId: number;
  collectionName: string;
  artworkUrl100: string;
  artistName: string;
};

type ItunesResponse = { results: ItunesAlbum[] };
type Preset = { artist: string; title: string };

const PRESETS: Preset[] = [
  { artist: "Kanye West", title: "My Beautiful Dark Twisted Fantasy" },
  { artist: "Olivia Rodrigo", title: "SOUR" },
  { artist: "Frank Ocean", title: "Blonde" },
  { artist: "Daniel Caesar", title: "Freudian" },
];

type AlbumSearchProps = {
  message: string;
  onMessageChange: (message: string) => void;
  onAddCover: (url: string) => void;
  selectedUrl: string | null;
};

function normalize(value: string) {
  return value.toLocaleLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
}

function toAlbum(album: ItunesAlbum): Album {
  return {
    id: album.collectionId,
    artist: album.artistName,
    title: album.collectionName,
    url: album.artworkUrl100.replace("100x100", "600x600"),
  };
}

async function findPreset(preset: Preset, signal: AbortSignal): Promise<Album | null> {
  const term = `${preset.artist} ${preset.title}`;
  const response = await fetch(
    `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=album&limit=50`,
    { signal },
  );
  if (!response.ok) return null;
  const data = (await response.json()) as ItunesResponse;
  const expectedArtist = normalize(preset.artist);
  const expectedTitle = normalize(preset.title);
  const match = data.results.find(
    (result) => normalize(result.artistName) === expectedArtist && normalize(result.collectionName) === expectedTitle,
  );
  return match ? toAlbum(match) : null;
}

export default function AlbumSearch({ message, onMessageChange, onAddCover, selectedUrl }: AlbumSearchProps) {
  const [trayAlbums, setTrayAlbums] = useState<Album[]>([]);
  const [results, setResults] = useState<Album[]>([]);
  const [query, setQuery] = useState("");
  const [panelOpen, setPanelOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all(PRESETS.map((preset) => findPreset(preset, controller.signal).catch(() => null))).then((found) => {
      if (!controller.signal.aborted) setTrayAlbums(found.filter((album): album is Album => album !== null));
    });
    return () => controller.abort();
  }, []);

  async function search(event: FormEvent) {
    event.preventDefault();
    if (!query.trim()) return;
    onMessageChange("Searching albums…");
    try {
      const response = await fetch(
        `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&entity=album&limit=18`,
      );
      if (!response.ok) throw new Error("Album search failed");
      const data = (await response.json()) as ItunesResponse;
      const albums = data.results.map(toAlbum);
      setResults(albums);
      onMessageChange(albums.length ? "Choose an album to add it." : "No albums found. Try another search.");
    } catch {
      onMessageChange("Search failed. Check your connection and try again.");
    }
  }

  function choose(album: Album) {
    setTrayAlbums((current) => current.some((item) => item.id === album.id) ? current : [...current, album]);
    onAddCover(album.url);
    setPanelOpen(false);
  }

  return (
    <>
      {panelOpen && (
        <section className="search-panel" aria-label="Search album covers">
          <form className="search-form" onSubmit={search}>
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Artist or album"
              aria-label="Artist or album"
            />
            <button type="submit" aria-label="Search">↵</button>
          </form>
          <p className="search-status" role="status">{message}</p>
          <div className="search-results">
            {results.map((album) => (
              <button key={album.id} className="search-result" onClick={() => choose(album)}>
                <img src={album.url} alt="" crossOrigin="anonymous" />
                <span><strong>{album.title}</strong><small>{album.artist}</small></span>
              </button>
            ))}
          </div>
        </section>
      )}

      <nav className="bottom-tray" aria-label="Cover tray">
        <button
          className="tray-icon-button search-trigger"
          aria-label={panelOpen ? "Close album search" : "Search albums"}
          aria-expanded={panelOpen}
          onClick={() => setPanelOpen((open) => !open)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.3" /><path d="m15.5 15.5 4.2 4.2" /></svg>
        </button>
        <div className="tray-covers">
          {trayAlbums.map((album) => (
            <button
              key={album.id}
              className={`tray-cover${selectedUrl === album.url ? " is-selected" : ""}`}
              aria-label={`${album.artist} — ${album.title}`}
              aria-pressed={selectedUrl === album.url}
              title={`${album.artist} — ${album.title}`}
              onClick={() => choose(album)}
            >
              <img src={album.url} alt="" crossOrigin="anonymous" />
            </button>
          ))}
        </div>
      </nav>
    </>
  );
}
