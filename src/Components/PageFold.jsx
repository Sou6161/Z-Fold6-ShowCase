import { useCallback, useRef } from "react";
import { useScrollFrame } from "../hooks/useScrollFrame";
import { sound } from "../lib/sound";
import LiquidLight from "./LiquidLight";

const Cover = () => (
  <span className="absolute inset-y-0 flex w-[100vw] items-center justify-center text-hero font-semibold">
    Look inside
  </span>
);

/** The whole screen is a closed Fold. Scrolling opens it at the hinge to show `children`. */
const PageFold = ({ children }) => {
  const trackRef = useRef(null);
  const left = useRef(null);
  const right = useRef(null);
  const inside = useRef(null);
  const wasOpen = useRef(false);

  const update = useCallback(() => {
    const { top, height } = trackRef.current.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -top / (height - window.innerHeight)));
    const t = Math.min(1, Math.max(0, (p - 0.08) / 0.62));
    const open = t * t * (3 - 2 * t);
    [[left.current, -1], [right.current, 1]].forEach(([half, side]) => {
      half.style.transform = `rotateY(${side * open * 100}deg)`;
      half.style.visibility = open > 0.93 ? "hidden" : "visible";
      half.lastElementChild.style.opacity = open * 0.85;
    });
    inside.current.style.transform = `scale(${0.72 + open * 0.28})`;
    inside.current.style.opacity = Math.min(1, open * 1.6);
    if (open > 0.06 !== wasOpen.current) {
      wasOpen.current = open > 0.06;
      if (wasOpen.current) sound.whoosh();
      else sound.snap(0.8);
    }
  }, []);
  useScrollFrame(trackRef, update);

  return (
    <div ref={trackRef} className="relative h-[330vh]">
      <div className="page-fold sticky top-0 h-screen-s overflow-hidden bg-ink">
        <LiquidLight />
        {/* Screen blending drops the black background of the stars clip. */}
        <div ref={inside} className="mix-blend-screen absolute inset-0 flex flex-col items-center justify-center pt-14 text-center">
          {children}
        </div>
        <div ref={left} aria-hidden="true" className="page-half left-0 origin-left">
          <span className="absolute inset-0"><Cover /></span>
          <span className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-black/40 to-transparent" />
          <span className="absolute inset-0 bg-black opacity-0" />
        </div>
        <div ref={right} aria-hidden="true" className="page-half right-0 origin-right">
          <span className="absolute inset-y-0 -left-[50vw] right-0"><Cover /></span>
          <span className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-black/40 to-transparent" />
          <span className="absolute inset-0 bg-black opacity-0" />
        </div>
      </div>
    </div>
  );
};

export default PageFold;
