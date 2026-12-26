// ============================================================================
// SINGLE CONFIG FILE — Edit everything here in seconds!
// ============================================================================

export const BIRTHDAY_CONFIG = {
  // Sync timestamp (auto-updated when publishing live)
  publishedAt: 0,

  // 0. 8-Digit Numeric-Only Gift Box Password Lock
  giftPassword: '28122004',
  giftPasswordHint: 'Enter the 8-digit special passcode ✨',

  // 1. Name & Birthday Date (for Countdown chip)
  cousinName: '[Her Name]',
  birthdayDateISO: '2026-12-31T00:00:00',

  // Optional custom Panda image URL (used only in Hug section if set)
  customPandaImage: '',

  // Optional Birthday Music (uses local ./ehsaas.mp3 in public/)
  musicUrl: './ehsaas.mp3',
  musicTitle: 'Birthday Vibes 🎵',

  // 2. Hero Section
  hero: {
    headingPrefix: 'Happy Birthday To My Special Person',
    subtitle: 'To my best friend, my guider, and my biggest supporter ✨',
    line: 'You support me in everything I do and mean so much to me. Today is all about celebrating YOU.',
    photo: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600&auto=format&fit=crop&q=80',
  },

  // 3. Gallery Section (6 Scratch-to-Reveal Photos + Captions)
  galleryTitle: 'Her Beautiful Moments ✨',
  gallerySubtitle: 'Scratch each card to reveal a special memory 📸',
  galleryPhotos: [
    {
      url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=700&auto=format&fit=crop&q=80',
      caption: 'My Favourite Person & Best Friend 👑',
    },
    {
      url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=700&auto=format&fit=crop&q=80',
      caption: 'Always My Biggest Supporter ✨',
    },
    {
      url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=700&auto=format&fit=crop&q=80',
      caption: 'Laughs That Turn Every Moment Into A Core Memory 🌙✨',
    },
    {
      url: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=700&auto=format&fit=crop&q=80',
      caption: 'A Smile That Turns Ordinary Days Into Gold ✨',
    },
    {
      url: 'https://images.unsplash.com/photo-1512316609839-ce289d3eba0a?w=700&auto=format&fit=crop&q=80',
      caption: 'Guided By Your Kindness, Grateful Every Day 🌸',
    },
    {
      url: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=700&auto=format&fit=crop&q=80',
      caption: 'You Deserve All The Happiness 🎂',
    },
  ],

  // 4. Special Photo Unlocked After Winning Falling Hearts Game
  specialUnlock: {
    photo: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=900&auto=format&fit=crop&q=80',
    caption: 'My Special Person & Best Friend Forever ❤️',
    wish: 'You are not just my cousin — you are my special person, my best friend, and the one who guides and supports me in everything. Thank you for always standing by me. Stay happy, keep smiling, and achieve all your dreams!',
  },

  // 5. Overlapping Photo Shown After Panda Hug
  hugPhoto: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=700&auto=format&fit=crop&q=80',
  hugPhotoCaption: 'Best Friends & Supporters Forever 🤗💖',

  // 6. Heartfelt Message
  cousinMessage:
    'You are truly a special person in my life — my best friend, my supporter, and my guider. No matter what happens, you always support me in everything and make every moment brighter. I am so grateful to have a friend and cousin like you. Stay happy, keep smiling, and achieve every dream in your heart. Happy Birthday! - From Your Best Friend 💌',

  // 7. Why You Mean So Much To Me (4 Cards)
  whyFavouriteCards: [
    {
      title: 'Your Smile',
      desc: 'One genuine smile from you brings warmth and happiness to everyone around you.',
      emoji: '😊',
    },
    {
      title: 'My Best Friend',
      desc: 'More than anything, you are my true friend and partner-in-crime for every laugh and memory.',
      emoji: '🎉',
    },
    {
      title: 'Supporter & Guider',
      desc: 'You always guide me right and support me in everything without ever thinking twice.',
      emoji: '🌸',
    },
    {
      title: 'Our Memories',
      desc: 'Every conversation, joke, and moment we share is something I will always treasure.',
      emoji: '📸',
    },
  ],
};
