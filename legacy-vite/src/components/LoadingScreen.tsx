import { useEffect, useState } from 'react';

interface LoadingScreenProps {
  onDone: () => void;
}

export function LoadingScreen({ onDone }: LoadingScreenProps) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const exitTimer = window.setTimeout(() => setExiting(true), 1250);
    const doneTimer = window.setTimeout(() => onDone(), 1700);
    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onDone]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#05070D] text-white transition-all duration-500 ${
        exiting ? 'pointer-events-none opacity-0 scale-[1.02]' : 'opacity-100'
      }`}
      aria-label="Loading Eldr"
    >
      <div className="pointer-events-none absolute h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(29,53,117,0.45)_0%,rgba(11,23,57,0.12)_55%,transparent_75%)] blur-xl" />

      <div className="relative flex flex-col items-center gap-6 px-6 text-center">
        <img
          src="/assets/logo-full-white.png"
          alt="eldr. — Think. Speak. Repeat!"
          className="h-24 w-auto object-contain sm:h-28"
        />

        <div className="w-52 overflow-hidden rounded-full bg-white/10 p-[2px]">
          <div className="animate-preloader-bar h-1 w-full rounded-full bg-white" />
        </div>

        <p className="font-mono-tech text-[10px] tracking-[0.26em] text-white/50 uppercase">
          Grades 5–12 · WSDC · BP · AP
        </p>
      </div>
    </div>
  );
}
