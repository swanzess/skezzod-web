"use client";

import { useState } from "react";
import { isSpeechSupported, speak, stopSpeaking, downloadAsText } from "@/lib/offlineAudio";

export function ListenAndSaveControls({ text, filename }: { text: string; filename: string }) {
  const [speaking, setSpeaking] = useState(false);
  const supported = isSpeechSupported();

  const handleListen = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    speak(text, () => setSpeaking(false));
  };

  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {supported && (
        <button
          type="button"
          onClick={handleListen}
          className="rounded-full bg-soft/40 px-3 py-1.5 text-xs font-bold text-accent hover:bg-soft/60"
        >
          {speaking ? "⏹ Stop" : "🔊 Listen"}
        </button>
      )}
      <button
        type="button"
        onClick={() => downloadAsText(filename, text)}
        className="rounded-full bg-soft/40 px-3 py-1.5 text-xs font-bold text-accent hover:bg-soft/60"
      >
        ⬇ Save for offline
      </button>
    </div>
  );
}
