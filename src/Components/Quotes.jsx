import { useCallback, useRef } from "react";
import { useScrollFrame } from "../hooks/useScrollFrame";

const QUOTES = [
  ["Truly replicates a traditional phone while doubling as a sleek tablet", "CNET", "#8fb4ff"],
  ["Simply the best big foldable phone", "PC Mag", "#ff9d85"],
];

/** Each word lights up as the line rises through the screen. */
const Quote = ({ text, source, colour }) => {
  const ref = useRef(null);

  const update = useCallback(() => {
    const { top, height } = ref.current.getBoundingClientRect();
    const view = window.innerHeight;
    const p = (view * 0.88 - top) / (height + view * 0.35);
    const words = ref.current.querySelectorAll("[data-word]");
    words.forEach((word, i) => {
      word.style.opacity = Math.min(1, Math.max(0.16, p * (words.length + 3) - i));
    });
  }, []);
  useScrollFrame(ref, update);

  return (
    <figure ref={ref}>
      <blockquote className="text-balance text-title font-semibold" style={{ color: colour }}>
        {`“${text}”`.split(" ").map((word, i) => (
          <span key={i} data-word>
            {word}{" "}
          </span>
        ))}
      </blockquote>
      <figcaption className="mt-5 text-lg text-white/80">{source}</figcaption>
    </figure>
  );
};

const Quotes = () => (
  <section aria-label="Reviews" className="backdrop-dusk py-section text-white">
    <div className="wrap grid gap-[clamp(5rem,14vw,12rem)]">
      {QUOTES.map(([text, source, colour], i) => (
        <div key={source} className={i ? "max-w-4xl md:ml-auto md:text-right" : "max-w-5xl"}>
          <Quote text={text} source={source} colour={colour} />
        </div>
      ))}
    </div>
  </section>
);

export default Quotes;
