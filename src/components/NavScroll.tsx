"use client";

import { useEffect } from "react";

/** Toggles `data-scrolled` on the site header once the page leaves the top. */
export function NavScroll() {
  useEffect(() => {
    const nav = document.querySelector<HTMLElement>(".nav");
    if (!nav) return;
    const update = () => nav.toggleAttribute("data-scrolled", window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return null;
}
