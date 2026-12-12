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
      <div className="studio-tools" aria-label="Canvas controls">
        <div className="segmented-control" aria-label="Layout">
          {(["stack", "split"] as ViewMode[]).map((mode) => (
            <button
              className={view === mode ? "tool-button is-active" : "tool-button"}
              key={mode}
              aria-pressed={view === mode}
              onClick={() => onViewChange(mode)}
            >
              {mode === "stack" ? "STACK" : "SPLIT"}
            </button>
          ))}
        </div>
        <button className="tool-button" onClick={() => itemsRef.current.pop()}>
          REMOVE COVER
        </button>
        <label className="tool-button upload-button">
          ADD YOUR ART
          <input type="file" accept="image/*" onChange={upload} />
        </label>
        <details className="camera-tune">
          <summary className="tool-button">CAMERA SIZE</summary>
          <input
            aria-label="Camera size"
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
      <button className="shutter-button" aria-label="Save photo" onClick={save}>
        <span className="shutter-core" />
      </button>
    </>
  );
}
