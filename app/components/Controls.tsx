"use client";

import type { ChangeEvent, RefObject } from "react";
import type { AlbumItem, ViewMode } from "../types";

type ControlsProps = {
  view: ViewMode;
  onViewChange: (view: ViewMode) => void;
  itemsRef: RefObject<AlbumItem[]>;
  cameraWindow: number;
  onCameraWindowChange: (value: number) => void;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  onAddCover: (url: string) => void;
};

export default function Controls({
  view,
  onViewChange,
  itemsRef,
  cameraWindow,
  onCameraWindowChange,
  canvasRef,
  onAddCover,
}: ControlsProps) {
  function save() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = "my-cover.png";
    link.click();
  }

  function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) onAddCover(URL.createObjectURL(file));
    event.target.value = "";
  }

  return (
    <>
      <style>{`button { border: 1px solid #888; border-radius: 6px; padding: 4px 10px; cursor: pointer }`}</style>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "12px 0" }}>
        {(["stack", "split"] as ViewMode[]).map((mode) => (
          <button
            key={mode}
            aria-pressed={view === mode}
            onClick={() => onViewChange(mode)}
            style={{ fontWeight: view === mode ? 700 : 400 }}
          >
            {mode === "stack" ? "Stack" : "Split screen"}
          </button>
        ))}
        <button onClick={() => itemsRef.current.pop()}>Remove top cover</button>
        <button onClick={save}>Save photo</button>
        <label>
          Camera size{" "}
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={cameraWindow}
            onChange={(event) => {
              const value = Number(event.target.value);
              onCameraWindowChange(value);
              const top = itemsRef.current[itemsRef.current.length - 1];
              if (top) top.win = value;
            }}
          />
        </label>
        <label>
          Upload a cover{" "}
          <input type="file" accept="image/*" onChange={upload} />
        </label>
      </div>
    </>
  );
}
