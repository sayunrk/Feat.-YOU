"use client";

import { useState } from "react";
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

  async function search() {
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
    <>
      <div style={{ display: "flex", gap: 8 }}>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => event.key === "Enter" && search()}
          placeholder="Artist name"
          aria-label="Artist name"
          style={{ flex: 1, padding: 8, border: "1px solid #888" }}
        />
        <button onClick={search}>Search</button>
      </div>
      <p role="status">{message}</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))", gap: 8 }}>
        {albums.map((album) => (
          <button
            key={album.id}
            onClick={() => onAddCover(album.url)}
            title={album.title}
            style={{ padding: 0, border: 0 }}
          >
            <img
              src={album.url}
              alt={album.title}
              crossOrigin="anonymous"
              style={{ width: "100%", display: "block" }}
            />
          </button>
        ))}
      </div>
    </>
  );
}
