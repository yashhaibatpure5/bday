import React from 'react';
import { motion } from 'framer-motion';
import { useBirthdayConfig } from '../utils/configStore';

export default function MessageSection() {
  const BIRTHDAY_CONFIG = useBirthdayConfig();
  return (
    <section id="message" className="py-14 px-4 max-w-3xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6 }}
        className="bg-white rounded-3xl border-2 border-dashed border-[#ff8fab] shadow-xl p-6 sm:p-10 text-center"
      >
        <div className="text-5xl mb-3">💌</div>
        <span className="block text-xs font-extrabold uppercase tracking-wider text-[#7c3aed] mb-1">
          A Special Note 💌
        </span>
        <h2 className="font-display font-bold text-3xl text-[#1f1b24] mb-4">
          For My Best Friend &amp; Supporter
        </h2>
        <p className="text-base sm:text-lg leading-relaxed text-[#5d4a66] font-medium">
          {BIRTHDAY_CONFIG.cousinMessage}
        </p>
      </motion.div>
    </section>
  );
}
