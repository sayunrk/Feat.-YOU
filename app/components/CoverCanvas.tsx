"use client";

import { useCallback, useEffect, useRef, type PointerEvent, type RefObject } from "react";
import type { AlbumItem, ViewMode } from "../types";

const WIDTH = 1280;
const HEIGHT = 720;

type DragState = { item: AlbumItem; dx: number; dy: number };

type CoverCanvasProps = {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  videoRef: RefObject<HTMLVideoElement | null>;
  itemsRef: RefObject<AlbumItem[]>;
  modeRef: RefObject<ViewMode>;
};

function drawCamera(
  ctx: CanvasRenderingContext2D,
  video: HTMLVideoElement,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  if (!video.videoWidth) return;
  const scale = Math.max(width / video.videoWidth, height / video.videoHeight);
  const sourceWidth = width / scale;
  const sourceHeight = height / scale;
  ctx.save();
  ctx.translate(x + width, y);
  ctx.scale(-1, 1);
  ctx.drawImage(
    video,
    (video.videoWidth - sourceWidth) / 2,
    (video.videoHeight - sourceHeight) / 2,
    sourceWidth,
    sourceHeight,
    0,
    0,
    width,
    height,
  );
  ctx.restore();
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  video: HTMLVideoElement,
  item: AlbumItem,
  x: number,
  y: number,
  size: number,
) {
  ctx.drawImage(item.img, x, y, size, size);
  const cameraSize = size * item.win;
  if (cameraSize > 0) {
    drawCamera(
      ctx,
      video,
      x + (size - cameraSize) / 2,
      y + (size - cameraSize) / 2,
      cameraSize,
      cameraSize,
    );
  }
}

export default function CoverCanvas({ canvasRef, videoRef, itemsRef, modeRef }: CoverCanvasProps) {
  const dragRef = useRef<DragState | null>(null);

  useEffect(() => {
    let frame = 0;
    const draw = () => {
      const ctx = canvasRef.current?.getContext("2d");
      const video = videoRef.current;
      if (ctx && video) {
        ctx.clearRect(0, 0, WIDTH, HEIGHT);
        drawCamera(ctx, video, 0, 0, WIDTH, HEIGHT);
        const items = itemsRef.current;
        if (modeRef.current === "stack") {
          items.forEach((item) => drawCover(ctx, video, item, item.x, item.y, item.size));
        } else {
          const shown = items.slice(-3);
          const columnWidth = WIDTH / shown.length;
          shown.forEach((item, index) => {
            ctx.fillStyle = "#000";
            ctx.fillRect(index * columnWidth, 0, columnWidth, HEIGHT);
            const size = Math.min(columnWidth, HEIGHT);
            drawCover(
              ctx,
              video,
              item,
              index * columnWidth + (columnWidth - size) / 2,
              (HEIGHT - size) / 2,
              size,
            );
          });
        }
      }
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [canvasRef, itemsRef, modeRef, videoRef]);

  const point = useCallback((event: PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const scale = Math.max(rect.width / WIDTH, rect.height / HEIGHT);
    const cropX = (WIDTH * scale - rect.width) / 2;
    const cropY = (HEIGHT * scale - rect.height) / 2;
    return {
      x: (event.clientX - rect.left + cropX) / scale,
      y: (event.clientY - rect.top + cropY) / scale,
    };
  }, []);

  function onPointerDown(event: PointerEvent<HTMLCanvasElement>) {
    if (modeRef.current !== "stack") return;
    const pointer = point(event);
    const items = itemsRef.current;
    for (let index = items.length - 1; index >= 0; index -= 1) {
      const item = items[index];
      if (
        pointer.x >= item.x &&
        pointer.x <= item.x + item.size &&
        pointer.y >= item.y &&
        pointer.y <= item.y + item.size
      ) {
        items.push(...items.splice(index, 1));
        dragRef.current = { item, dx: pointer.x - item.x, dy: pointer.y - item.y };
        event.currentTarget.setPointerCapture(event.pointerId);
        return;
      }
    }
  }

  function onPointerMove(event: PointerEvent<HTMLCanvasElement>) {
    const drag = dragRef.current;
    if (!drag) return;
    const pointer = point(event);
    drag.item.x = pointer.x - drag.dx;
    drag.item.y = pointer.y - drag.dy;
  }

  return (
    <canvas
      className="studio-canvas"
      ref={canvasRef}
      width={WIDTH}
      height={HEIGHT}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={() => (dragRef.current = null)}
      onPointerCancel={() => (dragRef.current = null)}
      style={{ cursor: "grab" }}
    />
  );
}
