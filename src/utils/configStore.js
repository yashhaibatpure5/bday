import React, { createContext, useContext } from 'react';
import { BIRTHDAY_CONFIG } from '../config';

const DB_NAME = 'birthday_gift_admin_db';
const STORE_NAME = 'settings';
const KEY_NAME = 'runtime_config';

export const ConfigContext = createContext(BIRTHDAY_CONFIG);

export function useBirthdayConfig() {
  return useContext(ConfigContext);
}

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export function mergeWithDefaults(saved) {
  if (!saved || typeof saved !== 'object') return BIRTHDAY_CONFIG;
  return {
    ...BIRTHDAY_CONFIG,
    ...saved,
    hero: {
      ...BIRTHDAY_CONFIG.hero,
      ...(saved.hero || {}),
    },
    specialUnlock: {
      ...BIRTHDAY_CONFIG.specialUnlock,
      ...(saved.specialUnlock || {}),
    },
    galleryPhotos: Array.isArray(saved.galleryPhotos)
      ? saved.galleryPhotos
      : BIRTHDAY_CONFIG.galleryPhotos,
    whyFavouriteCards: Array.isArray(saved.whyFavouriteCards)
      ? saved.whyFavouriteCards
      : BIRTHDAY_CONFIG.whyFavouriteCards,
  };
}

async function fetchLiveConfig() {
  try {
    const res = await fetch(`./live-config.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const json = await res.json();
    return json && typeof json === 'object' ? json : null;
  } catch {
    return null;
  }
}

export async function loadRuntimeConfig() {
  let localSaved = null;
  try {
    const db = await openDB();
    localSaved = await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const getReq = store.get(KEY_NAME);
      getReq.onsuccess = () => resolve(getReq.result || null);
      getReq.onerror = () => resolve(null);
    });
  } catch {
    localSaved = null;
  }

  const liveJson = await fetchLiveConfig();
  const bundledTime = BIRTHDAY_CONFIG.publishedAt || 0;
  const liveTime = liveJson?.publishedAt || 0;
  const localTime = localSaved?.publishedAt || 0;

  // Use whichever remote source is newest (live-config.json or bundled config.js)
  const remoteConfig = liveTime >= bundledTime && liveJson ? liveJson : BIRTHDAY_CONFIG;
  const remoteTime = Math.max(liveTime, bundledTime);

  // If remote publishedAt is newer than this browser's local IndexedDB, override stale cache!
  if (remoteTime > localTime) {
    const mergedRemote = mergeWithDefaults(remoteConfig);
    try {
      await saveRuntimeConfig(mergedRemote);
    } catch {}
    return mergedRemote;
  }

  if (localSaved) {
    return mergeWithDefaults(localSaved);
  }

  return mergeWithDefaults(remoteConfig);
}

export async function saveRuntimeConfig(config) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const putReq = store.put(config, KEY_NAME);
    putReq.onsuccess = () => resolve(true);
    putReq.onerror = () => reject(putReq.error);
  });
}

export async function resetRuntimeConfig() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const delReq = store.delete(KEY_NAME);
    delReq.onsuccess = () => resolve(BIRTHDAY_CONFIG);
    delReq.onerror = () => reject(delReq.error);
  });
}

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const rawUrl = reader.result;
      if (!file.type.startsWith('image/')) {
        resolve(rawUrl);
        return;
      }
      const img = new Image();
      img.onload = () => {
        const maxDim = 900;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = () => resolve(rawUrl);
      img.src = rawUrl;
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
