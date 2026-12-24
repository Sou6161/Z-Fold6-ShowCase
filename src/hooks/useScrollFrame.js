import { useEffect } from "react";

/** Calls `update` once per animation frame while `ref` is on screen and the page has moved. */
export function useScrollFrame(ref, update) {
  useEffect(() => {
    let raf = 0;
    let lastY = -1;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (window.scrollY === lastY) return;
      lastY = window.scrollY;
      update();
    };
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      lastY = -1;
      if (entry.isIntersecting) raf = requestAnimationFrame(tick);
    });
    observer.observe(ref.current);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [ref, update]);
}
