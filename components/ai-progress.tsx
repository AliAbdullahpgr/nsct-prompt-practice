"use client";

import { useEffect, useState } from "react";

const HINT_SECONDS = 5;

type Props = { title: string; duration: string; rows: string[]; hintLabel: string; hints: string[] };

/** The bubbles only show that work is going on. The model reports no progress, so none is claimed. */
export function AiProgress({ title, duration, rows, hintLabel, hints }: Props) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const started = Date.now();
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => clearInterval(timer);
  }, []);

  const hintIndex = Math.floor(seconds / HINT_SECONDS) % hints.length;

  return (
    <section className="progress">
      <div role="status">
        <h2>{title}</h2>
        <p>{duration}</p>
      </div>
      <p className="elapsed" aria-hidden="true">
        {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
      </p>
      <ul aria-hidden="true">
        {rows.map((row, rowIndex) => (
          <li key={row}>
            <span>{row}</span>
            <span className="bubbles">
              {[0, 1, 2, 3, 4].map((column) => (
                <span key={column} className="bubble scanning" style={{ animationDelay: `${(rowIndex + column) * 0.16}s` }} />
              ))}
            </span>
          </li>
        ))}
      </ul>
      <p className="hint" aria-hidden="true">
        <strong>{hintLabel}</strong>
        <span key={hintIndex}>{hints[hintIndex]}</span>
      </p>
    </section>
  );
}
