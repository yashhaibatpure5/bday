import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { useBirthdayConfig } from '../utils/configStore';

export default function SpecialUnlock({ onContinue }) {
  const BIRTHDAY_CONFIG = useBirthdayConfig();
  const [unwrapped, setUnwrapped] = useState(false);

  useEffect(() => {
    if (!unwrapped) return;
    const timer = setTimeout(() => {
      onContinue?.();
    }, 4500);
    return () => clearTimeout(timer);
  }, [unwrapped, onContinue]);

  const handleUnwrap = () => {
    if (unwrapped) return;
    setUnwrapped(true);
    confetti({ particleCount: 100, spread: 85, origin: { y: 0.6 } });
  };

  return (
    <section id="special-unlock" className="py-12 px-4 max-w-3xl mx-auto">
      {!unwrapped ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          onClick={handleUnwrap}
          className="cursor-pointer bg-gradient-to-br from-[#ffd6e7]/70 via-white to-[#f3e8ff]/70 rounded-3xl border-2 border-[#ffd166] shadow-2xl p-8 sm:p-12 text-center flex flex-col items-center"
        >
          <span className="inline-block px-3 py-1 rounded-full bg-[#ffd166] text-[#1f1b24] text-xs font-extrabold uppercase tracking-wider mb-3">
            🎁 Gift #4 • Game Won!
          </span>
          <h2 className="font-display font-bold text-3xl text-[#1f1b24] mb-2">
            You Unlocked A Special Surprise! 🎁
          </h2>
          <p className="text-sm text-[#5d4a66] mb-6">Tap the Golden Gift Box to unwrap your special photo &amp; wish!</p>
          <motion.div
            animate={{ rotate: [-4, 4, -4], scale: [1, 1.06, 1] }}
            transition={{ repeat: Infinity, duration: 1.4 }}
            className="text-7xl mb-5"
          >
            🎁
          </motion.div>
          <button
            type="button"
            onClick={handleUnwrap}
            className="px-7 py-3.5 rounded-full bg-[#ff4d8d] text-white font-bold shadow-lg hover:scale-105 active:scale-95 transition-transform cursor-pointer"
          >
            Unwrap Special Photo 🎁✨
          </button>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 160, damping: 16 }}
          className="bg-gradient-to-br from-[#ffd6e7]/60 via-white to-[#f3e8ff]/60 rounded-3xl border-2 border-[#ff8fab] shadow-2xl p-6 sm:p-10 text-center"
        >
          <span className="inline-block px-3 py-1 rounded-full bg-[#ffd166] text-[#1f1b24] text-xs font-extrabold uppercase tracking-wider mb-3">
            Unlocked! 🎉
          </span>
          <h2 className="font-display font-bold text-3xl text-[#1f1b24] mb-5">
            {BIRTHDAY_CONFIG.specialUnlock.caption}
          </h2>

          <div className="max-w-md mx-auto rounded-3xl overflow-hidden border-4 border-white shadow-xl mb-6">
            <img
              src={BIRTHDAY_CONFIG.specialUnlock.photo}
              alt={BIRTHDAY_CONFIG.specialUnlock.caption}
              className="w-full h-80 object-cover"
            />
          </div>

          <p className="max-w-xl mx-auto text-[#1f1b24] text-base sm:text-lg leading-relaxed font-medium bg-white/80 rounded-2xl p-5 border border-[#ffd6e7]">
            {BIRTHDAY_CONFIG.specialUnlock.wish}
          </p>

          <p className="mt-4 text-xs font-bold text-[#7c3aed]">
            Auto-redirecting to Last Celebration in a moment... ✨
          </p>

          <button
            type="button"
            onClick={() => onContinue?.()}
            className="inline-block mt-4 px-8 py-3.5 rounded-full bg-[#ff4d8d] text-white font-bold shadow-lg shadow-[#ff8fab]/50 hover:scale-105 active:scale-95 transition-transform cursor-pointer"
          >
            Go To Last Celebration 🎉
          </button>
        </motion.div>
      )}
    </section>
  );
}
