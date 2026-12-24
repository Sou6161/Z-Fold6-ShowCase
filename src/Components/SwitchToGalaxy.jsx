import switching from "../assets/images/why-switch-switching.webp";
import sharing from "../assets/images/why-switch-sharing.webp";
import secure from "../assets/images/why-switch-secure.webp";
import phones from "../assets/images/switch-to-galaxy.webp";
import qr from "../assets/images/try-galaxy.webp";
import accessories from "../assets/images/accessories.webp";

const REASONS = [
  [switching, "Simple switching from iOS", "Smart Switch moves your photos, videos, contacts and apps across."],
  [sharing, "Seamless sharing", "Send files between devices quickly and securely, including iOS and PCs."],
  [secure, "Your privacy, secured", "See which apps use your information, and choose whether AI runs on your device or in the cloud."],
];

const SwitchToGalaxy = () => (
  <section className="backdrop-dawn py-section text-ink">
    <div className="wrap">
      <h2 className="reveal text-title font-semibold">Why switch to Galaxy</h2>
      <ul className="mt-10 grid gap-10 md:mt-14 md:grid-cols-3">
        {REASONS.map(([icon, title, text]) => (
          <li key={title} className="reveal">
            <img src={icon} alt="" width="48" height="48" loading="lazy" className="rounded-full" />
            <h3 className="mt-4 text-xl font-semibold tracking-tight">{title}</h3>
            <p className="mt-1 max-w-sm text-ink/80">{text}</p>
          </li>
        ))}
      </ul>

      <div className="mt-16 grid gap-5 md:grid-cols-2">
        <article className="reveal flex items-center gap-6 rounded-2xl bg-white p-6 md:p-8">
          <img src={qr} alt="QR code for the Try Galaxy app" loading="lazy" className="h-auto w-28 shrink-0 rounded-lg sm:w-40" />
          <div>
            <h3 className="text-2xl font-semibold tracking-tight">Try Galaxy on your phone</h3>
            <p className="mt-2 text-ink/80">Scan the code and take it for a spin on the phone you have now.</p>
            <img src={phones} alt="" loading="lazy" className="mt-5 hidden h-auto w-44 lg:block" />
          </div>
        </article>
        <article className="reveal relative min-h-[260px] overflow-hidden rounded-2xl bg-[#f3f3f3]">
          <img src={accessories} alt="Galaxy Z Fold6 cases and S Pen" width="631" height="416" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          <h3 className="absolute bottom-5 left-5 rounded-full bg-ink px-4 py-2 font-medium text-white">Cases and S Pen</h3>
        </article>
      </div>
    </div>
  </section>
);

export default SwitchToGalaxy;
