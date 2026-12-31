import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, Pause, Play, Captions } from 'lucide-react';
import type { CinematicSceneStop } from './webild/CinematicAssetConfig';

interface SilentVoiceNarratorProps {
  activeStop: CinematicSceneStop;
  isId: boolean;
}

/**
 * Silent-first, Voice-led Narration Control (Master Golden Excellent Plan §18-19):
 * - Audio defaults strictly OFF.
 * - Zero background music.
 * - Voice narration starts ONLY after explicit user click.
 * - Clean captions / transcript toggle always available.
 */
export const SilentVoiceNarrator: React.FC<SilentVoiceNarratorProps> = ({
  activeStop,
  isId,
}) => {
  const [speaking, setSpeaking] = useState(false);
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

  // Stop active voice cleanly whenever chapter changes so voices never overlap
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStop.id]);

  const captionText = isId ? activeStop.narrationId : activeStop.narrationEn;

  const handleToggleSpeech = () => {
    if (!supported) {
      setShowCaption((v) => !v);
      return;
    }

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(captionText);
    utterance.lang = isId ? 'id-ID' : 'en-US';
    utterance.rate = 0.96;
    utterance.pitch = 1.0;
    utterance.volume = 0.85;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setShowCaption(true);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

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
          <span className="tracking-wide">
            {speaking
              ? isId
                ? 'Hentikan Narasi'
                : 'Pause Voice'
              : isId
              ? 'Dengarkan Narasi'
              : 'Listen to Welcome'}
          </span>
        </button>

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
          <Volume2 className="h-3 w-3 animate-pulse text-[#E2C799]" aria-hidden="true" />
        )}
      </div>
    </div>
  );
};
