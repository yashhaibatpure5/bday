import React from 'react';
import { motion } from 'framer-motion';
import { useBirthdayConfig } from '../utils/configStore';

/**
 * Consistent cute Panda mascot used across the entire website.
 * Strictly family-friendly poses: idle/float, wave, dance, clap, jump, eat, sideHug.
 */
export default function PandaMascot({
  size = 130,
  pose = 'float',
  partyHat = false,
  balloons = false,
  pinkBow = false,
  blueCap = false,
  holdingLetter = false,
  holdingCake = false,
  className = '',
}) {
  const BIRTHDAY_CONFIG = useBirthdayConfig();
  if (BIRTHDAY_CONFIG.customPandaImage) {
    return (
      <motion.img
        src={BIRTHDAY_CONFIG.customPandaImage}
        alt="Cute Panda"
        style={{ width: size, height: size }}
        className={`object-contain select-none ${className}`}
        animate={
          pose === 'jump'
            ? { y: [0, -22, 0], scale: [1, 1.08, 1] }
            : pose === 'dance'
            ? { rotate: [-6, 6, -6], y: [0, -10, 0] }
            : { y: [0, -10, 0] }
        }
        transition={{ repeat: Infinity, duration: pose === 'jump' ? 0.8 : 2.4, ease: 'easeInOut' }}
      />
    );
  }

  const bodyVariants = {
    float: { y: [0, -10, 0], rotate: [-1.5, 1.5, -1.5] },
    wave: { y: [0, -6, 0], rotate: [-2, 2, -2] },
    dance: { y: [0, -12, 0], rotate: [-8, 8, -8], scale: [1, 1.04, 1] },
    clap: { y: [0, -6, 0], scale: [1, 1.05, 1] },
    jump: { y: [0, -24, 0], scale: [1, 1.08, 0.96, 1] },
    eat: { y: [0, -4, 0], rotate: [-2, 2, -2] },
    sideHug: { x: [0, 3, 0], y: [0, -4, 0] },
  };

  return (
    <motion.div
      className={`inline-flex items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
      animate={bodyVariants[pose] || bodyVariants.float}
      transition={{
        repeat: Infinity,
        duration: pose === 'jump' ? 0.75 : pose === 'dance' || pose === 'clap' ? 0.9 : 2.6,
        ease: 'easeInOut',
      }}
    >
      <svg viewBox="0 0 180 180" className="w-full h-full drop-shadow-md overflow-visible">
        {/* Balloons held by Panda */}
        {balloons && (
          <g>
            <line x1="28" y1="95" x2="18" y2="34" stroke="#c8b6ff" strokeWidth="2" />
            <line x1="28" y1="95" x2="38" y2="24" stroke="#ff8fab" strokeWidth="2" />
            <ellipse cx="16" cy="24" rx="13" ry="16" fill="#ff8fab" />
            <ellipse cx="38" cy="14" rx="13" ry="16" fill="#c8b6ff" />
            <circle cx="12" cy="19" r="3" fill="#ffffff" opacity="0.7" />
            <circle cx="34" cy="9" r="3" fill="#ffffff" opacity="0.7" />
          </g>
        )}

        {/* Ears */}
        <circle cx="52" cy="48" r="18" fill="#1f1b24" />
        <circle cx="128" cy="48" r="18" fill="#1f1b24" />
        <circle cx="52" cy="48" r="8" fill="#ffd6e7" opacity="0.45" />
        <circle cx="128" cy="48" r="8" fill="#ffd6e7" opacity="0.45" />

        {/* Party Hat */}
        {partyHat && (
          <g transform="translate(90, 26)">
            <polygon points="0,-28 -18,8 18,8" fill="#ff8fab" stroke="#ffd166" strokeWidth="2.5" />
            <line x1="-10" y1="-8" x2="10" y2="-8" stroke="#ffd166" strokeWidth="2.5" />
            <circle cx="0" cy="-30" r="5.5" fill="#ffd166" />
          </g>
        )}

        {/* Pink Bow (Cousin Panda) */}
        {pinkBow && (
          <g transform="translate(122, 34) rotate(15)">
            <ellipse cx="-10" cy="0" rx="10" ry="7" fill="#ff4d8d" />
            <ellipse cx="10" cy="0" rx="10" ry="7" fill="#ff4d8d" />
            <circle cx="0" cy="0" r="5" fill="#ffd166" />
          </g>
        )}

        {/* Blue Cap (My Panda) */}
        {blueCap && (
          <g transform="translate(90, 32)">
            <path d="M-24,4 C-24,-14 24,-14 24,4 Z" fill="#6ea8fe" stroke="#1f1b24" strokeWidth="2" />
            <path d="M-26,4 L30,4 C30,10 10,10 -26,7 Z" fill="#3d8bfd" />
          </g>
        )}

        {/* Body */}
        <ellipse cx="90" cy="130" rx="40" ry="34" fill="#ffffff" stroke="#1f1b24" strokeWidth="3.5" />
        <path d="M52,120 Q90,106 128,120" fill="none" stroke="#1f1b24" strokeWidth="14" strokeLinecap="round" />

        {/* Cute Belly Patch */}
        <ellipse cx="90" cy="136" rx="22" ry="18" fill="#fff5f8" />

        {/* Feet */}
        <ellipse cx="66" cy="160" rx="13" ry="9" fill="#1f1b24" />
        <ellipse cx="114" cy="160" rx="13" ry="9" fill="#1f1b24" />
        <circle cx="66" cy="160" r="4" fill="#ffd6e7" />
        <circle cx="114" cy="160" r="4" fill="#ffd6e7" />

        {/* Left Arm */}
        <motion.ellipse
          cx="46"
          cy="118"
          rx="11"
          ry="18"
          fill="#1f1b24"
          transform="rotate(28 46 118)"
          animate={pose === 'clap' ? { rotate: [28, 48, 28] } : undefined}
          transition={{ repeat: Infinity, duration: 0.45 }}
        />

        {/* Right Arm (Waves if pose === 'wave') */}
        <motion.ellipse
          cx="134"
          cy="114"
          rx="11"
          ry="18"
          fill="#1f1b24"
          style={{ originX: '130px', originY: '118px' }}
          animate={
            pose === 'wave'
              ? { rotate: [-15, -55, -15] }
              : pose === 'clap'
              ? { rotate: [-28, -48, -28] }
              : { rotate: -28 }
          }
          transition={{ repeat: Infinity, duration: pose === 'clap' ? 0.45 : 1.1 }}
        />

        {/* Head */}
        <ellipse cx="90" cy="74" rx="44" ry="38" fill="#ffffff" stroke="#1f1b24" strokeWidth="3.5" />

        {/* Eye Patches */}
        <ellipse cx="70" cy="72" rx="12" ry="14" fill="#1f1b24" transform="rotate(-14 70 72)" />
        <ellipse cx="110" cy="72" rx="12" ry="14" fill="#1f1b24" transform="rotate(14 110 72)" />

        {/* Eyes */}
        <circle cx="71" cy="70" r="4.5" fill="#ffffff" />
        <circle cx="109" cy="70" r="4.5" fill="#ffffff" />
        <circle cx="72" cy="69" r="1.8" fill="#1f1b24" />
        <circle cx="110" cy="69" r="1.8" fill="#1f1b24" />

        {/* Rosy Cheeks */}
        <ellipse cx="56" cy="84" rx="7" ry="4.5" fill="#ff8fab" opacity="0.65" />
        <ellipse cx="124" cy="84" rx="7" ry="4.5" fill="#ff8fab" opacity="0.65" />

        {/* Nose & Happy Smile (never kissing!) */}
        <ellipse cx="90" cy="80" rx="5.5" ry="4" fill="#1f1b24" />
        <path
          d={pose === 'eat' ? 'M83,88 Q90,98 97,88' : 'M82,87 Q90,94 98,87'}
          fill={pose === 'eat' ? '#ff8fab' : 'none'}
          stroke="#1f1b24"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Optional Letter Prop */}
        {holdingLetter && (
          <g transform="translate(65, 118)">
            <rect x="0" y="0" width="50" height="32" rx="6" fill="#fffaf7" stroke="#ff8fab" strokeWidth="2.5" />
            <polyline points="0,0 25,18 50,0" fill="none" stroke="#ff8fab" strokeWidth="2.5" />
            <circle cx="25" cy="18" r="4" fill="#ff4d8d" />
          </g>
        )}

        {/* Optional Mini Cake Slice Prop */}
        {holdingCake && (
          <g transform="translate(74, 115)">
            <polygon points="0,24 32,24 26,6 6,6" fill="#ffd6e7" stroke="#ff8fab" strokeWidth="2" />
            <rect x="5" y="4" width="22" height="6" rx="3" fill="#ffffff" />
            <circle cx="16" cy="2" r="3.5" fill="#ff4d8d" />
          </g>
        )}
      </svg>
    </motion.div>
  );
}
