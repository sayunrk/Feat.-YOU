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
      <div className="studio-controls" aria-label="Camera controls">
        <button
          className={view === "stack" ? "icon-button is-active" : "icon-button"}
          aria-label="Stack layout"
          aria-pressed={view === "stack"}
          title="Stack layout"
          onClick={() => onViewChange("stack")}
        >▣</button>
        <button
          className={view === "split" ? "icon-button is-active" : "icon-button"}
          aria-label="Split screen layout"
          aria-pressed={view === "split"}
          title="Split screen layout"
          onClick={() => onViewChange("split")}
        >▥</button>
        <button
          className="icon-button"
          aria-label="Remove top cover"
          title="Remove top cover"
          onClick={() => itemsRef.current.pop()}
        >×</button>
        <label className="icon-button upload-icon" aria-label="Upload a cover" title="Upload a cover">
          +<input type="file" accept="image/*" onChange={upload} />
        </label>
        <details className="size-control">
          <summary className="icon-button" aria-label="Camera window size" title="Camera window size">◉</summary>
          <input
            aria-label="Camera window size"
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
        </details>
      </div>

      <button className="shutter-button" aria-label="Save photo" title="Save photo" onClick={save}>
        <span className="shutter-core" />
      </button>
    </>
  );
}
