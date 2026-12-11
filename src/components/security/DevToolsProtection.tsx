"use client";

import { useEffect } from "react";

/**
 * Welcoming Developer Console Easter Egg
 * Restores full right-click & DevTools access while greeting curious engineers.
 */
export function DevToolsProtection() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;

    try {
      console.log(
        "%c✦ Curious mind detected — welcome inside Yashvardhan Borude's folio.",
        "font-size: 13px; font-weight: 600; color: #2A5741; background: #FAF6F0; padding: 6px 10px; border-radius: 6px; border: 1px solid #D2DBC9;"
      );
      console.log(
        "%cBuilt with Next.js, Three.js shaders, Matter.js physics & editorial typography.\n• GitHub: https://github.com/Yashvardhan-4\n• Email: yashvardhanborude7@gmail.com\n• Tip: Press Cmd/Ctrl + K anywhere on the page to jump quickly.",
        "font-size: 11px; color: #64748B; line-height: 1.6;"
      );
    } catch {}
  }, []);

  return null;
}
