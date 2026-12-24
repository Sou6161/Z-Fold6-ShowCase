import { useCallback, useRef } from "react";
import { fadeBetween, useFrameSequence } from "../hooks/useFrameSequence";
import { GAME } from "../lib/frames";
import { shine } from "../lib/light";
import CountUp from "./CountUp";
import snapdragon from "../assets/images/snapdragon.webp";

const GAINS = [
  [42, "faster NPU", "bg-violet"],
  [19, "faster GPU", "bg-coral"],
  [18, "faster CPU", "bg-amber"],
];

// Torchlight and portal light, picked from the game itself.
const paint = (ctx, p, w, h) =>
  shine(ctx, w, h, [
    { colour: [255, 122, 40], x: 0.96, y: 0.88, radius: 0.6, strength: 0.75 * p },
    { colour: [70, 70, 255], x: 0.03, y: 0.3, radius: 0.6, strength: 0.8 * p },
  ]);

const Performance = () => {
  const trackRef = useRef(null);
  const canvasRef = useRef(null);
  const titleRef = useRef(null);

  const onProgress = useCallback((p) => {
    fadeBetween(titleRef.current, p, [0.5, 0.75, 2, 3]);
  }, []);

  useFrameSequence({ trackRef, canvasRef, sets: GAME, onProgress, paint, insetTop: 56 });

  return (
    <section id="performance" className="bg-black text-white">
      <div ref={trackRef} className="relative h-[260vh]">
        <div className="sticky top-0 h-screen-s overflow-hidden">
          <canvas
            ref={canvasRef}
            role="img"
            aria-label="A game filling the screen, pulling back to show it running on Galaxy Z Fold6"
            className="absolute inset-0 h-full w-full"
          />
          <h2 ref={titleRef} className="caption top-[max(4.25rem,11%)] text-title font-semibold">
            Get fully immersed
          </h2>
        </div>
      </div>

      <div className="wrap py-section">
        <div className="reveal flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-8">
          <img src={snapdragon} alt="Snapdragon 8 Gen 3 for Galaxy" width="83" height="93" loading="lazy" />
          <p className="max-w-3xl text-balance text-2xl font-medium leading-snug md:text-4xl md:leading-tight">
            Snapdragon® 8 Gen 3 for Galaxy with Vulkan keeps even AAA games silky smooth.
          </p>
        </div>

        <dl className="reveal mt-14 md:mt-20">
          {GAINS.map(([value, label, colour], i) => (
            <div key={label} className="grid grid-cols-[minmax(7.5rem,auto)_1fr] items-center gap-x-6 border-t border-white/15 py-5 md:grid-cols-[17rem_1fr] md:py-7">
              <dt className="order-2 self-end text-lg text-white/80 md:text-2xl">{label}</dt>
              <dd className="row-span-2 text-[clamp(3rem,10vw,8rem)] font-semibold leading-none tracking-tighter">
                <CountUp to={value} suffix="%" />
              </dd>
              <dd aria-hidden="true" className="order-3 mt-3 self-start">
                <span
                  className={`grow-x block h-3 rounded-full md:h-5 ${colour}`}
                  style={{ width: `${(value / 42) * 100}%`, transitionDelay: `${200 + i * 140}ms` }}
                />
              </dd>
            </div>
          ))}
        </dl>
        <p className="border-t border-white/15 pt-5 text-silver">Compared with Galaxy Z Fold5.</p>

        <div className="mt-16 grid gap-5 md:mt-24 md:grid-cols-12">
          <article className="reveal sunlight relative overflow-hidden rounded-3xl min-h-[25rem] p-7 text-ink md:col-span-7 md:min-h-[26rem] md:p-10">
            <p className="text-title font-semibold"><CountUp to={2600} /> nits</p>
            <p className="mt-3 max-w-xs text-lg">Peak brightness, up from 1750 nits on Galaxy Z Fold5. Readable in full daylight.</p>
            <span aria-hidden="true" className="sun" />
          </article>
          <article className="reveal relative overflow-hidden rounded-3xl bg-[#07382f] p-7 md:col-span-5 md:p-10">
            <span aria-hidden="true" className="charge" />
            <div className="relative flex h-full flex-col justify-between gap-12">
              <p className="min-h-[3.4rem] text-lg text-white/90">One charge of the 4400 mAh (typical) battery</p>
              <dl className="grid gap-6 text-ink">
                <div className="flex flex-col-reverse">
                  <dt className="text-lg">of music</dt>
                  <dd className="text-title font-semibold"><CountUp to={77} /> hours</dd>
                </div>
                <div className="flex flex-col-reverse">
                  <dt className="text-lg">of video</dt>
                  <dd className="text-title font-semibold"><CountUp to={23} /> hours</dd>
                </div>
              </dl>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
};

export default Performance;
