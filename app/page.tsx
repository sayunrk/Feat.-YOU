"use client";

import { useRef, useState } from "react";
import AlbumSearch from "./components/AlbumSearch";
import CoverCanvas from "./components/CoverCanvas";
import Controls from "./components/Controls";
import { useCamera } from "./hooks/useCamera";
import type { AlbumItem, ViewMode } from "./types";

export default function Page() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const itemsRef = useRef<AlbumItem[]>([]);
  const modeRef = useRef<ViewMode>("stack");
  const [view, setView] = useState<ViewMode>("stack");
  const [message, setMessage] = useState("Search an artist, then tap a cover to add it.");
  const [cameraWindow, setCameraWindow] = useState(0.65);
  const [selectedUrl, setSelectedUrl] = useState<string | null>(null);
  const videoRef = useCamera(setMessage);

  function addCover(url: string) {
    setSelectedUrl(url);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const count = itemsRef.current.length;
      itemsRef.current.push({
        key: Date.now(),
        img,
        x: 200 + (count % 5) * 120,
        y: 100 + (count % 3) * 60,
        size: 440,
        win: cameraWindow,
      });
    };
    img.onerror = () => setMessage("That cover didn't load. Pick another.");
    img.src = url;
  }

  function changeView(mode: ViewMode) {
    modeRef.current = mode;
    setView(mode);
  }

  return (
    <main className="studio">
      <CoverCanvas
        canvasRef={canvasRef}
        videoRef={videoRef}
        itemsRef={itemsRef}
        modeRef={modeRef}
      />
      <a className="brand-lockup" href="/" aria-label="Feat. You home">Feat. You</a>
      <Controls
        view={view}
        onViewChange={changeView}
        itemsRef={itemsRef}
        cameraWindow={cameraWindow}
        onCameraWindowChange={setCameraWindow}
        canvasRef={canvasRef}
        onAddCover={addCover}
      />
      <AlbumSearch
        message={message}
        onMessageChange={setMessage}
        onAddCover={addCover}
        selectedUrl={selectedUrl}
      />
    </main>
  );
}
