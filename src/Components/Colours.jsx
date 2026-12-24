import { useRef, useState } from "react";
import { Rotate3d, X } from "lucide-react";
import silver from "../assets/images/finish-silver.webp";
import navy from "../assets/images/finish-navy.webp";
import pink from "../assets/images/finish-pink.webp";
import black from "../assets/images/finish-black.webp";
import white from "../assets/images/finish-white.webp";

const MODEL_BASE = "https://embed.studio.binkies3d.com/live3d/";
const COLOURS = [
  { id: "675ab4d5b3f6350053256a2b", name: "Silver Shadow", swatch: "#999A99", room: "#c3cbd3", photo: silver },
  { id: "675be7e7147a3b005db13a4e", name: "Navy", swatch: "#313750", room: "#5f86f2", photo: navy },
  { id: "675be9c6fc8e430054a4882f", name: "Pink", swatch: "#EBC9CB", room: "#f58fa6", photo: pink },
  { id: "675be9fc5c62790054e2278a", name: "Crafted Black", swatch: "#2E2F2F", room: "#ff9a4d", photo: black, special: true },
  { id: "675bea2ea6608f00546b4819", name: "White", swatch: "#F4F4F2", room: "#5cc9b8", photo: white, special: true },
];

const Colours = () => {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const [colour, setColour] = useState(COLOURS[0]);
  // The previous room stays underneath while the new colour floods over it.
  const [flood, setFlood] = useState({ from: COLOURS[0].room, x: 0, y: 0 });
  // The 3D viewer is a heavy third-party page, so it loads only when asked for.
  const [viewing, setViewing] = useState(false);

  const choose = (next, event) => {
    if (next === colour) return;
    const button = event.currentTarget.getBoundingClientRect();
    const section = sectionRef.current.getBoundingClientRect();
    setFlood({
      from: colour.room,
      x: button.left + button.width / 2 - section.left,
      y: button.top + button.height / 2 - section.top,
    });
    setColour(next);
  };

  const lean = (event) => {
    if (event.pointerType !== "mouse") return;
    const { left, top, width, height } = stageRef.current.getBoundingClientRect();
    stageRef.current.style.setProperty("--lean-y", `${((event.clientX - left) / width - 0.5) * 14}deg`);
    stageRef.current.style.setProperty("--lean-x", `${((event.clientY - top) / height - 0.5) * -10}deg`);
  };

  return (
    <section
      id="colours"
      ref={sectionRef}
      style={{ backgroundColor: flood.from }}
      className="relative overflow-hidden pt-section text-ink"
    >
      <div
        key={colour.name}
        aria-hidden="true"
        className="flood absolute inset-0"
        style={{ backgroundColor: colour.room, "--x": `${flood.x}px`, "--y": `${flood.y}px` }}
      />
      <div className="wrap relative">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <h2 aria-live="polite" className="overflow-hidden pb-[0.16em] text-[clamp(3rem,8vw,8rem)] font-semibold leading-none tracking-[-0.045em]">
            <span key={colour.name} className="rise block">{colour.name}</span>
          </h2>
          <div className="pb-3">
            <div role="group" aria-label="Choose a colour" className="flex gap-3">
              {COLOURS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-label={c.name}
                  aria-pressed={c === colour}
                  onClick={(event) => choose(c, event)}
                  style={{ backgroundColor: c.swatch }}
                  className={`h-12 w-12 rounded-full border border-ink/20 outline-offset-4 transition-transform duration-300 hover:scale-110 ${
                    c === colour ? "outline outline-2 outline-ink" : ""
                  }`}
                />
              ))}
            </div>
            <p className="mt-4 min-h-[1.5em]">{colour.special ? "Only on Samsung.com" : "One of five colours"}</p>
          </div>
        </div>

        {viewing ? (
          <div className="relative my-8 h-[clamp(300px,66svh,680px)] overflow-hidden rounded-3xl bg-white">
            <iframe
              key={colour.id}
              src={MODEL_BASE + colour.id}
              title={`3D model of Galaxy Z Fold6 in ${colour.name}`}
              className="h-full w-full border-0"
              allowFullScreen
            />
            <button
              type="button"
              aria-label="Close 3D view"
              onClick={() => setViewing(false)}
              className="absolute right-4 top-4 grid h-12 w-12 place-items-center rounded-full bg-ink text-white"
            >
              <X />
            </button>
          </div>
        ) : (
          <div
            ref={stageRef}
            onPointerMove={lean}
            onPointerLeave={() => {
              stageRef.current.style.setProperty("--lean-x", "0deg");
              stageRef.current.style.setProperty("--lean-y", "0deg");
            }}
            className="stage relative mx-auto mt-6 max-w-[1040px]"
          >
            <img
              key={colour.name}
              src={colour.photo}
              alt={`Galaxy Z Fold6 in ${colour.name}`}
              width="942"
              height="554"
              loading="lazy"
              className="swing block h-auto w-full"
            />
            <button type="button" onClick={() => setViewing(true)} className="pill absolute bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap">
              <Rotate3d aria-hidden="true" size={20} /> View in 3D
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default Colours;
