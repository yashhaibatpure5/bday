import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useBirthdayConfig } from '../utils/configStore';

function ScratchPhotoCard({ item, idx, isRevealed, onReveal, onOpenLightbox }) {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const strokeCountRef = useRef(0);

  useEffect(() => {
    if (isRevealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const w = canvas.width;
    const h = canvas.height;

    // Paint sparkly Pink + Lavender + Gold scratch foil
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#ff8fab');
    grad.addColorStop(0.5, '#c8b6ff');
    grad.addColorStop(1, '#ffd166');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle decorative sparkles
    ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
    for (let i = 0; i < 18; i++) {
      const sx = ((i * 53) % (w - 20)) + 10;
      const sy = ((i * 37) % (h - 20)) + 10;
      ctx.beginPath();
      ctx.arc(sx, sy, (i % 3) + 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Label text
    ctx.fillStyle = '#1f1b24';
    ctx.font = 'bold 20px "Fredoka", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`🎁 Memory #${idx + 1}`, w / 2, h / 2 - 10);
    ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Scratch here to reveal ✨', w / 2, h / 2 + 18);
  }, [idx, isRevealed]);

  const scratchAt = (clientX, clientY) => {
    if (isRevealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.fill();

    strokeCountRef.current += 1;
    if (strokeCountRef.current % 6 === 0) {
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let cleared = 0;
      const totalPixels = data.length / 16; // sample every 4th pixel for speed
      for (let i = 3; i < data.length; i += 16) {
        if (data[i] < 40) cleared += 1;
      }
      if (cleared / totalPixels >= 0.42) {
        onReveal(idx);
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.4, delay: (idx % 3) * 0.06 }}
      onClick={() => isRevealed && onOpenLightbox(idx)}
      className={`group rounded-3xl overflow-hidden border-2 transition-all bg-white ${
        isRevealed
          ? 'border-[#ff8fab] shadow-lg hover:shadow-xl cursor-pointer'
          : 'border-[#ffd166] shadow-md'
      }`}
    >
      <div className="relative h-64 overflow-hidden bg-[#fff5f8] select-none">
        <img
          src={item.url}
          alt={item.caption}
          className={`w-full h-full object-cover transition-transform duration-500 ${
            isRevealed ? 'group-hover:scale-105' : ''
          }`}
        />

        {!isRevealed && (
          <canvas
            ref={canvasRef}
            width={320}
            height={256}
            onPointerDown={(e) => {
              drawingRef.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (drawingRef.current) scratchAt(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              drawingRef.current = false;
            }}
            onPointerCancel={() => {
              drawingRef.current = false;
            }}
            className="absolute inset-0 w-full h-full touch-none cursor-crosshair"
          />
        )}

        {isRevealed && (
          <span className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-full w-9 h-9 flex items-center justify-center text-lg shadow-sm border border-[#ffd6e7]">
            ✨
          </span>
        )}
      </div>

      <div className="p-4 text-center bg-gradient-to-b from-white to-[#fffaf7] min-h-[74px] flex flex-col justify-center">
        {isRevealed ? (
          <>
            <p className="font-bold text-[#1f1b24] text-base">{item.caption}</p>
            <span className="text-xs text-[#7a5a6d]">Tap to view big ✨</span>
          </>
        ) : (
          <>
            <p className="font-bold text-[#5d4a66] text-sm">Memory #{idx + 1} Hidden</p>
            <span className="text-xs text-[#e63973] font-semibold">Scratch the card above to see!</span>
          </>
        )}
      </div>
    </motion.div>
  );
}

export default function GallerySection({ onComplete }) {
  const BIRTHDAY_CONFIG = useBirthdayConfig();
  const [revealed, setRevealed] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const completedRef = useRef(false);
  const photos = BIRTHDAY_CONFIG.galleryPhotos;

  useEffect(() => {
    if (revealed.length === photos.length && !completedRef.current) {
      completedRef.current = true;
      confetti({ particleCount: 95, spread: 80, origin: { y: 0.6 } });
      const timer = setTimeout(() => {
        onComplete?.();
      }, 1800);
      return () => clearTimeout(timer);
    }
  }, [revealed.length, photos.length, onComplete]);

  const handleReveal = (idx) => {
    setRevealed((prev) => {
      if (prev.includes(idx)) return prev;
      confetti({ particleCount: 28, spread: 55, origin: { y: 0.65 } });
      return [...prev, idx];
    });
  };

  const revealAll = () => {
    setRevealed(photos.map((_, i) => i));
  };

  const closePhoto = () => setSelectedIndex(null);
  const showPrev = (e) => {
    e.stopPropagation();
    setSelectedIndex((prev) => (prev - 1 + photos.length) % photos.length);
  };
  const showNext = (e) => {
    e.stopPropagation();
    setSelectedIndex((prev) => (prev + 1) % photos.length);
  };

  const allOpened = revealed.length === photos.length;

  return (
    <section id="gallery" className="py-12 px-4 max-w-6xl mx-auto">
      <div className="text-center mb-8">
        <span className="inline-block px-3 py-1 rounded-full bg-[#f3e8ff] text-[#7c3aed] text-xs font-extrabold uppercase tracking-wider mb-2">
          🎁 Scratch &amp; Reveal Memories 📸
        </span>
        <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#1f1b24]">
          {BIRTHDAY_CONFIG.galleryTitle}
        </h2>
        <p className="text-sm sm:text-base text-[#5d4a66] mt-2">
          {BIRTHDAY_CONFIG.gallerySubtitle}
        </p>

        {allOpened && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 inline-block px-5 py-2 rounded-full bg-[#e3f9ec] border border-[#38b000] text-[#2b9348] text-sm font-bold"
          >
            🎉 All 6 Memories Revealed! Moving to Falling Hearts Game...
          </motion.div>
        )}
      </div>

      {/* 6 Scratch Cards: 3 desktop, 2 tablet, 1 mobile */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {photos.map((item, idx) => (
          <ScratchPhotoCard
            key={idx}
            item={item}
            idx={idx}
            isRevealed={revealed.includes(idx)}
            onReveal={handleReveal}
            onOpenLightbox={setSelectedIndex}
          />
        ))}
      </div>

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {selectedIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closePhoto}
            className="fixed inset-0 z-50 bg-[#1f1b24]/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.88, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-xl w-full bg-white rounded-3xl overflow-hidden border-4 border-[#ffd6e7] shadow-2xl"
            >
              <button
                onClick={closePhoto}
                aria-label="Close lightbox"
                className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-white/90 text-[#1f1b24] flex items-center justify-center shadow-md hover:bg-[#ffd6e7] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="relative bg-[#fff5f8]">
                <img
                  src={photos[selectedIndex].url}
                  alt={photos[selectedIndex].caption}
                  className="w-full max-h-[68vh] object-cover"
                />
                <button
                  onClick={showPrev}
                  aria-label="Previous photo"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 text-[#1f1b24] flex items-center justify-center shadow-md hover:bg-[#ffd6e7] cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={showNext}
                  aria-label="Next photo"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 text-[#1f1b24] flex items-center justify-center shadow-md hover:bg-[#ffd6e7] cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 text-center">
                <p className="font-display font-bold text-xl text-[#1f1b24]">
                  {photos[selectedIndex].caption}
                </p>
                <p className="text-xs text-[#7a5a6d] mt-1">
                  Photo {selectedIndex + 1} of {photos.length} ✨
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
