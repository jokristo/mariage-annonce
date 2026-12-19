"use client";
import { useRef, useState } from "react";

export default function Music({ src }: { src: string }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [on, setOn] = useState(false);
  return (
    <>
      <audio ref={ref} src={src} loop preload="none" />
      <button
        className="music-btn"
        aria-label={on ? "Couper la musique" : "Lancer la musique"}
        onClick={() => {
          const a = ref.current;
          if (!a) return;
          if (on) { a.pause(); setOn(false); } else { a.play().then(() => setOn(true)).catch(() => {}); }
        }}
      >
        {on ? "❚❚" : "♪"}
      </button>
    </>
  );
}
