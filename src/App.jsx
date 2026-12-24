import { useEffect } from "react";
import { useLenis } from "lenis/react";
import Header from "./Components/Header";
import Hero from "./Components/Hero";
import Quotes from "./Components/Quotes";
import FeatureReel from "./Components/FeatureReel";
import Colours from "./Components/Colours";
import GalaxyAI from "./Components/GalaxyAI";
import CircleSearch from "./Components/CircleSearch";
import Performance from "./Components/Performance";
import Camera from "./Components/Camera";
import Durability from "./Components/Durability";
import SwitchToGalaxy from "./Components/SwitchToGalaxy";
import Questions from "./Components/Questions";
import FoldPlay from "./Components/FoldPlay";
import Footer from "./Components/Footer";

/** One shared observer reveals every `.reveal` and `.unfold` element the first time it is seen. */
function useReveal() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          // Also reveal anything already scrolled past, e.g. after a menu jump.
          if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    document.querySelectorAll(".reveal, .unfold").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

/** Hold smooth scrolling until the splash screen starts to open. */
function useScrollLock() {
  const lenis = useLenis();
  useEffect(() => {
    if (!lenis || !document.documentElement.classList.contains("splash-on")) return;
    const start = () => lenis.start();
    lenis.stop();
    window.addEventListener("splash:open", start, { once: true });
    return () => window.removeEventListener("splash:open", start);
  }, [lenis]);
}

const App = () => {
  useScrollLock();
  useReveal();
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Quotes />
        <FeatureReel />
        <Colours />
        <GalaxyAI />
        <CircleSearch />
        <Performance />
        <Camera />
        <Durability />
        <SwitchToGalaxy />
        <Questions />
        <FoldPlay />
      </main>
      <Footer />
    </>
  );
};

export default App;
