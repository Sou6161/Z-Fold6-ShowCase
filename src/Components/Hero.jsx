import { useCallback, useRef } from "react";
import { ArrowDown } from "lucide-react";
import { fadeBetween, useFrameSequence } from "../hooks/useFrameSequence";
import { FILM } from "../lib/frames";
import { colourAt, shine } from "../lib/light";

// When each caption is on screen, as a share of the film.
const BEATS = [
  [-1, 0, 0.08, 0.16],
  [0.22, 0.28, 0.38, 0.44],
  [0.54, 0.6, 0.7, 0.76],
  [0.9, 0.97, 2, 3],
];

// The light behind the phone travels through these as it opens.
const KEY_LIGHT = [[92, 52, 226], [36, 92, 255], [0, 150, 190], [240, 84, 122], [255, 128, 84]];
const FILL_LIGHT = [[20, 92, 230], [0, 160, 170], [92, 60, 230], [80, 60, 220], [40, 88, 235]];

// Both lights stay near the edges so the phone keeps its own silver.
const paint = (ctx, p, w, h) =>
  shine(ctx, w, h, [
    { colour: colourAt(KEY_LIGHT, p), x: 0.96, y: 0.95 - p * 0.15, radius: 0.62, strength: 0.85 },
    { colour: colourAt(FILL_LIGHT, p), x: 0.02, y: 0.98 - p * 0.75, radius: 0.55, strength: 0.75 },
  ]);

const TITLE = ["Galaxy", "Z", "Fold6"];

const Hero = () => {
  const trackRef = useRef(null);
  const canvasRef = useRef(null);
  const beats = useRef([]);

  const onProgress = useCallback((p) => {
    BEATS.forEach((range, i) => fadeBetween(beats.current[i], p, range));
  }, []);

  useFrameSequence({ trackRef, canvasRef, sets: FILM, onProgress, paint, insetTop: 56 });

  const beat = (i) => (el) => {
    beats.current[i] = el;
  };

  return (
    <section id="top" ref={trackRef} className="relative h-[480vh] bg-black text-white">
      <div className="sticky top-0 h-screen-s overflow-hidden">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="The Galaxy Z Fold6 turning on its side, then unfolding to its main screen"
          className="absolute inset-0 h-full w-full"
        />

        <div ref={beat(0)} className="wrap absolute inset-x-0 bottom-[7%]">
          <h1 className="text-hero font-semibold" aria-label={TITLE.join(" ")}>
            {TITLE.map((word, i) => (
              <span key={word} aria-hidden="true" className="title-word">
                <span style={{ animationDelay: `${150 + i * 110}ms` }}>{word}</span>
              </span>
            ))}
          </h1>
          <div className="mt-[3vh] flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
            <p className="max-w-md text-lg text-white/80 md:text-xl">
              Put PC-like power in your pocket, now with Galaxy AI on foldables.
            </p>
            <p className="flex items-center gap-2 text-white">
              Scroll to unfold <ArrowDown aria-hidden="true" size={18} className="nudge" />
            </p>
          </div>
        </div>

        <div ref={beat(1)} className="caption bottom-[12%]">
          <p className="text-title font-semibold">239 grams</p>
          <p className="mt-2 text-lg text-white/80">Lighter and slimmer than Galaxy Z Fold5.</p>
        </div>

        <div ref={beat(2)} className="caption bottom-[8%] landscape:bottom-auto landscape:left-[4vw] landscape:right-[58vw] landscape:top-[42%] landscape:text-left">
          <p className="text-title font-semibold">15.89 cm closed</p>
          <p className="mt-2 text-lg text-white/80">A full Cover Screen before you open it.</p>
        </div>

        <div ref={beat(3)} className="caption bottom-[4%] short:bottom-auto short:left-[4vw] short:right-[72vw] short:top-[42%] short:px-0 short:text-left">
          <p className="text-title font-semibold">19.32 cm open</p>
        </div>
      </div>
    </section>
  );
};

export default Hero;
