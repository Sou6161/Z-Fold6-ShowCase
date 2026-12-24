import { useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { setSound } from "../lib/sound";

const SoundToggle = () => {
  const [on, setOn] = useState(false);

  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label="Sound"
      title={on ? "Turn sound off" : "Turn sound on"}
      onClick={() => {
        setSound(!on);
        setOn(!on);
      }}
      className={`grid h-12 w-12 place-items-center transition-colors ${on ? "text-mint" : "text-white/75 hover:text-white"}`}
    >
      {on ? <Volume2 size={21} /> : <VolumeX size={21} />}
    </button>
  );
};

export default SoundToggle;
