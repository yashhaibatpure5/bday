import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Music, Pause } from 'lucide-react';
import { BIRTHDAY_CONFIG } from './config';
import {
  ConfigContext,
  loadRuntimeConfig,
  resetRuntimeConfig,
  saveRuntimeConfig,
} from './utils/configStore';
import AdminPanel from './components/AdminPanel';
import GiftIntro from './components/GiftIntro';
import HeroSection from './components/HeroSection';
import GallerySection from './components/GallerySection';
import HeartsGame from './components/HeartsGame';
import SpecialUnlock from './components/SpecialUnlock';
import LastCelebration from './components/LastCelebration';
import VirtualHug from './components/VirtualHug';
import MessageSection from './components/MessageSection';
import WhyFavourite from './components/WhyFavourite';

const STEP_ORDER = ['hero', 'gallery', 'game', 'special', 'cake', 'hug', 'finale'];

export default function App() {
  const [runtimeConfig, setRuntimeConfig] = useState(BIRTHDAY_CONFIG);
  const [isAdminOpen, setIsAdminOpen] = useState(() => window.location.hash === '#admin');
  const [giftOpened, setGiftOpened] = useState(false);
  const [currentStep, setCurrentStep] = useState('hero');
  const [gameWon, setGameWon] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    loadRuntimeConfig().then((cfg) => setRuntimeConfig(cfg));
  }, []);

  useEffect(() => {
    const onHashChange = () => setIsAdminOpen(window.location.hash === '#admin');
    const onKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        window.location.hash = isAdminOpen ? '' : '#admin';
      }
    };
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isAdminOpen]);

  const handleSaveAdmin = async (updated) => {
    await saveRuntimeConfig(updated);
    setRuntimeConfig(updated);
  };

  const handleResetAdmin = async () => {
    const def = await resetRuntimeConfig();
    setRuntimeConfig(def);
  };

  const closeAdmin = () => {
    window.location.hash = '';
    setIsAdminOpen(false);
  };

  const goToStep = useCallback((stepId) => {
    if (!STEP_ORDER.includes(stepId)) return;
    setCurrentStep(stepId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleUnwrapGift = () => {
    setGiftOpened(true);
    setCurrentStep('hero');
    const audio = audioRef.current;
    if (audio && !isPlaying) {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    }
  };

  const toggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!isPlaying) {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  if (isAdminOpen) {
    return (
      <ConfigContext.Provider value={runtimeConfig}>
        <AdminPanel
          currentConfig={runtimeConfig}
          onSave={handleSaveAdmin}
          onReset={handleResetAdmin}
          onClose={closeAdmin}
        />
      </ConfigContext.Provider>
    );
  }

  return (
    <ConfigContext.Provider value={runtimeConfig}>
      <div className="min-h-screen bg-[#fffaf7] text-[#1f1b24] flex flex-col">
        <audio ref={audioRef} loop preload="auto" src={runtimeConfig.musicUrl} />

        {!giftOpened && <GiftIntro onUnwrap={handleUnwrapGift} />}

        {/* Subtle Floating Music Toggle (Navbar Hidden) */}
        {giftOpened && (
          <button
            type="button"
            onClick={toggleMusic}
            aria-label="Toggle music"
            className={`fixed bottom-4 right-4 z-40 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border shadow-lg transition-all cursor-pointer ${
              isPlaying
                ? 'bg-[#ff4d8d] text-white border-[#ff4d8d]'
                : 'bg-white/90 text-[#1f1b24] border-[#ffd6e7] hover:bg-[#ffd6e7]'
            }`}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Music className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Pause' : 'Music'}</span>
          </button>
        )}

        <main className="flex-1">
          <AnimatePresence mode="wait">
            {currentStep === 'hero' && (
              <motion.div
                key="hero"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -18 }}
                transition={{ duration: 0.35 }}
              >
                <HeroSection onNavigate={goToStep} />
              </motion.div>
            )}

            {currentStep === 'gallery' && (
              <motion.div
                key="gallery"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -18 }}
                transition={{ duration: 0.35 }}
              >
                <GallerySection onComplete={() => goToStep('game')} />
              </motion.div>
            )}

            {currentStep === 'game' && (
              <motion.div
                key="game"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -18 }}
                transition={{ duration: 0.35 }}
              >
                <HeartsGame
                  hasWon={gameWon}
                  onWin={() => {
                    setGameWon(true);
                    goToStep('special');
                  }}
                />
              </motion.div>
            )}

            {currentStep === 'special' && (
              <motion.div
                key="special"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -18 }}
                transition={{ duration: 0.35 }}
              >
                <SpecialUnlock onContinue={() => goToStep('cake')} />
              </motion.div>
            )}

            {currentStep === 'cake' && (
              <motion.div
                key="cake"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -18 }}
                transition={{ duration: 0.35 }}
              >
                <LastCelebration
                  isPlaying={isPlaying}
                  onToggleMusic={toggleMusic}
                  onComplete={() => goToStep('hug')}
                />
              </motion.div>
            )}

            {currentStep === 'hug' && (
              <motion.div
                key="hug"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -18 }}
                transition={{ duration: 0.35 }}
              >
                <VirtualHug onComplete={() => goToStep('finale')} />
              </motion.div>
            )}

            {currentStep === 'finale' && (
              <motion.div
                key="finale"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -18 }}
                transition={{ duration: 0.35 }}
              >
                <MessageSection />
                <WhyFavourite />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </ConfigContext.Provider>
  );
}
