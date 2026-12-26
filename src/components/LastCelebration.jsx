import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Music, Pause } from 'lucide-react';

const PETALS = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  left: `${(i * 7.2) % 100}%`,
  delay: `${(i % 5) * 0.9}s`,
  duration: `${5 + (i % 4)}s`,
}));

// Custom SVG knife cursor data URI for desktop hover
const KNIFE_CURSOR =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='36' height='36' viewBox='0 0 36 36'><text y='28' font-size='28'>🔪</text></svg>\") 4 28, pointer";

export default function LastCelebration({ isPlaying, onToggleMusic, onComplete }) {
  // Stages: 'light' -> 'blow' -> 'cut' -> 'done'
  const [stage, setStage] = useState('light');
  const [candlesLit, setCandlesLit] = useState(false);
  const [candlesBlown, setCandlesBlown] = useState(false);
  const [isDraggingLighter, setIsDraggingLighter] = useState(false);
  const [lighterPos, setLighterPos] = useState({ x: 0, y: 0 });
  const [knifePos, setKnifePos] = useState({ x: 0, y: 0, visible: false });
  const [popperBlast, setPopperBlast] = useState(false);

  const cakeBoxRef = useRef(null);
  const candleZoneRef = useRef(null);
  const cakeBodyRef = useRef(null);

  useEffect(() => {
    if (stage !== 'done') return;
    const timer = setTimeout(() => {
      onComplete?.();
    }, 2400);
    return () => clearTimeout(timer);
  }, [stage, onComplete]);

  const checkHit = (clientX, clientY, ref) => {
    if (!ref.current) return false;
    const r = ref.current.getBoundingClientRect();
    return clientX >= r.left - 24 && clientX <= r.right + 24 && clientY >= r.top - 24 && clientY <= r.bottom + 24;
  };

  const lightAllCandles = () => {
    if (stage !== 'light') return;
    setCandlesLit(true);
    setIsDraggingLighter(false);
    setStage('blow');
    confetti({ particleCount: 35, spread: 55, origin: { y: 0.55 } });
  };

  const handlePointerMove = (clientX, clientY) => {
    if (stage === 'light' && isDraggingLighter && cakeBoxRef.current) {
      const box = cakeBoxRef.current.getBoundingClientRect();
      setLighterPos({ x: clientX - box.left, y: clientY - box.top });
      if (checkHit(clientX, clientY, candleZoneRef)) {
        lightAllCandles();
      }
    }
    if (stage === 'cut' && cakeBodyRef.current) {
      const r = cakeBodyRef.current.getBoundingClientRect();
      const inside = clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom;
      setKnifePos({ x: clientX - r.left, y: clientY - r.top, visible: inside });
    }
  };

  const handleBlowCandles = () => {
    if (stage !== 'blow') return;
    setCandlesLit(false);
    setCandlesBlown(true);
    setPopperBlast(true);
    // Party Popper Blast from both sides
    confetti({ particleCount: 70, angle: 60, spread: 65, origin: { x: 0.1, y: 0.6 } });
    confetti({ particleCount: 70, angle: 120, spread: 65, origin: { x: 0.9, y: 0.6 } });
    setTimeout(() => setPopperBlast(false), 1600);
    setStage('cut');
  };

  const handleCutCake = () => {
    if (stage !== 'cut') return;
    setStage('done');
    setKnifePos((p) => ({ ...p, visible: false }));
    confetti({ particleCount: 110, spread: 90, origin: { y: 0.6 } });
  };

  return (
    <section id="celebration" className="py-12 px-4 max-w-4xl mx-auto">
      <div
        ref={cakeBoxRef}
        onMouseMove={(e) => handlePointerMove(e.clientX, e.clientY)}
        onMouseUp={() => setIsDraggingLighter(false)}
        onTouchMove={(e) => e.touches[0] && handlePointerMove(e.touches[0].clientX, e.touches[0].clientY)}
        onTouchEnd={() => setIsDraggingLighter(false)}
        className="relative overflow-hidden rounded-[2rem] bg-gradient-to-b from-[#1f1b24] via-[#2d1b2e] to-[#1f1b24] text-white p-6 sm:p-10 text-center shadow-2xl border-2 border-[#ff8fab]/40 select-none"
      >
        {/* Falling Rose Petals */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {PETALS.map((p) => (
            <span
              key={p.id}
              style={{ left: p.left, animationDelay: p.delay, animationDuration: p.duration }}
              className="animate-petal absolute -top-6 text-lg opacity-70"
            >
              🌸
            </span>
          ))}
        </div>

        {/* Party Popper Blast Visual */}
        <AnimatePresence>
          {popperBlast && (
            <>
              <motion.div
                initial={{ scale: 0.4, opacity: 0, x: -30 }}
                animate={{ scale: 1.4, opacity: 1, x: 10 }}
                exit={{ opacity: 0 }}
                className="pointer-events-none absolute left-6 top-1/2 text-5xl z-30"
              >
                🎉
              </motion.div>
              <motion.div
                initial={{ scale: 0.4, opacity: 0, x: 30 }}
                animate={{ scale: 1.4, opacity: 1, x: -10 }}
                exit={{ opacity: 0 }}
                className="pointer-events-none absolute right-6 top-1/2 text-5xl z-30"
              >
                🎊
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Floating Lighter following drag */}
        {stage === 'light' && isDraggingLighter && (
          <div
            style={{ left: lighterPos.x, top: lighterPos.y }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-4xl z-40 drop-shadow-[0_0_12px_#ffd166]"
          >
            🔥
          </div>
        )}

        <div className="relative z-10">
          <div className="flex items-center justify-center gap-3 mb-2">
            <span className="px-3 py-1 rounded-full bg-[#ff4d8d]/25 border border-[#ff8fab]/50 text-[#ffd6e7] text-xs font-extrabold uppercase tracking-wider">
              🎁 Gift #5 • Birthday Cake
            </span>
            <button
              type="button"
              onClick={onToggleMusic}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ffd166] text-[#1f1b24] text-xs font-extrabold cursor-pointer"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Music className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'Pause' : 'Music'}</span>
            </button>
          </div>

          <h2 className="font-display font-bold text-3xl sm:text-4xl text-white">
            Birthday Cake 🎂
          </h2>
          <p className="text-sm text-[#ffd6e7] mt-1">
            {stage === 'light' && 'Step 1: Drag the Lighter onto the candles to make them glow!'}
            {stage === 'blow' && 'Step 2: Tap the small Blow Candles button for a party popper blast!'}
            {stage === 'cut' && 'Step 3: Move your Knife cursor onto the cake & tap/click to cut!'}
            {stage === 'done' && 'Cake Cut! Happy Birthday My Special Person! 🎉🍰'}
          </p>

          {/* 3-Layer Pink Cake */}
          <div
            ref={cakeBodyRef}
            onClick={handleCutCake}
            style={{ cursor: stage === 'cut' ? KNIFE_CURSOR : 'default' }}
            className="relative flex flex-col items-center mt-8 mb-6 mx-auto w-72 py-4"
          >
            {/* Floating Knife Follower on hover when in cut stage */}
            {stage === 'cut' && knifePos.visible && (
              <div
                style={{ left: knifePos.x, top: knifePos.y }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-4xl z-30 drop-shadow-lg"
              >
                🔪
              </div>
            )}

            {/* Candle Hit Zone */}
            <div ref={candleZoneRef} className="flex items-end gap-5 z-10 mb-[-4px] px-8 pt-6">
              {[0, 1, 2].map((c) => (
                <div key={c} className="relative w-2.5 h-10 rounded-t bg-gradient-to-b from-[#ffd166] to-[#ff8fab]">
                  {candlesLit && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: [1, 1.22, 0.96, 1], rotate: [-4, 4, -4] }}
                      transition={{ repeat: Infinity, duration: 0.45 }}
                      className="absolute -top-5 left-1/2 -translate-x-1/2 w-3.5 h-5 rounded-full bg-gradient-to-t from-[#ff4d8d] via-[#ffd166] to-white shadow-[0_0_18px_#ffd166]"
                    />
                  )}
                  {candlesBlown && !candlesLit && (
                    <motion.span
                      initial={{ opacity: 0.9, y: 0 }}
                      animate={{ opacity: 0, y: -22 }}
                      transition={{ duration: 1.2 }}
                      className="absolute -top-5 left-1/2 -translate-x-1/2 text-xs"
                    >
                      💨
                    </motion.span>
                  )}
                </div>
              ))}
            </div>

            {/* 3-Layer Pink Cake */}
            <motion.div
              animate={stage === 'done' ? { x: -10, rotate: -1.5 } : { x: 0, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 160 }}
              className="relative flex flex-col items-center"
            >
              <div className="w-32 h-11 rounded-t-2xl bg-[#ffb3c6] border-b-4 border-[#ff8fab] relative flex justify-around items-start pt-1">
                <span className="text-xs">🍓</span>
                <span className="text-xs">🍓</span>
              </div>
              <div className="w-44 h-12 rounded-t-xl bg-[#ff8fab] border-b-4 border-[#fb6f92] relative flex justify-around items-center">
                <span className="text-xs">🍓</span>
                <span className="text-xs">✨</span>
                <span className="text-xs">🍓</span>
              </div>
              <div className="w-56 h-14 rounded-t-xl rounded-b-lg bg-[#fb6f92] shadow-lg relative flex justify-around items-center">
                <span className="text-xs">🍓</span>
                <span className="text-xs">🎀</span>
                <span className="text-xs">🍓</span>
              </div>
              <div className="w-64 h-3.5 rounded-full bg-[#ffd6e7] -mt-1" />
            </motion.div>

            {/* Sliding Cake Slice */}
            <AnimatePresence>
              {stage === 'done' && (
                <motion.div
                  initial={{ x: 0, y: 0, opacity: 0, scale: 0.7 }}
                  animate={{ x: 86, y: -14, opacity: 1, scale: 1.25, rotate: 10 }}
                  className="absolute right-4 bottom-6 text-4xl drop-shadow-lg"
                >
                  🍰
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Stage Controls */}
          <div className="min-h-[64px] flex flex-col items-center justify-center">
            {stage === 'light' && (
              <div className="flex flex-col items-center gap-2">
                <motion.div
                  onMouseDown={() => setIsDraggingLighter(true)}
                  onTouchStart={() => setIsDraggingLighter(true)}
                  whileHover={{ scale: 1.1 }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#ffd166] text-[#1f1b24] font-bold text-sm shadow-lg cursor-grab active:cursor-grabbing"
                >
                  <span className="text-xl">🔥</span>
                  <span>Drag Lighter to Candles</span>
                </motion.div>
                <button
                  type="button"
                  onClick={lightAllCandles}
                  className="text-xs text-[#ffd6e7]/80 underline hover:text-white cursor-pointer"
                >
                  (Or tap here to light on mobile)
                </button>
              </div>
            )}

            {stage === 'blow' && (
              <motion.button
                type="button"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                onClick={handleBlowCandles}
                className="px-4 py-1.5 rounded-full bg-[#ff4d8d] text-white font-bold text-xs shadow-md hover:scale-105 active:scale-95 transition-transform cursor-pointer"
              >
                Blow Candles 💨
              </motion.button>
            )}

            {stage === 'cut' && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/15 border border-white/30 text-xs font-bold text-[#ffd166]"
              >
                <span>🔪</span>
                <span>Knife Ready! Click / tap on the cake to cut</span>
              </motion.div>
            )}

            {stage === 'done' && (
              <div className="space-y-2">
                <p className="text-sm font-bold text-[#ffd166]">
                  Cake Cut! Moving to your Big Hug... 🤗
                </p>
                <button
                  type="button"
                  onClick={() => onComplete?.()}
                  className="px-5 py-2 rounded-full bg-white/15 border border-white/30 text-white text-xs font-bold hover:bg-white/25 cursor-pointer"
                >
                  Go To Hug Now →
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
