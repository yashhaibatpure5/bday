import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { useBirthdayConfig } from '../utils/configStore';
import PandaMascot from './PandaMascot';

export default function VirtualHug({ onComplete }) {
  const BIRTHDAY_CONFIG = useBirthdayConfig();
  const [hugSent, setHugSent] = useState(false);
  const [showOverlapPhoto, setShowOverlapPhoto] = useState(false);

  useEffect(() => {
    if (!hugSent) return;
    const photoTimer = setTimeout(() => {
      setShowOverlapPhoto(true);
    }, 850);
    const nextTimer = setTimeout(() => {
      onComplete?.();
    }, 4200);
    return () => {
      clearTimeout(photoTimer);
      clearTimeout(nextTimer);
    };
  }, [hugSent, onComplete]);

  const handleSendHug = () => {
    if (hugSent) return;
    setHugSent(true);
    confetti({ particleCount: 95, spread: 85, origin: { y: 0.6 } });
  };

  return (
    <section id="hug" className="py-14 px-4 max-w-4xl mx-auto">
      <div className="bg-gradient-to-br from-[#f3e8ff]/70 via-white to-[#ffd6e7]/60 rounded-[2rem] border-2 border-[#c8b6ff] shadow-xl p-6 sm:p-10 text-center">
        <span className="inline-block px-3 py-1 rounded-full bg-white text-[#7c3aed] text-xs font-extrabold uppercase tracking-wider mb-2 border border-[#c8b6ff]">
          🎁 Gift #6 • Special Hug
        </span>
        <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#1f1b24]">
          A Big Hug For My Favourite Person 🤗🐼
        </h2>
        <p className="text-sm text-[#5d4a66] mt-1">
          For my best friend, my supporter, and the person who always stands by me!
        </p>

        {/* Friendly Side-Hug Stage + Overlapping Photo After Hug */}
        <div className="relative flex items-center justify-center my-8 min-h-[240px]">
          {hugSent && (
            <motion.div
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1.1, y: [-6, -16, -6] }}
              transition={{ repeat: Infinity, duration: 1.6 }}
              className="absolute -top-3 text-3xl pointer-events-none z-10"
            >
              🤗 ✨ 💖 ✨ 🤗
            </motion.div>
          )}

          {/* Pink Bow Panda */}
          <motion.div
            animate={
              hugSent
                ? { x: 24, y: [0, -14, 0], rotate: 4 }
                : { x: -16, y: 0, rotate: 0 }
            }
            transition={
              hugSent
                ? { x: { type: 'spring', stiffness: 140 }, y: { repeat: Infinity, duration: 0.9 } }
                : { duration: 0.5 }
            }
          >
            <PandaMascot size={125} pose={hugSent ? 'sideHug' : 'wave'} pinkBow />
          </motion.div>

          {/* Blue Cap Panda */}
          <motion.div
            animate={
              hugSent
                ? { x: -24, y: [0, -14, 0], rotate: -4 }
                : { x: 16, y: 0, rotate: 0 }
            }
            transition={
              hugSent
                ? { x: { type: 'spring', stiffness: 140 }, y: { repeat: Infinity, duration: 0.9 } }
                : { duration: 0.5 }
            }
          >
            <PandaMascot size={125} pose={hugSent ? 'sideHug' : 'wave'} blueCap />
          </motion.div>

          {/* Overlapping Photo Revealed Right Over the Panda Hug */}
          <AnimatePresence>
            {showOverlapPhoto && (
              <motion.div
                initial={{ opacity: 0, scale: 0.65, y: 24, rotate: -4 }}
                animate={{ opacity: 1, scale: 1, y: 0, rotate: 1.5 }}
                transition={{ type: 'spring', stiffness: 180, damping: 14 }}
                className="absolute z-20 bg-white p-2.5 pb-4 rounded-3xl border-4 border-[#ff8fab] shadow-2xl max-w-[230px] w-full"
              >
                <img
                  src={BIRTHDAY_CONFIG.hugPhoto}
                  alt={BIRTHDAY_CONFIG.hugPhotoCaption}
                  className="w-full h-44 object-cover rounded-2xl"
                />
                <p className="font-display font-bold text-sm text-[#1f1b24] mt-2">
                  {BIRTHDAY_CONFIG.hugPhotoCaption}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {!hugSent && (
          <button
            type="button"
            onClick={handleSendHug}
            className="px-7 py-3.5 rounded-full bg-[#ff4d8d] text-white font-bold text-base shadow-lg shadow-[#ff8fab]/50 hover:scale-105 active:scale-95 transition-transform cursor-pointer"
          >
            Send A Big Hug 🤗
          </button>
        )}

        {hugSent && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 space-y-2"
          >
            <p className="text-lg font-bold text-[#e63973]">
              Sending you the warmest hug! Thank you for always supporting me in everything! 🤗🐼❤️
            </p>
            <p className="text-base font-display font-bold text-[#1f1b24]">
              Happy Birthday To My Special Person &amp; Best Friend! ❤️🎀🐼
            </p>
            <p className="text-xs font-bold text-[#7c3aed] pt-1">
              Moving to your Final Note... 💌
            </p>
            <button
              type="button"
              onClick={() => onComplete?.()}
              className="mt-2 px-5 py-2 rounded-full bg-[#c8b6ff] text-[#1f1b24] text-xs font-bold hover:scale-105 cursor-pointer"
            >
              Read Final Note →
            </button>
          </motion.div>
        )}
      </div>
    </section>
  );
}
