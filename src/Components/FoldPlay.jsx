import { useCallback, useEffect, useRef, useState } from "react";
import { useFrameSequence } from "../hooks/useFrameSequence";
import { FILM } from "../lib/frames";
import { shine } from "../lib/light";
import { sound } from "../lib/sound";

// The film's last stretch runs from fully closed to fully open.
const CLOSED = 0.583;
const STIFFNESS = 90;
const DAMPING = 11;

const paint = (ctx, p, w, h) => {
  const open = Math.max(0, (p - CLOSED) / (1 - CLOSED));
  shine(ctx, w, h, [
    { colour: [255, 96, 84], x: 0.98, y: 0.7, radius: 0.35 + open * 0.3, strength: 0.35 + open * 0.55 },
    { colour: [64, 84, 255], x: 0.02, y: 0.35, radius: 0.35 + open * 0.3, strength: 0.4 + open * 0.55 },
    { colour: [130, 60, 240], x: 0.5, y: 1.1, radius: 0.5, strength: 0.6 },
  ]);
};

const SIZES = {
  closed: ["15.89 cm", "Cover Screen"],
  between: ["Keep going", "or let go and watch it settle"],
  open: ["19.32 cm", "Main Screen"],
};

const FoldPlay = () => {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const [phase, setPhase] = useState("closed");
  const [foldable, setFoldable] = useState(false);
  // open: 0 closed, 1 open. Lives outside React because it changes every frame.
  const hinge = useRef({ open: 0, speed: 0, target: 0, drag: null, notch: 0, phase: "closed" });

  const drive = useCallback((dt) => {
    const h = hinge.current;
    const seconds = dt / 1000;
    if (h.drag) {
      const before = h.open;
      h.open += (h.drag.open - h.open) * (1 - Math.exp(-dt / 35));
      if (seconds > 0) h.speed = (h.open - before) / seconds;
    } else {
      // Small fixed steps keep the spring stable on slow frames.
      for (let left = seconds; left > 0; left -= 0.008) {
        const step = Math.min(left, 0.008);
        h.speed += ((h.target - h.open) * STIFFNESS - h.speed * DAMPING) * step;
        h.open += h.speed * step;
      }
    }
    if (h.open <= 0 || h.open >= 1) {
      const force = Math.min(1, Math.abs(h.speed) / 4);
      h.open = Math.min(1, Math.max(0, h.open));
      if (force > 0.08) {
        sound.snap(force);
        navigator.vibrate?.(Math.round(6 + force * 14));
      }
      h.speed *= -0.22;
      if (Math.abs(h.speed) < 0.15) h.speed = 0;
    }
    const notch = Math.round(h.open * 14);
    if (notch !== h.notch) {
      h.notch = notch;
      if (h.drag) sound.tick();
    }
    const now = h.open < 0.04 ? "closed" : h.open > 0.96 ? "open" : "between";
    if (now !== h.phase) {
      h.phase = now;
      setPhase(now);
    }
    return CLOSED + h.open * (1 - CLOSED);
  }, []);

  useFrameSequence({ trackRef: sectionRef, canvasRef, sets: FILM, paint, insetTop: 56, drive, from: CLOSED });

  // On a real foldable, follow the real hinge.
  useEffect(() => {
    const posture = navigator.devicePosture;
    if (!posture) return;
    const follow = () => {
      setFoldable(true);
      hinge.current.drag = null;
      hinge.current.target = posture.type === "folded" ? 0.45 : 1;
    };
    if (posture.type === "folded") follow();
    posture.addEventListener("change", follow);
    return () => posture.removeEventListener("change", follow);
  }, []);

  // A small peek the first time it is seen, to show that it moves.
  useEffect(() => {
    let timer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const h = hinge.current;
        if (h.target !== 0 || h.drag) return;
        h.target = 0.3;
        timer = setTimeout(() => {
          if (h.target === 0.3 && !h.drag) h.target = 0;
        }, 650);
      },
      { threshold: 0.6 }
    );
    observer.observe(sectionRef.current);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, []);

  const grab = (event) => {
    if (!event.isPrimary || event.button > 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const h = hinge.current;
    // Each half opens away from the hinge, so pull outwards from either side.
    const side = event.clientX < window.innerWidth / 2 ? -1 : 1;
    h.drag = { x: event.clientX, from: h.open, open: h.open, side };
  };
  const pull = (event) => {
    const { drag } = hinge.current;
    if (!drag) return;
    const reach = Math.min(420, window.innerWidth * 0.42);
    drag.open = Math.min(1, Math.max(0, drag.from + ((event.clientX - drag.x) * drag.side) / reach));
  };
  const release = () => {
    const h = hinge.current;
    if (!h.drag) return;
    h.drag = null;
    h.target = h.open + h.speed * 0.18 > 0.5 ? 1 : 0;
  };
  const toggle = () => {
    const h = hinge.current;
    h.target = h.target > 0.5 ? 0 : 1;
    h.speed += h.target ? 1.5 : -1.5;
  };

  const [size, label] = SIZES[phase];

  return (
    <section id="fold-it" ref={sectionRef} className="relative h-screen-s min-h-[480px] overflow-hidden bg-black text-white short:min-h-0">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Galaxy Z Fold6, ${phase === "between" ? "half open" : phase}`}
        onPointerDown={grab}
        onPointerMove={pull}
        onPointerUp={release}
        onPointerCancel={release}
        className="absolute inset-0 h-full w-full cursor-grab touch-pan-y active:cursor-grabbing"
      />
      <div className="pointer-events-none absolute inset-x-0 top-[max(4.75rem,11%)] px-5 text-center landscape:bottom-0 landscape:left-[4vw] landscape:right-[71vw] landscape:top-14 landscape:flex landscape:flex-col landscape:justify-center landscape:px-0 landscape:text-left">
        <h2 className="text-title font-semibold">Now you fold it</h2>
        <p className="mx-auto mt-3 max-w-md text-balance text-lg text-white/85 landscape:mx-0">
          {foldable ? "Bend the phone in your hands. This one follows." : "Pull it open from either side."}
        </p>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-[5%] flex flex-col items-center gap-4 px-5 text-center landscape:bottom-0 landscape:left-[72vw] landscape:right-[4vw] landscape:top-14 landscape:items-end landscape:justify-center landscape:px-0 landscape:text-right">
        <p>
          <span className="block text-3xl font-semibold tracking-tight md:text-5xl">{size}</span>
          <span className="text-white/85">{label}</span>
        </p>
        <button type="button" onClick={toggle} className="pill pointer-events-auto">
          {phase === "open" ? "Fold" : "Unfold"}
        </button>
      </div>
    </section>
  );
};

export default FoldPlay;
