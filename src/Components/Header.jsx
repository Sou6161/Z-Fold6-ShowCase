import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import SoundToggle from "./SoundToggle";

const LINKS = [
  ["Design", "#design"],
  ["Colours", "#colours"],
  ["Galaxy AI", "#galaxy-ai"],
  ["Performance", "#performance"],
  ["Camera", "#camera"],
  ["Questions", "#questions"],
  ["Fold it", "#fold-it"],
];

const Header = () => {
  const [open, setOpen] = useState(false);
  const barRef = useRef(null);

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      barRef.current.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    };
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-ink/95 text-white">
      <span ref={barRef} aria-hidden="true" className="spectrum absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0" />
      <div className="wrap flex h-14 items-center justify-between">
        <a href="#top" className="whitespace-nowrap text-lg font-semibold tracking-tight">
          Galaxy Z Fold6
        </a>
        <nav aria-label="Main" className="hidden gap-5 lg:gap-7 text-[0.95rem] text-white/75 md:flex">
          {LINKS.map(([label, href]) => (
            <a key={href} href={href} className="transition-colors hover:text-white">
              {label}
            </a>
          ))}
        </nav>
        <div className="-mr-3 flex items-center">
        <SoundToggle />
        <button
          type="button"
          className="grid h-12 w-12 place-items-center md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        </div>
      </div>
      <nav
        id="mobile-menu"
        aria-label="Mobile"
        hidden={!open}
        className="wrap border-t border-white/10 bg-ink pb-4 pt-2 md:hidden"
      >
        {LINKS.map(([label, href]) => (
          <a key={href} href={href} onClick={() => setOpen(false)} className="block py-3 text-xl">
            {label}
          </a>
        ))}
      </nav>
    </header>
  );
};

export default Header;
