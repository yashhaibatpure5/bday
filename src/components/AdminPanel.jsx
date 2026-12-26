import React, { useState } from 'react';
import { Upload, Download, RotateCcw, Save, ArrowLeft, Music, Lock, Image as ImageIcon, Rocket } from 'lucide-react';
import { fileToDataUrl, mergeWithDefaults } from '../utils/configStore';

const GH_TOKEN_KEY = 'bday_admin_gh_pat';
const GH_REPO_KEY = 'bday_admin_gh_repo';

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export default function AdminPanel({ currentConfig, onSave, onReset, onClose }) {
  const [draft, setDraft] = useState(() => JSON.parse(JSON.stringify(mergeWithDefaults(currentConfig))));
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [ghRepo, setGhRepo] = useState(() => localStorage.getItem(GH_REPO_KEY) || 'yashhaibatpure5/bday');
  const [ghToken, setGhToken] = useState(() => localStorage.getItem(GH_TOKEN_KEY) || '');
  const [publishStatus, setPublishStatus] = useState('');
  const [toast, setToast] = useState('');

  const showNotice = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  const handleImageUpload = async (file, onLoaded) => {
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file);
      onLoaded(dataUrl);
      showNotice('Photo loaded! Click Save & Preview to apply ✨');
    } catch {
      showNotice('Could not read that image file.');
    }
  };

  const handleAudioUpload = async (file) => {
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file);
      setDraft((prev) => ({ ...prev, musicUrl: dataUrl }));
      showNotice('Song loaded! Click Save & Preview to apply 🎵');
    } catch {
      showNotice('Could not read that audio file.');
    }
  };

  const handleSave = async (closeAfter = false) => {
    if (!/^\d{8}$/.test(draft.giftPassword)) {
      showNotice('PIN must be exactly 8 numeric digits!');
      return;
    }
    setSaving(true);
    try {
      await onSave(draft);
      showNotice('Saved! Live site updated 🎉');
      if (closeAfter) onClose();
    } catch {
      showNotice('Failed to save changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleExportConfig = () => {
    const content = `// Exported from Admin Studio\nexport const BIRTHDAY_CONFIG = ${JSON.stringify(draft, null, 2)};\n`;
    const blob = new Blob([content], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'config.js';
    a.click();
    URL.revokeObjectURL(url);
    showNotice('Downloaded config.js! 📦');
  };

  const upsertGitHubFile = async (cleanRepo, headers, path, contentText, message) => {
    const apiUrl = `https://api.github.com/repos/${cleanRepo}/contents/${path}`;
    let sha;
    const getRes = await fetch(`${apiUrl}?ref=main`, { headers });
    if (getRes.ok) {
      const data = await getRes.json();
      sha = data.sha;
    } else if (getRes.status !== 404) {
      throw new Error(`Could not read ${path} (${getRes.status}). Check repo name & token permissions.`);
    }

    const putRes = await fetch(apiUrl, {
      method: 'PUT',
      headers,
      body: JSON.stringify({
        message,
        content: utf8ToBase64(contentText),
        ...(sha ? { sha } : {}),
        branch: 'main',
      }),
    });
    if (!putRes.ok) {
      const errBody = await putRes.json().catch(() => ({}));
      throw new Error(errBody.message || `GitHub update failed for ${path} (${putRes.status})`);
    }
  };

  const handlePublishToGitHub = async () => {
    if (!/^\d{8}$/.test(draft.giftPassword)) {
      showNotice('PIN must be exactly 8 numeric digits!');
      return;
    }
    const cleanRepo = ghRepo.trim();
    const cleanToken = ghToken.trim();
    if (!cleanRepo || !cleanToken) {
      setPublishStatus('Please enter both GitHub Repo (owner/repo) and your GitHub Token.');
      return;
    }
    localStorage.setItem(GH_REPO_KEY, cleanRepo);
    localStorage.setItem(GH_TOKEN_KEY, cleanToken);
    setPublishing(true);
    setPublishStatus('Publishing live-config.json & src/config.js to GitHub...');

    try {
      const publishedDraft = { ...draft, publishedAt: Date.now() };
      setDraft(publishedDraft);
      await onSave(publishedDraft);

      const headers = {
        Authorization: `Bearer ${cleanToken}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json',
      };

      const jsonText = JSON.stringify(publishedDraft, null, 2);
      const jsText = `// Published from Admin Studio\nexport const BIRTHDAY_CONFIG = ${jsonText};\n`;

      await upsertGitHubFile(
        cleanRepo,
        headers,
        'public/live-config.json',
        jsonText,
        'Publish live birthday config from Admin Studio'
      );
      await upsertGitHubFile(
        cleanRepo,
        headers,
        'src/config.js',
        jsText,
        'Update birthday photos, song & PIN from Admin Studio'
      );

      setPublishStatus('Published! Every device will see your updates in ~45 seconds 🎉');
      showNotice('Published live to all devices! 🚀');
    } catch (err) {
      setPublishStatus(`Error: ${err.message}`);
    } finally {
      setPublishing(false);
    }
  };

  const handleReset = async () => {
    await onReset();
    showNotice('Reset to default config!');
    onClose();
  };

  return (
    <div className="min-h-screen bg-[#fffaf7] text-[#1f1b24] py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-3xl border-2 border-[#ffd6e7] shadow-lg p-5 sm:p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#e63973]">
                Admin Studio ⚙️
              </span>
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#1f1b24]">
                Edit Photos, Song &amp; 8-Digit PIN
              </h1>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#f3e8ff] text-[#1f1b24] text-xs font-bold hover:bg-[#c8b6ff]/50 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Site
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave(true)}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#ff4d8d] text-white text-xs font-bold shadow-md hover:scale-105 transition-transform cursor-pointer"
              >
                <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save This Device'}
              </button>
            </div>
          </div>
          <div className="rounded-2xl bg-[#fff5f8] border border-[#ffd6e7] px-4 py-2.5 text-xs text-[#5d4a66]">
            <b>Tip:</b> <b>Save This Device</b> only updates this browser. To update <b>mobile &amp; all other devices</b>, use <b>Publish Live to All Devices 🚀</b> at the bottom!
          </div>
        </div>

        {toast && (
          <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-[#1f1b24] text-white text-xs font-bold shadow-xl">
            {toast}
          </div>
        )}

        {/* 1. PIN & Name */}
        <div className="bg-white rounded-3xl border-2 border-[#ffd6e7] p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 font-display font-bold text-xl">
            <Lock className="w-5 h-5 text-[#e63973]" />
            <span>Passcode &amp; Name</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#5d4a66] mb-1">8-Digit PIN (Numbers Only)</label>
              <input
                type="text"
                maxLength={8}
                value={draft.giftPassword}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, giftPassword: e.target.value.replace(/\D/g, '').slice(0, 8) }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#ffd6e7] bg-[#fffaf7] text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#5d4a66] mb-1">PIN Hint</label>
              <input
                type="text"
                value={draft.giftPasswordHint}
                onChange={(e) => setDraft((p) => ({ ...p, giftPasswordHint: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#ffd6e7] bg-[#fffaf7] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#5d4a66] mb-1">Her Name</label>
              <input
                type="text"
                value={draft.cousinName}
                onChange={(e) => setDraft((p) => ({ ...p, cousinName: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#ffd6e7] bg-[#fffaf7] text-sm"
              />
            </div>
          </div>
        </div>

        {/* 2. Background Song */}
        <div className="bg-white rounded-3xl border-2 border-[#ffd6e7] p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 font-display font-bold text-xl">
            <Music className="w-5 h-5 text-[#7c3aed]" />
            <span>Background Song</span>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
            <input
              type="text"
              value={draft.musicUrl}
              onChange={(e) => setDraft((p) => ({ ...p, musicUrl: e.target.value }))}
              placeholder="/ehsaas.mp3 or audio URL"
              className="flex-1 w-full px-3.5 py-2.5 rounded-xl border border-[#ffd6e7] bg-[#fffaf7] text-sm"
            />
            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#f3e8ff] text-[#1f1b24] text-xs font-bold cursor-pointer hover:bg-[#c8b6ff]/60 shrink-0">
              <Upload className="w-4 h-4" />
              <span>Upload MP3</span>
              <input
                type="file"
                accept="audio/*"
                className="hidden"
                onChange={(e) => handleAudioUpload(e.target.files?.[0])}
              />
            </label>
          </div>
          {draft.musicUrl && (
            <audio controls src={draft.musicUrl} className="w-full h-10" />
          )}
        </div>

        {/* 3. Hero, Special & Hug Photos */}
        <div className="bg-white rounded-3xl border-2 border-[#ffd6e7] p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-2 font-display font-bold text-xl">
            <ImageIcon className="w-5 h-5 text-[#e63973]" />
            <span>Main, Special &amp; Hug Photos</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Hero Photo */}
            <div className="p-4 rounded-2xl bg-[#fffaf7] border border-[#ffd6e7] space-y-2">
              <p className="text-xs font-extrabold text-[#e63973]">Hero Profile Photo</p>
              <img src={draft.hero.photo} alt="Hero" className="w-full h-36 object-cover rounded-xl" />
              <input
                type="text"
                value={draft.hero.photo}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, hero: { ...p.hero, photo: e.target.value } }))
                }
                placeholder="Image URL"
                className="w-full px-3 py-1.5 rounded-lg border border-[#ffd6e7] text-xs"
              />
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#ffd6e7] text-xs font-bold cursor-pointer">
                <Upload className="w-3.5 h-3.5" /> Upload Photo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    handleImageUpload(e.target.files?.[0], (url) =>
                      setDraft((p) => ({ ...p, hero: { ...p.hero, photo: url } }))
                    )
                  }
                />
              </label>
            </div>

            {/* Special Unlock Photo */}
            <div className="p-4 rounded-2xl bg-[#fffaf7] border border-[#ffd6e7] space-y-2">
              <p className="text-xs font-extrabold text-[#7c3aed]">Special Unlock Photo</p>
              <img src={draft.specialUnlock.photo} alt="Special" className="w-full h-36 object-cover rounded-xl" />
              <input
                type="text"
                value={draft.specialUnlock.photo}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    specialUnlock: { ...p.specialUnlock, photo: e.target.value },
                  }))
                }
                placeholder="Image URL"
                className="w-full px-3 py-1.5 rounded-lg border border-[#ffd6e7] text-xs"
              />
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#f3e8ff] text-xs font-bold cursor-pointer">
                <Upload className="w-3.5 h-3.5" /> Upload Photo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    handleImageUpload(e.target.files?.[0], (url) =>
                      setDraft((p) => ({
                        ...p,
                        specialUnlock: { ...p.specialUnlock, photo: url },
                      }))
                    )
                  }
                />
              </label>
            </div>

            {/* Hug Overlapping Photo */}
            <div className="p-4 rounded-2xl bg-[#fffaf7] border border-[#ffd6e7] space-y-2">
              <p className="text-xs font-extrabold text-[#e63973]">Hug Overlapping Photo</p>
              <img src={draft.hugPhoto} alt="Hug" className="w-full h-36 object-cover rounded-xl" />
              <input
                type="text"
                value={draft.hugPhoto}
                onChange={(e) => setDraft((p) => ({ ...p, hugPhoto: e.target.value }))}
                placeholder="Image URL"
                className="w-full px-3 py-1.5 rounded-lg border border-[#ffd6e7] text-xs"
              />
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#ffd6e7] text-xs font-bold cursor-pointer">
                <Upload className="w-3.5 h-3.5" /> Upload Photo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    handleImageUpload(e.target.files?.[0], (url) =>
                      setDraft((p) => ({ ...p, hugPhoto: url }))
                    )
                  }
                />
              </label>
            </div>
          </div>
        </div>

        {/* 4. 6 Gallery Scratch Photos */}
        <div className="bg-white rounded-3xl border-2 border-[#ffd6e7] p-6 shadow-sm space-y-4">
          <h2 className="font-display font-bold text-xl">6 Gallery Scratch Photos &amp; Captions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {draft.galleryPhotos.map((item, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-[#fffaf7] border border-[#ffd6e7] space-y-2">
                <p className="text-xs font-extrabold text-[#5d4a66]">Photo #{idx + 1}</p>
                <img src={item.url} alt={`Gallery ${idx + 1}`} className="w-full h-32 object-cover rounded-xl" />
                <input
                  type="text"
                  value={item.caption}
                  onChange={(e) => {
                    const updated = [...draft.galleryPhotos];
                    updated[idx] = { ...updated[idx], caption: e.target.value };
                    setDraft((p) => ({ ...p, galleryPhotos: updated }));
                  }}
                  placeholder="Caption"
                  className="w-full px-3 py-1.5 rounded-lg border border-[#ffd6e7] text-xs font-semibold"
                />
                <input
                  type="text"
                  value={item.url}
                  onChange={(e) => {
                    const updated = [...draft.galleryPhotos];
                    updated[idx] = { ...updated[idx], url: e.target.value };
                    setDraft((p) => ({ ...p, galleryPhotos: updated }));
                  }}
                  placeholder="Image URL"
                  className="w-full px-3 py-1.5 rounded-lg border border-[#ffd6e7] text-xs"
                />
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#ffd6e7] text-xs font-bold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> Upload Photo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleImageUpload(e.target.files?.[0], (url) => {
                        const updated = [...draft.galleryPhotos];
                        updated[idx] = { ...updated[idx], url };
                        setDraft((p) => ({ ...p, galleryPhotos: updated }));
                      })
                    }
                  />
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* 5. Publish Live to All Devices (GitHub Sync) */}
        <div className="bg-gradient-to-br from-[#ffd6e7]/40 via-white to-[#f3e8ff]/50 rounded-3xl border-2 border-[#ff8fab] p-6 shadow-sm space-y-3">
          <div className="flex items-center gap-2 font-display font-bold text-xl">
            <Rocket className="w-5 h-5 text-[#e63973]" />
            <span>Publish Live to All Devices 🚀</span>
          </div>
          <p className="text-xs text-[#5d4a66]">
            Saving locally only updates this browser. Enter a GitHub Token (with <b>repo</b> / <b>Contents: Read &amp; Write</b> permission) once to publish your updated photos &amp; PIN live to GitHub for every phone!
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#5d4a66] mb-1">GitHub Repo (owner/repo)</label>
              <input
                type="text"
                value={ghRepo}
                onChange={(e) => setGhRepo(e.target.value)}
                placeholder="yashhaibatpure5/bday"
                className="w-full px-3.5 py-2 rounded-xl border border-[#ffd6e7] bg-white text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#5d4a66] mb-1">GitHub Token (stored only in your browser)</label>
              <input
                type="password"
                value={ghToken}
                onChange={(e) => setGhToken(e.target.value)}
                placeholder="ghp_xxxxxxxxxxxx or github_pat_xxxx"
                className="w-full px-3.5 py-2 rounded-xl border border-[#ffd6e7] bg-white text-xs"
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              disabled={publishing}
              onClick={handlePublishToGitHub}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1f1b24] text-white text-xs font-bold shadow-md hover:bg-[#ff4d8d] transition-colors cursor-pointer"
            >
              <Rocket className="w-4 h-4" />
              <span>{publishing ? 'Publishing...' : 'Publish Live to All Devices 🚀'}</span>
            </button>
            {publishStatus && (
              <span className="text-xs font-bold text-[#5d4a66]">{publishStatus}</span>
            )}
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-10">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-[#ffd6e7] text-xs font-bold text-[#5d4a66] hover:bg-[#fff0f3] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Reset to Defaults
          </button>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExportConfig}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#ffd166] text-[#1f1b24] text-xs font-bold shadow-sm hover:scale-105 transition-transform cursor-pointer"
            >
              <Download className="w-4 h-4" /> Export config.js
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave(true)}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-[#ff4d8d] text-white text-xs font-bold shadow-md hover:scale-105 transition-transform cursor-pointer"
            >
              <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save & Preview Site'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
