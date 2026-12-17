"use client";

import { useEffect, useRef } from "react";

// Background video of a reel: loops silently behind the captions.
// The files live in public/backgrounds (the team's own videos).
// It plays and pauses together with the reel.
export default function BackgroundVideo({ file, playing }: { file: string; playing: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (playing) void video.play().catch(() => {});
    else video.pause();
  }, [playing, file]);

  return (
    <video
      ref={ref}
      key={file}
      src={`/backgrounds/${file}`}
      className="absolute inset-0 h-full w-full object-cover"
      autoPlay
      loop
      muted
      playsInline
    />
  );
}
