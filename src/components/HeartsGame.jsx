import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';

const HEART_ICONS = ['❤️', '💖', '🎀'];

export default function HeartsGame({ onWin, hasWon }) {
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [gameState, setGameState] = useState('idle'); // idle | playing | lost | won
  const [basketX, setBasketX] = useState(50); // percentage 10..90
  const [hearts, setHearts] = useState([]);
  const [catchPops, setCatchPops] = useState([]);
  const [catchTick, setCatchTick] = useState(0);

  const stateRef = useRef({ score: 0, lives: 3, basketX: 50, gameState: 'idle', hearts: [] });
  const areaRef = useRef(null);
  const nextIdRef = useRef(1);

  useEffect(() => {
    stateRef.current.basketX = basketX;
  }, [basketX]);

  const startGame = () => {
    stateRef.current = { score: 0, lives: 3, basketX: 50, gameState: 'playing', hearts: [] };
    setScore(0);
    setLives(3);
    setBasketX(50);
    setHearts([]);
    setGameState('playing');
  };

  const moveBasket = (delta) => {
    setBasketX((prev) => Math.max(10, Math.min(90, prev + delta)));
  };

  // Desktop Arrow Keys
  useEffect(() => {
    const onKeyDown = (e) => {
      if (stateRef.current.gameState !== 'playing') return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        moveBasket(-8);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        moveBasket(8);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Main Game Loop (delta-time smooth)
  useEffect(() => {
    if (gameState !== 'playing') return;

    let animId;
    let lastTime = performance.now();
    let spawnTimer = 0;

    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;
      spawnTimer += dt;

      const cur = stateRef.current;
      if (cur.gameState !== 'playing') return;

      // Spawn a heart every ~0.85s
      if (spawnTimer >= 0.85) {
        spawnTimer = 0;
        cur.hearts.push({
          id: nextIdRef.current++,
          x: 10 + Math.random() * 80,
          y: -6,
          speed: 26 + Math.random() * 20, // % per second
          icon: HEART_ICONS[Math.floor(Math.random() * HEART_ICONS.length)],
        });
      }

      const surviving = [];
      for (const h of cur.hearts) {
        const nextY = h.y + h.speed * dt;
        const caught = nextY >= 80 && nextY <= 93 && Math.abs(h.x - cur.basketX) <= 13;

        if (caught) {
          cur.score += 1;
          setScore(cur.score);
          setCatchTick((t) => t + 1);
          const popId = `pop-${h.id}`;
          setCatchPops((prev) => [...prev.slice(-4), { id: popId, x: cur.basketX, icon: h.icon }]);
          setTimeout(() => {
            setCatchPops((prev) => prev.filter((p) => p.id !== popId));
          }, 700);
          confetti({ particleCount: 14, spread: 45, origin: { y: 0.72 } });
          if (cur.score >= 10) {
            cur.gameState = 'won';
            setGameState('won');
            setHearts([]);
            confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
            setTimeout(() => onWin(), 1300);
            return;
          }
        } else if (nextY > 98) {
          cur.lives -= 1;
          setLives(cur.lives);
          if (cur.lives <= 0) {
            cur.gameState = 'lost';
            setGameState('lost');
            setHearts([]);
            return;
          }
        } else {
          surviving.push({ ...h, y: nextY });
        }
      }

      cur.hearts = surviving;
      setHearts([...surviving]);
      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [gameState, onWin]);

  const handlePointerMove = (clientX) => {
    if (gameState !== 'playing' || !areaRef.current) return;
    const rect = areaRef.current.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setBasketX(Math.max(10, Math.min(90, pct)));
  };

  return (
    <section id="game" className="py-16 px-4 max-w-3xl mx-auto">
      <div className="bg-white rounded-3xl border-2 border-[#ffd6e7] shadow-xl p-6 sm:p-8 text-center">
        <span className="inline-block px-3 py-1 rounded-full bg-[#ffd6e7] text-[#1f1b24] text-xs font-extrabold uppercase tracking-wider mb-2">
          🎁 Gift #3 • Mini Game
        </span>
        <h2 className="font-display font-bold text-3xl text-[#1f1b24]">Falling Hearts Game ❤️</h2>
        <p className="text-sm text-[#5d4a66] mt-1">
          Collect <b>10 hearts</b> with the Gift Basket to unlock a special surprise for my best friend!
        </p>

        {/* Score & Lives HUD */}
        <div className="flex items-center justify-between max-w-md mx-auto mt-5 mb-3 px-4 py-2 rounded-2xl bg-[#fff5f8] border border-[#ffd6e7] font-bold text-sm">
          <span className="text-[#e63973]">Hearts: {score} / 10</span>
          <span>Lives: {'❤️'.repeat(Math.max(0, lives))}{'🖤'.repeat(Math.max(0, 3 - lives))}</span>
        </div>

        {/* Playable Area */}
        <div
          ref={areaRef}
          onMouseMove={(e) => handlePointerMove(e.clientX)}
          onTouchMove={(e) => e.touches[0] && handlePointerMove(e.touches[0].clientX)}
          className="relative w-full max-w-md h-80 mx-auto rounded-3xl bg-gradient-to-b from-[#f3e8ff]/40 to-[#ffd6e7]/40 border-2 border-dashed border-[#ff8fab] overflow-hidden touch-none select-none"
        >
          {hearts.map((h) => (
            <div
              key={h.id}
              style={{ left: `${h.x}%`, top: `${h.y}%` }}
              className="absolute -translate-x-1/2 text-2xl pointer-events-none"
            >
              {h.icon}
            </div>
          ))}

          {/* Floating +1 Collect Animations */}
          <AnimatePresence>
            {catchPops.map((pop) => (
              <motion.div
                key={pop.id}
                initial={{ opacity: 1, y: 0, scale: 0.7 }}
                animate={{ opacity: 0, y: -46, scale: 1.25 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.65, ease: 'easeOut' }}
                style={{ left: `${pop.x}%` }}
                className="absolute bottom-14 -translate-x-1/2 font-display font-bold text-sm text-[#e63973] pointer-events-none drop-shadow-sm"
              >
                +1 {pop.icon}
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Gift Basket with Bounce on Collect */}
          <motion.div
            key={catchTick}
            initial={catchTick > 0 ? { scale: 1.22 } : false}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 360, damping: 14 }}
            style={{ left: `${basketX}%` }}
            className="absolute bottom-3 -translate-x-1/2 flex flex-col items-center pointer-events-none transition-[left] duration-75"
          >
            <div className="px-3 py-1 rounded-2xl bg-white border-2 border-[#1f1b24] shadow-md text-2xl">
              🧺🎀
            </div>
          </motion.div>

          {/* Overlay States */}
          {gameState === 'idle' && (
            <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center p-4">
              <div className="text-4xl mb-2">🧺💖</div>
              <p className="font-bold text-[#1f1b24] mb-3">Ready to catch 10 hearts?</p>
              <button
                onClick={startGame}
                className="px-6 py-3 rounded-full bg-[#ff4d8d] text-white font-bold shadow-lg hover:scale-105 active:scale-95 transition-transform cursor-pointer"
              >
                Start Game ❤️
              </button>
            </div>
          )}

          {gameState === 'lost' && (
            <div className="absolute inset-0 bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center p-4">
              <div className="text-4xl mb-2">💔💫</div>
              <h3 className="font-display font-bold text-2xl text-[#1f1b24]">Game Over!</h3>
              <p className="text-sm text-[#5d4a66] mb-4">You missed 3 hearts — try again, you got this!</p>
              <button
                onClick={startGame}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#ff4d8d] text-white font-bold shadow-lg hover:scale-105 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> Retry Game
              </button>
            </div>
          )}

          {gameState === 'won' && (
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="absolute inset-0 bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center p-4"
            >
              <div className="text-4xl mb-2">🎉💖🎉</div>
              <h3 className="font-display font-bold text-2xl text-[#e63973]">You Won!</h3>
              <p className="text-sm text-[#5d4a66] mb-3">Special Gift Unlocked! Auto-redirecting...</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onWin()}
                  className="px-5 py-2.5 rounded-full bg-[#ffd166] text-[#1f1b24] font-bold text-sm shadow-md cursor-pointer"
                >
                  Open Special Gift ✨
                </button>
                <button
                  onClick={startGame}
                  className="px-4 py-2.5 rounded-full bg-[#f3e8ff] text-[#1f1b24] font-bold text-sm cursor-pointer"
                >
                  Play Again
                </button>
              </div>
            </motion.div>
          )}
        </div>

        {/* Mobile Left/Right Controls */}
        <div className="flex items-center justify-center gap-4 mt-4">
          <button
            onClick={() => moveBasket(-10)}
            aria-label="Move Left"
            className="w-14 h-12 rounded-2xl bg-[#f3e8ff] border border-[#c8b6ff] flex items-center justify-center text-[#1f1b24] font-bold active:scale-90 transition-transform cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <span className="text-xs text-[#7a5a6d] font-semibold">Drag, Tap Arrows, or Use Keyboard ← →</span>
          <button
            onClick={() => moveBasket(10)}
            aria-label="Move Right"
            className="w-14 h-12 rounded-2xl bg-[#f3e8ff] border border-[#c8b6ff] flex items-center justify-center text-[#1f1b24] font-bold active:scale-90 transition-transform cursor-pointer"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        {hasWon && gameState !== 'won' && (
          <p className="mt-3 text-xs font-bold text-[#7c3aed]">✨ Special Photo is already unlocked below!</p>
        )}
      </div>
    </section>
  );
}
