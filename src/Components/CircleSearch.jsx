import { useRef, useState } from "react";
import { ArrowUpRight, X } from "lucide-react";
import menu from "../assets/images/menu.webp";
import { sound } from "../lib/sound";

// Positions are shares of the picture. `word` is the dish's name on the menu, which counts too.
const DISHES = [
  { name: "Galette", text: "A flat, round French cake or tart, here topped with fanned apple.", x: 0.765, y: 0.24, rx: 0.225, ry: 0.145, word: [0.36, 0.225] },
  { name: "French fries", text: "Potato cut into batons and fried, served with a rosé sauce.", x: 0.247, y: 0.443, rx: 0.18, ry: 0.098, word: [0.585, 0.425] },
  { name: "Eggs on toast", text: "Egg-soaked brioche, pan-fried and finished with bacon.", x: 0.738, y: 0.607, rx: 0.16, ry: 0.11, word: [0.388, 0.592] },
  { name: "Pancakes", text: "Thick, soft and stacked, with butter melting on top.", x: 0.293, y: 0.787, rx: 0.152, ry: 0.102, word: [0.675, 0.77] },
];
const RATIO = 754 / 874;

/** The dish a drawn loop was meant for, or null. */
function findDish(points) {
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  let best = null;
  let closest = 1;
  DISHES.forEach((dish) => {
    const plate = Math.hypot((cx - dish.x) / dish.rx, (cy - dish.y) / dish.ry);
    const word = Math.hypot((cx - dish.word[0]) / 0.17, (cy - dish.word[1]) / 0.075);
    const distance = Math.min(plate, word);
    if (distance < closest) {
      closest = distance;
      best = dish;
    }
  });
  return best;
}

const CircleSearch = () => {
  const canvasRef = useRef(null);
  const menuRef = useRef(null);
  const stroke = useRef([]);
  const [found, setFound] = useState(null);
  const [missed, setMissed] = useState(false);

  const show = (dish) => {
    setFound(dish);
    setMissed(!dish);
    if (dish) sound.chime();
  };

  // On phones the menu sits below the buttons, so bring the result into view.
  const pick = (dish) => {
    show(dish);
    const { top, bottom } = menuRef.current.getBoundingClientRect();
    if (top < 56 || bottom > window.innerHeight) {
      window.scrollTo({ top: window.scrollY + top - 72, behavior: "smooth" });
    }
  };

  const clear = () => {
    const canvas = canvasRef.current;
    canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
    stroke.current = [];
  };

  const point = (event) => {
    const box = canvasRef.current.getBoundingClientRect();
    return { x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height };
  };

  const start = (event) => {
    if (!event.isPrimary || event.button > 0) return;
    const canvas = canvasRef.current;
    canvas.setPointerCapture(event.pointerId);
    const dpr = Math.min(window.devicePixelRatio, 2);
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;
    stroke.current = [point(event)];
    setFound(null);
    setMissed(false);
  };

  const draw = (event) => {
    const points = stroke.current;
    if (!points.length) return;
    const from = points[points.length - 1];
    const to = point(event);
    if (Math.hypot(to.x - from.x, (to.y - from.y) / RATIO) < 0.006) return;
    points.push(to);
    if (points.length % 9 === 0) sound.tick();

    const { width, height } = canvasRef.current;
    const ctx = canvasRef.current.getContext("2d");
    ctx.lineCap = "round";
    // A wide faint pass under a narrow bright one reads as glow without a blur filter.
    for (const [size, alpha] of [[0.06, 0.16], [0.034, 0.3], [0.014, 1]]) {
      ctx.strokeStyle = `hsl(${215 + points.length * 4} 95% 62% / ${alpha})`;
      ctx.lineWidth = width * size;
      ctx.beginPath();
      ctx.moveTo(from.x * width, from.y * height);
      ctx.lineTo(to.x * width, to.y * height);
      ctx.stroke();
    }
  };

  const finish = () => {
    if (!stroke.current.length) return;
    const dish = findDish(stroke.current);
    clear();
    show(dish);
  };

  return (
    <section id="circle" className="overflow-hidden bg-[#ffd3bd] py-section text-ink">
      <div className="wrap grid items-center gap-10 md:grid-cols-2 md:gap-16">
        <div className="reveal">
          <h2 className="text-hero font-semibold">Circle a dish</h2>
          <p className="mt-6 max-w-md text-lg md:text-xl">
            This one works. Draw a ring around anything on the menu, with a finger, a pen or your mouse.
          </p>
          <div className="mt-7 flex flex-wrap gap-2">
            {DISHES.map((dish) => (
              <button
                key={dish.name}
                type="button"
                aria-pressed={found === dish}
                onClick={() => pick(dish)}
                className={`rounded-full border border-ink px-4 py-2.5 transition-colors ${found === dish ? "bg-ink text-white" : "hover:bg-ink/10"}`}
              >
                {dish.name}
              </button>
            ))}
          </div>
          <p role="status" className="mt-5 min-h-[1.5em] font-medium">{missed && "Nothing there. Try looping right around a plate."}</p>
        </div>

        <div ref={menuRef} className="reveal relative mx-auto w-full max-w-[min(540px,70svh)] overflow-hidden rounded-[2.4%] shadow-2xl shadow-[#8a3b1c]/40">
          <img src={menu} alt="A brunch menu on Galaxy Z Fold6 with galette, French fries, eggs on toast and pancakes" width="754" height="874" loading="lazy" draggable="false" className="block h-auto w-full select-none" />
          <span
            aria-hidden="true"
            className="dish-ring"
            style={
              found
                ? { left: `${found.x * 100}%`, top: `${found.y * 100}%`, width: `${found.rx * 215}%`, height: `${found.ry * 215}%`, opacity: 1 }
                : { left: "50%", top: "50%", width: "160%", height: "160%", opacity: 0 }
            }
          />
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            onPointerDown={start}
            onPointerMove={draw}
            onPointerUp={finish}
            onPointerCancel={clear}
            className="absolute inset-0 h-full w-full cursor-crosshair touch-none"
          />
          <div
            inert={found ? undefined : ""}
            className={`absolute inset-x-[3%] rounded-2xl bg-white p-5 shadow-xl short:px-4 short:py-1.5 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              found && found.y > 0.5 ? "top-[3%]" : "bottom-[3%]"
            } ${found ? "translate-y-0" : "translate-y-[130%]"}`}
          >
            <button type="button" aria-label="Close result" onClick={() => show(null) || setMissed(false)} className="absolute right-2 top-2 grid h-11 w-11 place-items-center">
              <X size={20} />
            </button>
            <h3 className="pr-10 text-2xl font-semibold tracking-tight">{found?.name}</h3>
            <p className="mt-1 text-ink/80 short:hidden">{found?.text}</p>
            <a
              href={`https://www.google.com/search?q=${encodeURIComponent(found?.name ?? "")}`}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-1 py-1 short:mt-0 font-semibold text-[#1f5eff]"
            >
              Search Google <ArrowUpRight aria-hidden="true" size={18} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CircleSearch;
