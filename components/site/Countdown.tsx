"use client";
import { useEffect, useState } from "react";

export default function Countdown({ date }: { date: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (now === null) return <div className="countdown" style={{ minHeight: 74 }} />;
  const diff = new Date(date).getTime() - now;
  if (diff <= 0) return <p className="muted">C&apos;est le grand jour ! 🎉</p>;
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff / 3600000) % 24);
  const m = Math.floor((diff / 60000) % 60);
  const s = Math.floor((diff / 1000) % 60);
  return (
    <div className="countdown" aria-label="Compte à rebours">
      <div><b>{d}</b><span>jours</span></div>
      <div><b>{h}</b><span>heures</span></div>
      <div><b>{m}</b><span>min</span></div>
      <div><b>{s}</b><span>sec</span></div>
    </div>
  );
}
