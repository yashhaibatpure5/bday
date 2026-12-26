import React from 'react';
import { Music, Pause } from 'lucide-react';
import { BIRTHDAY_CONFIG } from '../config';

const STEPS = [
  { id: 'hero', label: 'Welcome' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'game', label: 'Game' },
  { id: 'special', label: 'Surprise' },
  { id: 'cake', label: 'Cake' },
  { id: 'hug', label: 'Hug' },
  { id: 'finale', label: 'Finale' },
];

export default function Navbar({ isPlaying, onToggleMusic, currentStep, maxUnlockedIndex, onSelectStep }) {
  const currentIndex = Math.max(0, STEPS.findIndex((s) => s.id === currentStep));

  return (
    <nav className="sticky top-0 z-40 w-full bg-[#fffaf7]/90 backdrop-blur-md border-b border-[#ffd6e7]">
      <div className="max-w-6xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onSelectStep('hero')}
          className="flex items-center gap-2 font-display font-bold text-base sm:text-lg text-[#1f1b24] cursor-pointer"
        >
          <span className="text-2xl">🎁</span>
          <span>{BIRTHDAY_CONFIG.cousinName}</span>
        </button>

        {/* Step Pills (unlocked steps clickable) */}
        <div className="hidden md:flex items-center gap-1.5">
          {STEPS.map((step, idx) => {
            const unlocked = idx <= maxUnlockedIndex;
            const active = step.id === currentStep;
            return (
              <button
                key={step.id}
                type="button"
                disabled={!unlocked}
                onClick={() => unlocked && onSelectStep(step.id)}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                  active
                    ? 'bg-[#ff4d8d] text-white shadow-sm'
                    : unlocked
                    ? 'bg-[#fff5f8] text-[#1f1b24] hover:bg-[#ffd6e7] cursor-pointer'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                {unlocked ? '🎁 ' : '🔒 '}
                {step.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <span className="md:hidden text-xs font-extrabold text-[#e63973] bg-[#ffd6e7]/60 px-2.5 py-1 rounded-full">
            Gift {currentIndex + 1}/{STEPS.length}
          </span>
          <button
            type="button"
            onClick={onToggleMusic}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
              isPlaying
                ? 'bg-[#ff4d8d] text-white border-[#ff4d8d] shadow-md shadow-[#ff8fab]/40'
                : 'bg-[#ffd6e7]/60 text-[#1f1b24] border-[#ff8fab] hover:bg-[#ffd6e7]'
            }`}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Music className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Pause' : 'Music'}</span>
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1 bg-[#ffd6e7]/50">
        <div
          className="h-full bg-gradient-to-r from-[#ff8fab] via-[#ff4d8d] to-[#c8b6ff] transition-all duration-500"
          style={{ width: `${((currentIndex + 1) / STEPS.length) * 100}%` }}
        />
      </div>
    </nav>
  );
}
