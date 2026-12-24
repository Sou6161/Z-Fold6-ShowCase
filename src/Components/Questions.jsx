import { Plus } from "lucide-react";

const FAQ_DATA = [
  {
    question: "What colours does Galaxy Z Fold6 come in?",
    answer:
      "Galaxy Z Fold6 is available in Silver Shadow, Pink and Navy. Crafted Black and White are special colours found only on Samsung.com",
  },
  {
    question: "What Galaxy AI features does Galaxy Z Fold6 have?",
    answer:
      "Galaxy Z Fold6 uses AI throughout many apps. For example, the camera uses AI Zoom; Photo Assist uses AI to fill backgrounds and move, resize or erase objects. Productivity tools include Interpreter, which works offline to translate conversations in real-time, and Live Translate, which facilitates calls. Composer feature for Chat Assist helps draft messages efficiently; Note Assist transcribes recordings and organizes notes.",
  },
  {
    question: "Why should I switch to Galaxy Z Fold6?",
    answer:
      "Galaxy Z Fold6 comes with a big screen, with a 15.89 cm Cover Screen and 19.32 cm Main Screen. Equipped with Galaxy AI, it is the perfect setup for high-powered productivity. Furthermore, Galaxy Z Fold6 is ideal for watching videos or an immersive gaming experience. Galaxy Z Fold6 hits a peak brightness of 2600 nits, a boost from Galaxy Z Fold5's 1750 nits. Its 3 Step Vision Booster also adjusts colour according to illuminance, keeping the display clear enough even outdoors or while on the go.",
  },
  {
    question: "Can Galaxy Z Fold6 use S Pen?",
    answer:
      "S Pen enables productive usage of Galaxy AI. While S Pen is supported on the Main Screen, Galaxy Z Fold6 does not come with an S Pen. Purchase the S Pen Fold Edition or S Pen Case to enjoy smooth note-taking and perform Air Commands.",
  },
  {
    question: "How long does the battery last on Galaxy Z Fold6?",
    answer:
      "A single charge lasts longer on Galaxy Z Fold6 than Galaxy Z Fold5. Though Galaxy Z Fold6 features the same 4400mAh (typical) battery as Galaxy Z Fold5, an advanced processor allows for more efficient power usage, so you can listen up to 77 hours of music or watch up to 23 hours of video.",
  },
  {
    question: "Why is Galaxy Z Fold6 good for gaming?",
    answer:
      "Its software has upgraded to Snapdragon® 8 Gen 3 Mobile Platform for Galaxy, a high-performance processor, to enable silky-smooth gaming. Besides featuring Vulkan API and the newest AP, its 3 Step Vision Booster also adjusts colour according to illuminance. Galaxy Z Fold6 hits a peak brightness of 2600 nits, a boost from Galaxy Z Fold5's 1750 nits. Vapor Chamber area also increased to support extended periods of heavy gameplay.",
  },
  {
    question: "How is Galaxy Z Fold6 different from Galaxy Z Fold5?",
    answer:
      "At 239 grams, Galaxy Z Fold6 is lighter and slimmer than Galaxy Z Fold5, making it more pocketable. An upgraded processor elevates Galaxy Z Fold6 performance across the board with CPU performance improved by 18%, GPU by 19% and NPU by 42% compared to Galaxy Z Fold5. Last but not least, the latest and most advanced version of Galaxy AI ups your productivity game.",
  },
  {
    question: "What kinds of cameras does Galaxy Z Fold6 have?",
    answer:
      "Galaxy Z Fold6 features a 10MP Front/Cover Camera. The Main Screen has a hidden 4MP Under Display Camera. And on the rear, Galaxy Z Fold6 is equipped with a 50MP Wide-angle Camera, 12MP Ultra Wide Camera and 10MP Telephoto Camera. Throughout your day, take crisp, clear photos enhanced by an advanced processor and AI-powered software. Download Expert RAW for even more creative control of Galaxy Z Fold6's pro-grade cameras.",
  },
  {
    question: "How durable is Galaxy Z Fold6?",
    answer:
      "Galaxy Z Fold6 features the durable dual rail FlexHinge and carries a IP48 rating for water resistance. Its front and back glass are applied with the latest Corning® Gorilla® Glass Victus® 2 material and metal frame with Armor Aluminum.",
  },
];

const Questions = () => (
  <section id="questions" className="bg-ink py-section text-white">
    <div className="wrap grid gap-10 lg:grid-cols-[1fr_2fr]">
      <h2 className="reveal text-title font-semibold">Questions, answered</h2>
      <div className="border-b border-white/15">
        {FAQ_DATA.map(({ question, answer }) => (
          <details key={question} name="faq" className="group border-t open:text-mint border-white/15">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-medium md:text-xl [&::-webkit-details-marker]:hidden">
              {question}
              <Plus aria-hidden="true" className="shrink-0 text-mint transition-transform duration-300 group-open:rotate-45" />
            </summary>
            <p className="max-w-2xl pb-7 leading-relaxed text-white/80">{answer}</p>
          </details>
        ))}
      </div>
    </div>
  </section>
);

export default Questions;
