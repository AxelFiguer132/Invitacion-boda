"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  url: string;
};

export function MusicPlayer({ url }: Props) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [showTooltip, setShowTooltip] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Initialize audio instance
    const audio = new Audio(url);
    audio.loop = true;
    audio.volume = 0.5; // Moderate volume
    audioRef.current = audio;

    // Attempt autoplay
    const playPromise = audio.play();

    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setIsPlaying(true);
          setShowTooltip(false);
        })
        .catch(() => {
          // Autoplay was prevented. Register a one-time click listener to start playing.
          console.log("Autoplay bloqueado por el navegador. Esperando interacción del usuario.");

          const handleFirstInteraction = () => {
            audio.play()
              .then(() => {
                setIsPlaying(true);
                setShowTooltip(false);
              })
              .catch((err) => console.log("Fallo al reproducir audio tras interacción:", err));

            // Clean up event listeners after first interaction
            window.removeEventListener("click", handleFirstInteraction);
            window.removeEventListener("touchstart", handleFirstInteraction);
          };

          window.addEventListener("click", handleFirstInteraction);
          window.addEventListener("touchstart", handleFirstInteraction);
        });
    }

    // Cleanup on unmount
    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, [url]);

  // Hide tooltip automatically after 6 seconds
  useEffect(() => {
    if (showTooltip) {
      const timer = setTimeout(() => {
        setShowTooltip(false);
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [showTooltip]);

  const togglePlay = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play()
        .then(() => {
          setIsPlaying(true);
          setShowTooltip(false);
        })
        .catch((err) => console.error("Error al reproducir audio:", err));
    }
  };

  if (!url) return null;

  return (
    <div className="fixed bottom-[5rem] right-[1rem] z-50 flex flex-col items-end">
      {/* Tooltip hint */}
      {showTooltip && (
        <div className="mb-2 mr-1 animate-bounce rounded-lg bg-white/90 border border-[var(--glass-border)] px-3 py-1.5 text-xs font-semibold text-[var(--foreground)] shadow-md backdrop-blur-sm select-none">
          🎵 Escucha nuestra canción
        </div>
      )}

      {/* Floating Button */}
      <button
        type="button"
        onClick={togglePlay}
        className="group relative flex h-11 w-11 items-center justify-center rounded-full glass-panel shadow-lg backdrop-blur-md transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer"
        aria-label={isPlaying ? "Pausar música" : "Reproducir música"}
      >
        {/* Pulsing ring when playing */}
        {isPlaying && (
          <span className="absolute inset-0 -z-10 rounded-full bg-[var(--eucalyptus)]/20 animate-ping opacity-60" />
        )}

        {/* Spinning Vinyl Record Icon */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          className={`h-8 w-8 transition-transform ${isPlaying ? "animate-spin-slow" : ""}`}
        >
          {/* Vinyl body */}
          <circle cx="12" cy="12" r="10" fill="var(--foreground)" />
          <circle cx="12" cy="12" r="7.5" stroke="var(--sage)" strokeWidth="0.5" fill="none" opacity="0.4" />
          <circle cx="12" cy="12" r="5" stroke="var(--sage)" strokeWidth="0.5" fill="none" opacity="0.3" />
          {/* Center label */}
          <circle cx="12" cy="12" r="3" fill="var(--sage)" />
          
          {isPlaying ? (
            // Spindle dot (playing)
            <circle cx="12" cy="12" r="1" fill="var(--eucalyptus)" />
          ) : (
            // Tiny Play triangle in the center
            <path d="M11 10.2v3.6l3-1.8z" fill="var(--eucalyptus)" />
          )}
        </svg>
      </button>
    </div>
  );
}
