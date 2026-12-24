import { useCallback, useRef, useState } from "react";
import { useFrameSequence } from "../hooks/useFrameSequence";
import { REEL } from "../lib/frames";

const FEATURES = [
  ["Ultra-light, thin design", "Easier to pocket, and slimmer than the Fold before it."],
  ["Circle it. Search it.", "Draw a circle around anything on screen to look it up."],
  ["Note Assist", "Transcribes a recording, then sums it up for you."],
  ["Powerful gaming", "Snapdragon® 8 Gen 3 for Galaxy drives every frame."],
];

// One backdrop per feature; they cross-fade as the reel moves on.
const BACKDROPS = ["backdrop-steel", "backdrop-blue", "backdrop-mint", "backdrop-ember"];

const FeatureReel = () => {
  const trackRef = useRef(null);
  const canvasRef = useRef(null);
  const bars = useRef([]);
  const [active, setActive] = useState(0);

  const onProgress = useCallback((p) => {
    const position = p * FEATURES.length;
    bars.current.forEach((bar, i) => {
      if (bar) bar.style.transform = `scaleX(${Math.min(1, Math.max(0, position - i))})`;
    });
    setActive(Math.min(FEATURES.length - 1, Math.floor(position)));
  }, []);

  useFrameSequence({ trackRef, canvasRef, sets: REEL, onProgress });

  const jumpTo = (i) => {
    const track = trackRef.current;
    const top = track.getBoundingClientRect().top + window.scrollY;
    const distance = track.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (distance * (i + 0.12)) / FEATURES.length });
  };

  return (
    <section id="design" ref={trackRef} className="relative h-[500vh] bg-ink text-white">
      <div className="sticky top-0 flex h-screen-s items-center overflow-hidden pt-14">
        {BACKDROPS.map((name, i) => (
          <div
            key={name}
            aria-hidden="true"
            className={`absolute inset-0 transition-opacity duration-1000 ${name} ${i === active ? "opacity-100" : "opacity-0"}`}
          />
        ))}
        <div className="wrap relative grid items-center gap-7 landscape:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] landscape:gap-[4vw]">
          <div className="overflow-hidden rounded-2xl bg-black shadow-2xl shadow-black/50 landscape:order-2">
            <canvas
              ref={canvasRef}
              role="img"
              aria-label={FEATURES[active][0]}
              className="block aspect-[988/580] w-full"
            />
          </div>
          <ol>
            {FEATURES.map(([title, text], i) => (
              <li key={title}>
                <button
                  type="button"
                  onClick={() => jumpTo(i)}
                  aria-current={i === active ? "step" : undefined}
                  className={`w-full py-[1.6svh] text-left transition-colors duration-300 ${
                    i === active ? "text-white" : "text-white/60 hover:text-white/90"
                  }`}
                >
                  <span className="block text-[clamp(1.2rem,2.4vw,2.1rem)] font-semibold leading-tight tracking-tight">
                    {title}
                  </span>
                  <span className={`mt-1 text-white/80 ${i === active ? "block" : "hidden"}`}>{text}</span>
                </button>
                <span className="block h-px bg-white/25">
                  <span
                    ref={(el) => {
                      bars.current[i] = el;
                    }}
                    className="block h-full origin-left scale-x-0 bg-white"
                  />
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

export default FeatureReel;
