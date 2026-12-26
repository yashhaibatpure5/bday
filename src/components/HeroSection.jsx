import React from 'react';
import { motion } from 'framer-motion';
import { useBirthdayConfig } from '../utils/configStore';

export default function HeroSection({ onNavigate }) {
  const BIRTHDAY_CONFIG = useBirthdayConfig();
  const titleLines = [
    'Happy Birthday',
    'To My Special Person',
    `${BIRTHDAY_CONFIG.cousinName} 👑`,
  ];

  return (
    <section
      id="hero"
      className="relative overflow-hidden bg-gradient-to-b from-[#ffd6e7]/55 via-[#f3e8ff]/45 to-[#fffaf7] pt-14 pb-16 px-4 min-h-[85vh] flex items-center"
    >
      {/* Decorative soft blobs */}
      <div className="pointer-events-none absolute -top-20 -left-20 w-72 h-72 rounded-full bg-[#ff8fab]/25 blur-3xl" />
      <div className="pointer-events-none absolute top-20 -right-20 w-72 h-72 rounded-full bg-[#c8b6ff]/30 blur-3xl" />

      <div className="max-w-4xl mx-auto text-center relative z-10 flex flex-col items-center">
        {/* Floating Gift Ribbon Icon */}
        <motion.div
          animate={{ y: [0, -10, 0], rotate: [-3, 3, -3] }}
          transition={{ repeat: Infinity, duration: 2.8, ease: 'easeInOut' }}
          className="text-6xl mb-3 select-none"
        >
          🎁🎈
        </motion.div>

        {/* Line-by-line Slide-Up Heading */}
        <h1 className="font-display font-bold text-4xl sm:text-5xl md:text-6xl leading-tight tracking-tight text-[#1f1b24]">
          {titleLines.map((line, idx) => (
            <span key={line} className="block overflow-hidden py-0.5">
              <motion.span
                className={`block ${idx === 1 ? 'text-[#e63973]' : idx === 2 ? 'text-[#7c3aed]' : ''}`}
                initial={{ y: '110%', opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.7, delay: idx * 0.18, ease: [0.22, 1, 0.36, 1] }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.6 }}
          className="mt-4 text-lg sm:text-xl font-bold text-[#5d4a66]"
        >
          {BIRTHDAY_CONFIG.hero.subtitle}
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.6 }}
          className="mt-2 max-w-xl text-sm sm:text-base text-[#5d4a66]"
        >
          {BIRTHDAY_CONFIG.hero.line}
        </motion.p>

        {/* Round Photo Frame with Glowing Pink Border */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.85, type: 'spring', stiffness: 180, damping: 14 }}
          className="relative mt-7 mb-7"
        >
          <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-full p-1.5 bg-gradient-to-tr from-[#ff8fab] via-[#ffd166] to-[#c8b6ff] shadow-[0_0_35px_rgba(255,143,171,0.55)]">
            <img
              src={BIRTHDAY_CONFIG.hero.photo}
              alt={BIRTHDAY_CONFIG.cousinName}
              className="w-full h-full rounded-full object-cover border-4 border-white"
            />
          </div>
          <div className="absolute -bottom-2 -right-2 bg-white rounded-full w-11 h-11 flex items-center justify-center text-2xl shadow-lg border-2 border-[#ffd6e7]">
            💖
          </div>
        </motion.div>

        {/* Primary CTA Button */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0, duration: 0.5 }}
          className="flex flex-wrap items-center justify-center gap-3"
        >
          <button
            type="button"
            onClick={() => onNavigate('gallery')}
            className="px-7 py-3.5 rounded-full bg-[#ff4d8d] text-white font-bold text-sm shadow-lg shadow-[#ff8fab]/50 hover:scale-105 active:scale-95 transition-transform cursor-pointer"
          >
            Unwrap Photo Gifts 🎁📸
          </button>
        </motion.div>
      </div>
    </section>
  );
}
