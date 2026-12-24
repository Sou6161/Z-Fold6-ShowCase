import hinge from "../assets/images/durability-hinge.webp";
import aluminium from "../assets/images/durability-aluminum.webp";
import glass from "../assets/images/durability-shatterproof.webp";
import water from "../assets/images/durability-waterproof-a.webp";

const PARTS = [
  [hinge, "Dual rail FlexHinge", "Slim, and engineered for endurance.", "bg-[#2743c9]"],
  [aluminium, "Armor Aluminum", "An enhanced frame that keeps the screens protected.", "bg-[#b3274f]"],
  [glass, "Gorilla® Glass Victus® 2", "Corning’s tough glass, front and back.", "bg-[#0d6f6c]"],
  [water, "IP48 water resistance", "For those unexpected spills.", "bg-[#5b2fc4]"],
];

// The panels start folded together and open out like the phone does.
const Durability = () => (
  <section className="overflow-hidden bg-black py-section text-white">
    <div className="wrap">
      <h2 className="reveal text-hero font-semibold">Built to last</h2>
      <ul className="unfold mt-10 grid grid-cols-2 md:mt-16 lg:grid-cols-4">
        {PARTS.map(([src, title, text, colour]) => (
          <li key={title} className={`flex flex-col ${colour}`}>
            <img src={src} alt="" width="316" height="224" loading="lazy" className="h-auto w-full mix-blend-luminosity" />
            <div className="p-4 pb-8 md:p-6 md:pb-12">
              <h3 className="text-lg font-semibold leading-tight md:text-2xl">{title}</h3>
              <p className="mt-2 text-white/85">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default Durability;
