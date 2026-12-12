"use client";

import { useRef, useState, type CSSProperties } from "react";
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
  const [accent, setAccent] = useState("#f4bd4f");
  const videoRef = useCamera(setMessage);

  function addCover(url: string) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const sample = document.createElement("canvas");
        sample.width = 1;
        sample.height = 1;
        const context = sample.getContext("2d", { willReadFrequently: true });
        context?.drawImage(img, 0, 0, 1, 1);
        const [red, green, blue] = context?.getImageData(0, 0, 1, 1).data ?? [];
        if (red !== undefined && green !== undefined && blue !== undefined) {
          setAccent(`rgb(${red}, ${green}, ${blue})`);
        }
      } catch {
        // Some remote artwork does not allow pixel sampling; the default accent remains.
      }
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
    <main className="studio" style={{ "--accent": accent } as CSSProperties}>
      <CoverCanvas
        canvasRef={canvasRef}
        videoRef={videoRef}
        itemsRef={itemsRef}
        modeRef={modeRef}
      />
      <header className="studio-header">
        <a className="brand-lockup" href="#" aria-label="Feat. You home">
          <span className="brand-mark">FY</span>
          <span className="brand-name">Feat. You<span className="brand-period">.</span></span>
        </a>
        <div className="live-indicator"><span /> LIVE CAMERA</div>
      </header>
      <Controls
        view={view}
        onViewChange={changeView}
        itemsRef={itemsRef}
        cameraWindow={cameraWindow}
        onCameraWindowChange={setCameraWindow}
        canvasRef={canvasRef}
        onAddCover={addCover}
      />
      <AlbumSearch message={message} onMessageChange={setMessage} onAddCover={addCover} />
    </main>
  );
}
