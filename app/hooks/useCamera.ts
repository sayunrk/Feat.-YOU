import { useEffect, useRef } from "react";

const WIDTH = 1280;
const HEIGHT = 720;

export function useCamera(onError: (message: string) => void) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    videoRef.current = video;

    let stream: MediaStream | undefined;
    let closed = false;

    navigator.mediaDevices
      ?.getUserMedia({ video: { width: WIDTH, height: HEIGHT } })
      .then((mediaStream) => {
        if (closed) {
          mediaStream.getTracks().forEach((track) => track.stop());
          return;
        }
        stream = mediaStream;
        video.srcObject = mediaStream;
        video.play().catch(() => {});
      })
      .catch(() => onError("Camera blocked. Allow camera access and reload."));

    return () => {
      closed = true;
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [onError]);

  return videoRef;
}
