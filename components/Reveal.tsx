"use client";

import { useEffect, useState } from "react";
import { isContinuing } from "@/lib/continueReading";

// True once the app has hydrated. Module scope: survives client-side
// navigations, resets on a full reload.
let firstLoadDone = false;

/**
 * Rendered once in the root layout. Its effect runs after the first page
 * hydrates — whatever that page is — so every Reveal mounted later knows the
 * load sequence has already played.
 */
export function FirstLoadMarker() {
  useEffect(() => {
    firstLoadDone = true;
  }, []);
  return null;
}

/**
 * Wraps content in the load reveal. During the first load it waits for the
 * load sequence (2s pause, then rises from below); anything mounted after
 * that, e.g. when navigating between pages, plays a quick reveal instead.
 * When one case study flows into the next, nothing plays: the page is
 * already in place.
 */
export function Reveal({ children }: { children: React.ReactNode }) {
  const [variant] = useState(() =>
    !firstLoadDone ? "reveal-load" : isContinuing() ? undefined : "reveal-nav",
  );
  return <div className={variant}>{children}</div>;
}
