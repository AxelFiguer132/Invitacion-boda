"use client";

import { useEffect, useState } from "react";

export function CountdownTimer({ targetDateIso }: { targetDateIso: string }) {
  const [mounted, setMounted] = useState(false);
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isOver: false,
  });

  useEffect(() => {
    setMounted(true);

    const targetTime = new Date(targetDateIso).getTime();

    function update() {
      const now = Date.now();
      const diff = targetTime - now;

      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isOver: true });
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds, isOver: false });
    }

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [targetDateIso]);

  // Loading state placeholder structure (to prevent hydration layout shift)
  if (!mounted) {
    return (
      <section className="py-4 mx-auto w-full max-w-xs sm:max-w-sm relative z-10">
        <div className="flex items-center justify-between">
          {[
            { label: "Días" },
            { label: "Horas" },
            { label: "Minutos" },
            { label: "Segundos" },
          ].map((block) => (
            <div key={block.label} className="flex flex-col items-center text-center flex-1">
              <span className="countdown-minimal-number">
                --
              </span>
              <span className="countdown-minimal-label mt-1">
                {block.label}
              </span>
            </div>
          ))}
        </div>
      </section>
    );
  }

  const blocks = [
    { value: timeLeft.days, label: "Días" },
    { value: timeLeft.hours, label: "Horas" },
    { value: timeLeft.minutes, label: "Minutos" },
    { value: timeLeft.seconds, label: "Segundos" },
  ];

  return (
    <section className="py-4 mx-auto w-full max-w-xs sm:max-w-sm relative z-10">
      <div className="flex items-center justify-between">
        {blocks.map((block) => (
          <div key={block.label} className="flex flex-col items-center text-center flex-1">
            <span className="countdown-minimal-number">
              {block.value.toString().padStart(2, "0")}
            </span>
            <span className="countdown-minimal-label mt-1">
              {block.label}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
