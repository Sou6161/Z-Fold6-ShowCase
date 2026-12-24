import { useEffect, useRef } from "react";
import { frameUrl, loadOrder } from "../lib/frames";

const CONCURRENT_LOADS = 8;
const PORTRAIT = "(max-aspect-ratio: 6/5)";

/**
 * Plays a sequence of images on a canvas, driven only by how far `trackRef`
 * has been scrolled. Nothing runs while the track is off screen.
 *
 * onProgress(p) is called with 0..1 inside the animation frame, so write to
 * the DOM directly there instead of setting state on every call.
 * paint(ctx, p, width, height) can add light on top of each drawn frame.
 * drive(dt) can return the progress itself, for scenes moved by hand instead of
 * by scroll; `from` then skips loading the frames before that share of the film.
 * insetTop keeps the film clear of the fixed header, in CSS pixels.
 */
export function useFrameSequence({ trackRef, canvasRef, sets, onProgress, paint, insetTop = 0, drive, from = 0 }) {
  const progressRef = useRef(onProgress);
  useEffect(() => {
    progressRef.current = onProgress;
  });

  useEffect(() => {
    const track = trackRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d", { alpha: false });
    const portrait = window.matchMedia(PORTRAIT);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let set;
    let images = [];
    let generation = 0;
    let started = false;
    let raf = 0;
    let lastTime = 0;
    let current = -1;
    let drawn = null;

    const load = () => {
      const mine = ++generation;
      const first = Math.floor(from * (set.count - 1));
      const queue = [first, ...loadOrder(set.count, navigator.connection?.saveData ? 4 : 1)].filter((i) => i >= first);
      const next = () => {
        if (mine !== generation || queue.length === 0) return;
        const index = queue.shift();
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          if (mine !== generation) return;
          images[index] = img;
          next();
        };
        img.onerror = next;
        img.src = frameUrl(set, index);
      };
      for (let i = 0; i < CONCURRENT_LOADS; i++) next();
    };

    const chooseSet = () => {
      const wanted = portrait.matches ? sets.tall : sets.wide;
      if (wanted === set) return;
      set = wanted;
      images = [];
      drawn = null;
      if (started) load();
    };

    const nearest = (index) => {
      for (let d = 0; d < set.count; d++) {
        if (images[index - d]) return images[index - d];
        if (images[index + d]) return images[index + d];
      }
      return null;
    };

    const draw = (img, progress) => {
      const w = canvas.clientWidth;
      const fullHeight = canvas.clientHeight;
      const h = fullHeight - insetTop;
      if (!w || !h) return;
      const { naturalWidth: iw, naturalHeight: ih } = img;
      const scale = Math.min(Math.max(w / iw, h / ih), w / (iw * set.safe));
      // Never allocate more pixels than the source frame can fill.
      const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.max(1, 1 / scale));
      const cw = Math.round(w * dpr);
      const ch = Math.round(fullHeight * dpr);
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      const dw = iw * scale * dpr;
      const dh = ih * scale * dpr;
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, cw, ch);
      ctx.drawImage(img, (cw - dw) / 2, insetTop * dpr + (h * dpr - dh) / 2, dw, dh);
      if (paint) {
        ctx.save();
        paint(ctx, progress, cw, ch);
        ctx.restore();
      }
    };

    const tick = (time) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(time - lastTime, 64);
      lastTime = time;
      const before = current;

      if (drive) {
        current = drive(dt);
      } else {
        const rect = track.getBoundingClientRect();
        const target = Math.min(1, Math.max(0, -rect.top / (rect.height - window.innerHeight)));
        if (current < 0 || reducedMotion.matches || Math.abs(target - current) < 0.0004) {
          current = target;
        } else {
          // Time-based easing: feels the same at 60 Hz and 120 Hz.
          current += (target - current) * (1 - Math.exp(-dt / 70));
        }
      }

      const index = Math.round(current * (set.count - 1));
      const img = nearest(index);
      if (img && img !== drawn) {
        // Light follows the frame, so it is identical in both scroll directions.
        draw(img, index / (set.count - 1));
        drawn = img;
      }
      if (current !== before) progressRef.current?.(current);
    };

    const play = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting) raf = requestAnimationFrame(tick);
    });
    const preload = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        started = true;
        load();
        preload.disconnect();
      },
      { rootMargin: "150% 0px" }
    );
    const resize = new ResizeObserver(() => {
      drawn = null;
    });

    chooseSet();
    portrait.addEventListener("change", chooseSet);
    play.observe(track);
    preload.observe(track);
    resize.observe(canvas);

    return () => {
      generation++;
      cancelAnimationFrame(raf);
      portrait.removeEventListener("change", chooseSet);
      play.disconnect();
      preload.disconnect();
      resize.disconnect();
    };
  }, [trackRef, canvasRef, sets, paint, insetTop, drive, from]);
}

/** Fades and lifts `el` in and out as progress passes through [in0, in1, out0, out1]. */
export function fadeBetween(el, p, [in0, in1, out0, out1]) {
  if (!el) return;
  const enter = in1 > in0 ? (p - in0) / (in1 - in0) : 1;
  const leave = out1 > out0 ? (out1 - p) / (out1 - out0) : 1;
  const opacity = Math.max(0, Math.min(1, enter, leave));
  const shift = enter < leave ? 1 - opacity : opacity - 1;
  el.style.opacity = opacity;
  el.style.transform = `translate3d(0, ${shift * 28}px, 0)`;
  el.style.visibility = opacity === 0 ? "hidden" : "visible";
}
