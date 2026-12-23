"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export function NavigationProgress() {
  const pathname = usePathname();
  const [pending, setPending] = useState(false);
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    function start() {
      clearTimeout(timeout.current);
      setPending(true);
      timeout.current = setTimeout(() => setPending(false), 10000);
    }
    function handleClick(event: MouseEvent) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(link instanceof HTMLAnchorElement) || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
      const url = new URL(link.href);
      if (url.origin === location.origin && url.pathname !== location.pathname) start();
    }
    document.addEventListener("click", handleClick, { capture: true });
    return () => {
      document.removeEventListener("click", handleClick, { capture: true });
      clearTimeout(timeout.current);
    };
  }, []);

  useEffect(() => {
    clearTimeout(timeout.current);
    setPending(false);
  }, [pathname]);

  return pending ? <div className="navigation-progress" role="progressbar" aria-label="Memuat halaman" /> : null;
}
