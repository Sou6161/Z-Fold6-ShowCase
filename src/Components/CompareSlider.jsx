import { useRef } from "react";
import { MoveHorizontal } from "lucide-react";

/** One photo, dulled on the left. A native range input makes it work by drag, tap and keyboard. */
const CompareSlider = ({ src, alt }) => {
  const ref = useRef(null);
  const image = "aspect-[4/3] w-full object-cover md:aspect-[988/520]";

  return (
    <div ref={ref} className="relative select-none" style={{ "--split": "50%" }}>
      <img src={src} alt={alt} width="988" height="580" loading="lazy" className={image} />
      <div aria-hidden="true" className="absolute inset-0" style={{ clipPath: "inset(0 calc(100% - var(--split)) 0 0)" }}>
        <img src={src} alt="" loading="lazy" className={`${image} brightness-[0.62] contrast-[0.85] saturate-[0.45]`} />
      </div>
      <div aria-hidden="true" className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white" style={{ left: "var(--split)" }}>
        <span className="absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-ink">
          <MoveHorizontal />
        </span>
      </div>
      <input
        type="range"
        min="0"
        max="100"
        defaultValue="50"
        aria-label="Compare standard and Super HDR"
        onInput={(event) => ref.current.style.setProperty("--split", `${event.target.value}%`)}
        className="absolute inset-0 h-full w-full cursor-ew-resize touch-pan-y opacity-0"
      />
    </div>
  );
};

export default CompareSlider;
