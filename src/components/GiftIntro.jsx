import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { useBirthdayConfig } from '../utils/configStore';

const PIN_LENGTH = 8;

export default function GiftIntro({ onUnwrap }) {
  const BIRTHDAY_CONFIG = useBirthdayConfig();
  const [pin, setPin] = useState('');
  const [status, setStatus] = useState('idle'); // idle | error | unlocked
  const [statusText, setStatusText] = useState(
    BIRTHDAY_CONFIG.giftPasswordHint || 'Enter the 8-digit special passcode ✨'
  );

  const verifyPin = (candidate) => {
    if (candidate === BIRTHDAY_CONFIG.giftPassword) {
      setStatus('unlocked');
      setStatusText('Gift Unlocked! Opening your surprise... 🎁✨');
      confetti({ particleCount: 110, spread: 85, origin: { y: 0.55 } });
      setTimeout(() => {
        onUnwrap();
      }, 1050);
    } else {
      setStatus('error');
      setStatusText('Oops! Wrong 8-digit passcode, try again ✨');
      setTimeout(() => {
        setPin('');
        setStatus('idle');
        setStatusText(BIRTHDAY_CONFIG.giftPasswordHint || 'Enter the 8-digit special passcode ✨');
      }, 550);
    }
  };

  const pressDigit = (digit) => {
    if (status !== 'idle' || pin.length >= PIN_LENGTH) return;
    if (!/^[0-9]$/.test(digit)) return;
    const next = pin + digit;
    setPin(next);
    if (next.length === PIN_LENGTH) {
      verifyPin(next);
    }
  };

  const backspace = () => {
    if (status !== 'idle' || pin.length === 0) return;
    setPin((p) => p.slice(0, -1));
  };

  const clearPin = () => {
    if (status !== 'idle') return;
    setPin('');
    setStatusText(BIRTHDAY_CONFIG.giftPasswordHint || 'Enter the 8-digit special passcode ✨');
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (/^[0-9]$/.test(e.key)) pressDigit(e.key);
      else if (e.key === 'Backspace') backspace();
      else if (e.key === 'Escape') clearPin();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const isUnlocked = status === 'unlocked';
  const isError = status === 'error';

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 1 }}
        animate={isUnlocked ? { opacity: 0, scale: 1.04 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, delay: isUnlocked ? 0.6 : 0 }}
        className="fixed inset-0 z-50 bg-gradient-to-b from-[#ffd6e7] via-[#f3e8ff] to-[#fffaf7] flex flex-col items-center justify-center p-4 text-center overflow-y-auto"
      >
        <div className="max-w-sm w-full bg-white/85 backdrop-blur-md rounded-[2rem] border-2 border-white shadow-2xl p-6 flex flex-col items-center">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#ffd6e7]/70 border border-[#ffd166] text-xs font-extrabold uppercase tracking-wider text-[#1f1b24] mb-3">
            {isUnlocked ? '🔓 Gift Unlocked!' : '🔒 Locked Birthday Gift'}
          </span>

          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#1f1b24] leading-snug">
            For My Special Person{' '}
            <span className="text-[#e63973]">{BIRTHDAY_CONFIG.cousinName}</span> 🎁
          </h1>

          {/* Animated Gift Box + Golden Padlock */}
          <motion.div
            animate={isError ? { x: [0, -10, 10, -8, 8, 0] } : { x: 0 }}
            transition={{ duration: 0.42 }}
            className="relative flex flex-col items-center mt-4 mb-4 select-none"
          >
            {/* Gift Lid */}
            <motion.div
              animate={isUnlocked ? { y: -70, rotate: -14, opacity: 0 } : { y: [0, -2, 0] }}
              transition={isUnlocked ? { duration: 0.5 } : { repeat: Infinity, duration: 1.8 }}
              className="relative w-40 h-8 rounded-xl bg-gradient-to-r from-[#ff8fab] via-[#ff4d8d] to-[#ff8fab] border-2 border-[#ffd166] shadow-md z-20 flex items-center justify-center"
            >
              <div className="absolute -top-3 flex items-center gap-0.5">
                <div className="w-4 h-3.5 rounded-full bg-[#ffd166] -rotate-12" />
                <div className="w-3 h-3 rounded-full bg-[#ffd166] z-10" />
                <div className="w-4 h-3.5 rounded-full bg-[#ffd166] rotate-12" />
              </div>
            </motion.div>

            {/* Gift Base + Golden Padlock */}
            <div className="relative w-36 h-20 rounded-b-2xl bg-gradient-to-b from-[#ff8fab] to-[#fb6f92] border-x-2 border-b-2 border-[#ffd166] shadow-lg flex items-center justify-center overflow-hidden">
              <div className="w-5 h-full bg-[#ffd166]/90" />
              <motion.div
                animate={isUnlocked ? { scale: [1, 1.3, 1], rotate: [0, -12, 0] } : {}}
                className="absolute w-10 h-10 rounded-full bg-white border-2 border-[#ffd166] shadow flex items-center justify-center text-lg"
              >
                {isUnlocked ? '🔓' : '🔒'}
              </motion.div>
            </div>
          </motion.div>

          {/* 8-Digit Numeric PIN Dots */}
          <motion.div
            animate={isError ? { x: [0, -8, 8, -6, 6, 0] } : { x: 0 }}
            transition={{ duration: 0.4 }}
            className={`flex gap-2 px-3.5 py-2.5 rounded-2xl border-2 transition-colors ${
              isError
                ? 'border-[#e63973] bg-[#fff0f3]'
                : isUnlocked
                ? 'border-[#38b000] bg-[#effcf4]'
                : 'border-transparent bg-[#fff5f8]'
            }`}
          >
            {Array.from({ length: PIN_LENGTH }, (_, idx) => {
              const filled = idx < pin.length;
              return (
                <div
                  key={idx}
                  className={`w-3 h-3 rounded-full border-2 transition-all ${
                    filled
                      ? isError
                        ? 'bg-[#e63973] border-[#e63973] scale-110'
                        : isUnlocked
                        ? 'bg-[#38b000] border-[#38b000] scale-110'
                        : 'bg-[#ff4d8d] border-[#ff4d8d] scale-110'
                      : 'border-[#ff8fab] bg-transparent'
                  }`}
                />
              );
            })}
          </motion.div>

          <p
            className={`mt-2 mb-3 text-xs font-bold min-h-[18px] ${
              isError ? 'text-[#e63973]' : isUnlocked ? 'text-[#2b9348]' : 'text-[#5d4a66]'
            }`}
          >
            {statusText}
          </p>

          {/* Numeric-Only Keypad (0-9) */}
          <div className="grid grid-cols-3 gap-2.5 w-full max-w-[240px]">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => pressDigit(digit)}
                className="h-11 rounded-2xl bg-[#fffaf7] border border-[#ffd6e7] font-display font-bold text-lg text-[#1f1b24] shadow-sm hover:bg-[#ffd6e7]/60 active:scale-90 transition-all cursor-pointer"
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              onClick={clearPin}
              className="h-11 rounded-2xl bg-[#f3e8ff]/60 border border-[#c8b6ff] font-bold text-xs text-[#5d4a66] active:scale-90 transition-all cursor-pointer"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => pressDigit('0')}
              className="h-11 rounded-2xl bg-[#fffaf7] border border-[#ffd6e7] font-display font-bold text-lg text-[#1f1b24] shadow-sm hover:bg-[#ffd6e7]/60 active:scale-90 transition-all cursor-pointer"
            >
              0
            </button>
            <button
              type="button"
              onClick={backspace}
              className="h-11 rounded-2xl bg-[#f3e8ff]/60 border border-[#c8b6ff] font-bold text-base text-[#5d4a66] active:scale-90 transition-all cursor-pointer"
            >
              ⌫
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
