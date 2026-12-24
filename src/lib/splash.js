import { FILM, GAME, loadFrame, loadOrder, PORTRAIT, REEL } from "./frames";

const images = Object.values(
  import.meta.glob("../assets/images/*.webp", { eager: true, query: "?url", import: "default" })
);
const clips = Object.values(
  import.meta.glob("../assets/clips/*.mp4", { eager: true, query: "?url", import: "default" })
);

const LONGEST = 9000; // A slow connection never waits longer than this.
const AT_ONCE = 12;
const SEEN = "splash-seen";

const loadImage = (url) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = img.onerror = resolve;
    img.src = url;
  });

/** Runs the jobs a few at a time and reports each one as it finishes. */
async function runAll(jobs, atOnce, onDone = () => {}) {
  const queue = [...jobs];
  const worker = async () => {
    while (queue.length) {
      await queue.shift()();
      onDone();
    }
  };
  await Promise.all(Array.from({ length: atOnce }, worker));
}

function firstVisit() {
  try {
    const seen = sessionStorage.getItem(SEEN);
    sessionStorage.setItem(SEEN, "1");
    return !seen;
  } catch {
    return true; // Storage can be blocked; just show the full version.
  }
}

/**
 * Drives the splash screen in index.html from real downloads: the font, the whole
 * opening film, every picture, and enough of the later films to scrub them.
 * The rest is fetched quietly once the page is open.
 */
export async function runSplash() {
  const splash = document.getElementById("splash");
  const root = document.getElementById("root");
  const page = document.documentElement;
  const percent = splash.querySelector("[data-percent]");
  const saveData = navigator.connection?.saveData;
  const size = window.matchMedia(PORTRAIT).matches ? "tall" : "wide";
  const pick = (sets, step) => loadOrder(sets[size].count, step).map((i) => () => loadFrame(sets[size], i));

  root.inert = true;
  const fonts = document.fonts.load('600 1em "Urbanist Variable"').catch(() => {});
  fonts.then(() => splash.classList.add("ready"));

  const jobs = saveData
    ? [() => fonts, ...pick(FILM, 4)]
    : [() => fonts, ...pick(FILM, 1), ...images.map((url) => () => loadImage(url)), ...pick(REEL, 4), ...pick(GAME, 4)];

  let done = 0;
  runAll(jobs, AT_ONCE, () => {
    done++;
  });

  // Long enough to be seen; brief when the visitor reloads.
  const shortest = firstVisit() ? 2200 : 900;
  const began = performance.now();
  let shown = 0;
  await new Promise((resolve) => {
    let last = began;
    const frame = (now) => {
      const real = Math.min(done / jobs.length, (now - began) / shortest);
      shown += (real - shown) * (1 - Math.exp(-(now - last) / 110));
      if (real >= 1 && shown > 0.994) shown = 1;
      last = now;
      const whole = Math.floor(shown * 100);
      splash.style.setProperty("--p", shown.toFixed(4));
      percent.textContent = `${whole}%`;
      splash.setAttribute("aria-valuenow", whole);
      if (shown === 1 || now - began > LONGEST) resolve();
      else requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
  await new Promise((resolve) => setTimeout(resolve, 260));

  // The page was not there yet when the browser looked for the #section in the link.
  if (window.location.hash && window.scrollY === 0) {
    document.getElementById(decodeURIComponent(window.location.hash.slice(1)))?.scrollIntoView({ behavior: "instant" });
  }

  root.inert = false;
  splash.classList.add("open");
  page.classList.remove("splash-on");
  page.classList.add("splash-opened");
  window.dispatchEvent(new Event("splash:open"));
  setTimeout(() => {
    splash.remove();
    page.classList.remove("splash-opened");
  }, 2000);

  if (saveData) return;
  await runAll([...pick(REEL, 1), ...pick(GAME, 1)], 4);
  await runAll(clips.map((url) => () => fetch(url, { priority: "low" }).then((r) => r.blob()).catch(() => {})), 1);
}
