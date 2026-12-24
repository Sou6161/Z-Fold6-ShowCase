import { useCallback, useRef } from "react";
import { useScrollFrame } from "../hooks/useScrollFrame";
import PageFold from "./PageFold";
import AutoVideo from "./AutoVideo";
import stars from "../assets/clips/ai-stars.mp4";
import starsPoster from "../assets/images/poster-ai-stars.webp";
import circle from "../assets/clips/circle-to-search.mp4";
import circlePoster from "../assets/images/poster-circle-to-search.webp";
import interpreter from "../assets/clips/interpreter.mp4";
import interpreterPoster from "../assets/images/poster-interpreter.webp";
import note from "../assets/clips/note-assist.mp4";
import notePoster from "../assets/images/poster-note-assist.webp";
import photo from "../assets/clips/photo-assist.mp4";
import photoPoster from "../assets/images/poster-photo-assist.webp";
import translate from "../assets/images/live-translate.webp";

const TOOLS = [
  {
    title: "Circle to Search",
    text: "Circle anything on the big screen with a finger or the S Pen, and search it without leaving the app.",
    clip: circle,
    poster: circlePoster,
    card: "bg-[#1f5eff] text-white",
    fit: "object-contain",
  },
  {
    title: "Interpreter",
    text: "Translates on the spot, whether you’re speaking for yourself or listening to a tour guide.",
    clip: interpreter,
    poster: interpreterPoster,
    card: "bg-mint text-ink",
    fit: "object-contain",
  },
  {
    title: "Note Assist",
    text: "Transcribes recordings, sorts them into notes and writes the summary while you multitask.",
    clip: note,
    poster: notePoster,
    card: "bg-amber text-ink",
    fit: "object-contain",
  },
  {
    title: "Photo Assist",
    text: "Hold a finger on an object to move, erase or enlarge it. The background fills itself in.",
    clip: photo,
    poster: photoPoster,
    card: "bg-[#6a45f0] text-white",
    fit: "object-cover",
  },
  {
    title: "Live Translate",
    text: "Take a call in another language. Both sides are translated as you talk, across various apps.",
    image: translate,
    card: "bg-coral text-ink",
    fit: "object-contain",
    media: "bg-[#f0f0f0]",
  },
];

const GalaxyAI = () => {
  const stackRef = useRef(null);

  // Each card sinks back as the next one slides over it.
  const update = useCallback(() => {
    const items = [...stackRef.current.children];
    const boxes = items.map((item) => item.getBoundingClientRect());
    items.forEach((item, i) => {
      const next = boxes[i + 1];
      const covered = next ? 1 - (next.top - boxes[i].top) / boxes[i].height : 0;
      const depth = Math.min(1, Math.max(0, covered));
      item.firstElementChild.style.transform = `scale(${1 - depth * 0.07})`;
      // A buried clip still counts as on screen, so tell it to rest.
      item.dispatchEvent(new CustomEvent("covered", { detail: depth > 0.85 }));
    });
  }, []);
  useScrollFrame(stackRef, update);

  return (
    <section id="galaxy-ai" className="bg-ink text-white">
      <PageFold>
        <AutoVideo src={stars} poster={starsPoster} label="Galaxy AI stars" className="aspect-square w-[min(40vw,30svh)]" />
        <h2 className="mt-4 text-hero font-semibold">Galaxy AI</h2>
        <p className="mt-6 max-w-xl text-balance px-5 text-lg md:text-2xl">Five tools that make the most of a bigger screen.</p>
      </PageFold>

      <ul ref={stackRef} className="wrap pb-section pt-[12vh]">
        {TOOLS.map((tool, i) => (
          <li key={tool.title} className="stack-item" style={{ "--i": i }}>
            <article className={`grid h-full origin-top overflow-hidden rounded-3xl p-5 portrait:grid-rows-[auto_minmax(0,1fr)] landscape:grid-cols-[2fr_3fr] md:p-8 ${tool.card}`}>
              <div className="flex flex-col justify-between gap-4 pb-6 landscape:pb-0 landscape:pr-8">
                <h3 className="text-title font-semibold">{tool.title}</h3>
                <p className="max-w-md text-lg md:text-xl">{tool.text}</p>
              </div>
              <div className={`min-h-0 overflow-hidden rounded-2xl ${tool.media ?? "bg-white"}`}>
                {tool.clip ? (
                  <AutoVideo src={tool.clip} poster={tool.poster} label={`${tool.title} demonstration`} className={`h-full w-full ${tool.fit}`} />
                ) : (
                  <img src={tool.image} alt="A phone call being translated live between French and English" loading="lazy" className={`h-full w-full ${tool.fit}`} />
                )}
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default GalaxyAI;
