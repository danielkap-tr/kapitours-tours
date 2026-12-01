"use client";

import { useEffect } from "react";

export function ScrollReset() {
  useEffect(() => {
    // Reset scroll position on mount
    history.scrollRestoration = "manual";
    if (location.hash) {
      history.replaceState(null, "", location.pathname + location.search);
    }
  }, []);

  return null;
}
