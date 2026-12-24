import { useState } from "react";
import CompareSlider from "./CompareSlider";
import AutoVideo from "./AutoVideo";
import system from "../assets/images/camera-system.webp";
import detail from "../assets/images/high-resolution-top.webp";
import zoomMap from "../assets/images/ai-zoom-zoommap.webp";
import hdr from "../assets/images/super-hdr.webp";
import zoom from "../assets/clips/ai-zoom.mp4";
import zoomPoster from "../assets/images/poster-ai-zoom.webp";

// x, y and r place the ring on the photo, as percentages of its size.
const CAMERAS = [
  { mp: "50 MP", name: "Wide-angle", note: "2x optical quality zoom", x: 18.3, y: 47.3, r: 20 },
  { mp: "12 MP", name: "Ultra Wide", note: "Fits more of the scene in", x: 18.3, y: 30.2, r: 20 },
  { mp: "10 MP", name: "Telephoto", note: "3x optical zoom", x: 18.3, y: 64.8, r: 20 },
  { mp: "10 MP", name: "Cover Camera", note: "For selfies without unfolding", x: 61.6, y: 8.4, r: 9 },
  { mp: "4 MP", name: "Under Display Camera", note: "Hidden beneath the main screen" },
];

const Shot = ({ title, text, children, className = "" }) => (
  <figure className={`reveal ${className}`}>
    <div className="overflow-hidden rounded-2xl bg-black">{children}</div>
    <figcaption className="mt-5">
      <h3 className="text-2xl font-semibold tracking-tight">{title}</h3>
      <p className="mt-1 max-w-lg text-silver">{text}</p>
    </figcaption>
  </figure>
);

const Camera = () => {
  const [lens, setLens] = useState(CAMERAS[0]);

  return (
  <section id="camera" className="bg-ink text-white">
    <div className="backdrop-lens py-section">
      <div className="wrap grid items-center gap-12 md:grid-cols-2 md:gap-20">
        <div className="relative mx-auto w-full max-w-[520px]">
          <img
            src={system}
            alt="The three rear cameras and the cover screen of Galaxy Z Fold6"
            width="448"
            height="457"
            loading="lazy"
            className="fade-foot h-auto w-full"
          />
          <span
            aria-hidden="true"
            className="lens-ring"
            style={lens.r ? { left: `${lens.x}%`, top: `${lens.y}%`, width: `${lens.r}%` } : { left: "61.6%", top: "40%", width: "9%", opacity: 0 }}
          />
        </div>
        <div className="reveal">
          <h2 className="text-title font-semibold">The most powerful Fold camera yet</h2>
          <p className="mt-4 max-w-lg text-lg text-silver">ProVisual Engine and an upgraded NPU work on every shot.</p>
          <ul className="mt-8">
            {CAMERAS.map((camera) => (
              <li key={camera.name} className="border-t border-white/20">
                <button
                  type="button"
                  aria-pressed={camera === lens}
                  onClick={() => setLens(camera)}
                  onPointerEnter={(event) => event.pointerType === "mouse" && setLens(camera)}
                  className={`grid w-full grid-cols-[6.5rem_1fr] items-baseline py-3 text-left transition-colors duration-300 ${
                    camera === lens ? "text-white" : "text-white/65"
                  }`}
                >
                  <span className={`text-2xl font-semibold transition-colors duration-300 ${camera === lens ? "text-amber" : ""}`}>{camera.mp}</span>
                  <span>
                    <span className="text-lg">{camera.name}</span>
                    <span className={`grid transition-[grid-template-rows] duration-300 ${camera === lens ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                      <span className="overflow-hidden text-white/80">{camera.note}</span>
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>

    <div className="wrap grid gap-x-5 gap-y-14 py-section md:grid-cols-12">
      <Shot
        className="md:col-span-12"
        title="Extremely detail-oriented"
        text="The 50 MP camera catches texture you would otherwise miss. Captured on Galaxy Z Fold6."
      >
        <img src={detail} alt="Portrait of a person in a denim jacket beneath a spiral concrete ramp" width="988" height="480" loading="lazy" className="settle aspect-[4/3] w-full object-cover md:aspect-[988/480]" />
      </Shot>
      <Shot className="md:col-span-8" title="Crystal-clear zoom" text="ProVisual Engine studies the area you zoom into, keeping noise down and resolution up.">
        <AutoVideo src={zoom} poster={zoomPoster} label="AI Zoom demonstration" className="aspect-[4/3] w-full object-cover md:aspect-auto md:h-[clamp(280px,34vw,460px)]" />
      </Shot>
      <Shot className="md:col-span-4" title="Zoom Map" text="See where you are in the scene when you’re zoomed right in.">
        <img src={zoomMap} alt="Zoom Map showing a climber’s position on a wall" width="370" height="386" loading="lazy" className="mx-auto h-auto max-h-[460px] w-full object-contain md:h-[clamp(280px,34vw,460px)]" />
      </Shot>
      <Shot className="md:col-span-12" title="Super HDR" text="Drag to see the details come up. The dull side is simulated.">
        <CompareSlider src={hdr} alt="Person standing among tropical plants in a glasshouse" />
      </Shot>
    </div>
  </section>
  );
};

export default Camera;
