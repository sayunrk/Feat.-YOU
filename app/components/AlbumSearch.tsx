"use client";

import { useState, type FormEvent } from "react";
import type { Album } from "../types";

type SearchResult = {
  collectionId: number;
  collectionName: string;
  artworkUrl100: string;
};

type AlbumSearchProps = {
  message: string;
  onMessageChange: (message: string) => void;
  onAddCover: (url: string) => void;
};

export default function AlbumSearch({ message, onMessageChange, onAddCover }: AlbumSearchProps) {
  const [query, setQuery] = useState("");
  const [albums, setAlbums] = useState<Album[]>([]);

  async function search(event?: FormEvent) {
    event?.preventDefault();
    if (!query.trim()) return;
    onMessageChange("Searching…");
    try {
      const response = await fetch(
        `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&entity=album&limit=18`,
      );
      const data = (await response.json()) as { results: SearchResult[] };
      setAlbums(
        data.results.map((album) => ({
          id: album.collectionId,
          title: album.collectionName,
          url: album.artworkUrl100.replace("100x100", "600x600"),
        })),
      );
      onMessageChange(data.results.length ? "Tap a cover to add it." : "No albums found. Try another name.");
    } catch {
      onMessageChange("Search failed. Check your connection and try again.");
    }
  }

  return (
    <section className="bottom-tray" aria-label="Album cover search">
      <div className="tray-topline">
        <div>
          <p className="eyebrow">MAKE IT YOURS</p>
          <h2>Pick your cover<span>.</span></h2>
        </div>
        <form className="search-form" onSubmit={search}>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search an artist or album"
            aria-label="Search an artist or album"
          />
          <button type="submit" className="search-button">SEARCH <span aria-hidden="true">↗</span></button>
        </form>
      </div>
      <p className="tray-message" role="status">{message}</p>
      {albums.length > 0 ? (
        <div className="album-results" aria-label="Search results">
          {albums.map((album) => (
            <button
              className="album-card"
              key={album.id}
              onClick={() => onAddCover(album.url)}
              title={`Add ${album.title}`}
            >
              <img src={album.url} alt="" crossOrigin="anonymous" />
              <span>{album.title}</span>
            </button>
          ))}
        </div>
      ) : (
        <p className="tray-hint">SEARCH FOR AN ALBUM. STEP INTO THE ART.</p>
      )}
    </section>
  );
}
