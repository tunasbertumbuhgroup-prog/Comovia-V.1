import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, Pause, Play, Captions, RotateCw } from 'lucide-react';
import type { CinematicSceneStop } from './webild/CinematicAssetConfig';

interface SilentVoiceNarratorProps {
  activeStop: CinematicSceneStop;
  isId: boolean;
}

/**
 * Silent-first, Voice-led Narration Control decoupled from scroll:
 * - Audio defaults strictly OFF.
 * - Zero background music.
 * - Voice narration starts ONLY after explicit user click.
 * - Scrolling manually does NOT cancel active voice narration; users control Pause/Stop
 *   independently, or click "Sync Act" to switch narration to the currently visible act.
 */
export const SilentVoiceNarrator: React.FC<SilentVoiceNarratorProps> = ({
  activeStop,
  isId,
}) => {
  const [speaking, setSpeaking] = useState(false);
  const [speakingStopId, setSpeakingStopId] = useState<string | null>(null);
  const [showCaption, setShowCaption] = useState(false);
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    setSupported(typeof window !== 'undefined' && 'speechSynthesis' in window);
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const captionText = isId ? activeStop.narrationId : activeStop.narrationEn;

  const speakStop = (stop: CinematicSceneStop) => {
    if (!supported) {
      setShowCaption(true);
      return;
    }
    const text = isId ? stop.narrationId : stop.narrationEn;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = isId ? 'id-ID' : 'en-US';
    utterance.rate = 0.96;
    utterance.pitch = 1.0;
    utterance.volume = 0.85;
    utterance.onend = () => {
      setSpeaking(false);
      setSpeakingStopId(null);
    };
    utterance.onerror = () => {
      setSpeaking(false);
      setSpeakingStopId(null);
    };
    setShowCaption(true);
    setSpeaking(true);
    setSpeakingStopId(stop.id);
    window.speechSynthesis.speak(utterance);
  };

  const handleToggleSpeech = () => {
    if (!supported) {
      setShowCaption((v) => !v);
      return;
    }
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      setSpeakingStopId(null);
      return;
    }
    speakStop(activeStop);
  };

  const outOfSync = speaking && speakingStopId !== null && speakingStopId !== activeStop.id;

  return (
    <div className="pointer-events-auto flex flex-col items-start gap-2">
      {showCaption && (
        <div
          role="region"
          aria-live="polite"
          data-testid="voice-caption-bar"
          className="max-w-[300px] sm:max-w-[380px] text-xs leading-relaxed text-[#F8F4EF] drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]"
        >
          <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#E2C799]">
            {activeStop.actCode} · {isId ? activeStop.titleId : activeStop.titleEn}
          </p>
          <p className="mt-1 text-[#F8F4EF]/95">{captionText}</p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium">
        <button
          type="button"
          data-testid="silent-voice-toggle"
          onClick={handleToggleSpeech}
          aria-pressed={speaking}
          className="comovia-link-light inline-flex items-center gap-1.5 text-[#F8F4EF]/90 hover:text-[#E2C799]"
        >
          {speaking ? (
            <Pause className="h-3.5 w-3.5 text-[#E2C799]" aria-hidden="true" />
          ) : supported ? (
            <Play className="h-3.5 w-3.5 text-[#E2C799]" aria-hidden="true" />
          ) : (
            <VolumeX className="h-3.5 w-3.5 text-[#E2C799]" aria-hidden="true" />
          )}
          <span className="tracking-wide whitespace-nowrap">
            {speaking
              ? isId
                ? 'Hentikan Narasi'
                : 'Pause Voice'
              : isId
              ? 'Dengarkan Narasi'
              : 'Listen to Welcome'}
          </span>
        </button>

        {outOfSync && (
          <button
            type="button"
            data-testid="voice-sync-act"
            onClick={() => speakStop(activeStop)}
            className="comovia-link-light inline-flex items-center gap-1 text-[#E2C799] hover:text-[#F8F4EF]"
          >
            <RotateCw className="h-3 w-3" aria-hidden="true" />
            <span className="whitespace-nowrap">{isId ? 'Babak Ini' : 'Sync Act'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setShowCaption((v) => !v)}
          aria-pressed={showCaption}
          aria-label={isId ? 'Tampilkan transkrip narasi' : 'Toggle voice caption transcript'}
          className="comovia-link-light inline-flex items-center gap-1 text-[#D6D1C7] hover:text-[#F8F4EF]"
        >
          <Captions className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{showCaption ? (isId ? 'Tutup Teks' : 'Hide Text') : 'CC'}</span>
        </button>

        {speaking && (
          <Volume2 className="h-3 w-3 text-[#E2C799]" aria-hidden="true" />
        )}
      </div>
    </div>
  );
};
