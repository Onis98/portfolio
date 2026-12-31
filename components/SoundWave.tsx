"use client";

import { useEffect, useRef } from "react";

type Props = {
  /** Flowing wave while true. */
  playing: boolean;
  /** Flat line while false. */
  enabled: boolean;
  className?: string;
};

const W = 16;
const H = 10;
const PAD = 1.25; // room for the round caps
const POINTS = 28;
const AMP = 3.3; // px
const BASE_PHASE = 0.25; // starts high, dips, rises, hooks down (like the reference)
const SPEED = 2.4; // radians per second while playing

function wavePath(amp: number, phase: number) {
  const mid = H / 2;
  let d = "";
  for (let i = 0; i <= POINTS; i++) {
    const t = i / POINTS;
    const x = PAD + t * (W - PAD * 2);
    const y = mid - amp * Math.cos(2 * Math.PI * t * 1.1 + phase);
    d += `${i === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  return d;
}

/**
 * The single sine-wave glyph next to "Sound:". Drawn in code so it can flow
 * while the piano plays and settle to a flat line when sound is off.
 */
export function SoundWave({ playing, enabled, className }: Props) {
  const pathRef = useRef<SVGPathElement>(null);
  const state = useRef({ amp: 1, phase: BASE_PHASE, raf: 0, last: 0 });

  useEffect(() => {
    const s = state.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targetAmp = enabled ? 1 : 0;

    const frame = (now: number) => {
      const dt = s.last ? Math.min((now - s.last) / 1000, 0.05) : 0;
      s.last = now;

      // Ease amplitude toward its target.
      s.amp += (targetAmp - s.amp) * Math.min(1, dt * 8);
      if (Math.abs(targetAmp - s.amp) < 0.002) s.amp = targetAmp;

      if (playing && !reduce) s.phase += SPEED * dt;

      pathRef.current?.setAttribute("d", wavePath(AMP * s.amp, s.phase));

      const settling = s.amp !== targetAmp;
      if ((playing && !reduce) || settling) {
        s.raf = requestAnimationFrame(frame);
      } else {
        s.raf = 0;
        s.last = 0;
      }
    };

    cancelAnimationFrame(s.raf);
    s.last = 0;
    s.raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(s.raf);
  }, [playing, enabled]);

  return (
    <svg
      className={className}
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      fill="none"
      aria-hidden="true"
    >
      <path
        ref={pathRef}
        d={wavePath(AMP, BASE_PHASE)}
        stroke="currentColor"
        strokeWidth={1.3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
