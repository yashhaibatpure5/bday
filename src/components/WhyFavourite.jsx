import React from 'react';
import { motion } from 'framer-motion';
import { useBirthdayConfig } from '../utils/configStore';

export default function WhyFavourite() {
  const BIRTHDAY_CONFIG = useBirthdayConfig();
  return (
    <section id="why-favourite" className="py-16 px-4 max-w-5xl mx-auto">
      <div className="text-center mb-10">
        <span className="inline-block px-3 py-1 rounded-full bg-[#ffd6e7] text-[#1f1b24] text-xs font-extrabold uppercase tracking-wider mb-2">
          Special Bond
        </span>
        <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#1f1b24]">
          Why You Mean So Much To Me 🌸
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {BIRTHDAY_CONFIG.whyFavouriteCards.map((card, idx) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: idx * 0.1 }}
            whileHover={{ y: -8, scale: 1.03 }}
            className="bg-white rounded-3xl border-2 border-[#ffd6e7] p-6 text-center shadow-md hover:shadow-xl hover:border-[#c8b6ff] transition-all"
          >
            <div className="flex items-center justify-center text-3xl mb-3">
              <span>{card.emoji}</span>
            </div>
            <h3 className="font-display font-bold text-xl text-[#1f1b24] mb-2">{card.title}</h3>
            <p className="text-sm text-[#5d4a66] leading-relaxed">{card.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
