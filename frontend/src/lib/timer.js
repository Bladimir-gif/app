import { useEffect, useState } from "react";

export function fmtElapsed(fromIso, toIso = null) {
  if (!fromIso) return "—";
  const from = new Date(fromIso).getTime();
  const to = toIso ? new Date(toIso).getTime() : Date.now();
  const ms = Math.max(0, to - from);
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const sec = s % 60;
  if (m < 60) return `${m}m ${String(sec).padStart(2, "0")}s`;
  const h = Math.floor(m / 60);
  return `${h}h ${m % 60}m`;
}

export function colorForMinutes(minutes) {
  if (minutes < 20) return "bg-emerald-100 text-emerald-700 border-emerald-200";
  if (minutes < 40) return "bg-amber-100 text-amber-800 border-amber-200";
  return "bg-leonel-red-soft text-leonel-red border-leonel-red/30";
}

/** Live timer hook – ticks every second. */
export default function useLiveTimer(active = true, intervalMs = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(t);
  }, [active, intervalMs]);
  return now;
}

export function minutesBetween(fromIso, toIso = null) {
  if (!fromIso) return 0;
  const from = new Date(fromIso).getTime();
  const to = toIso ? new Date(toIso).getTime() : Date.now();
  return Math.max(0, Math.floor((to - from) / 60000));
}
