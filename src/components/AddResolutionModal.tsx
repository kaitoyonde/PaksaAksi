/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Sparkles, CheckCircle, FileImage, MessageSquare, Lock, Unlock, Camera } from 'lucide-react';
import CameraAppModal from './CameraAppModal';

interface AddResolutionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { afterImageUrl: string; notes: string }) => void;
  issueTitle: string;
}

const PRESET_RESOLVED_PHOTOS = [
  {
    name: 'Jalan Aspal Baru Mulus (Perbaikan Lubang)',
    url: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&q=80&w=800',
    notes: 'Petugas Dinas Pekerjaan Umum telah menambal dan meratakan aspal dingin yang baru. Lajur jalan yang mulus kini kembali aman dan nyaman dilalui.'
  },
  {
    name: 'Trotoar Bersih Bebas Halangan (Perbaikan Jalur)'
    ,url: 'https://images.unsplash.com/photo-1581456495146-65a71b2c8e52?auto=format&fit=crop&q=80&w=800',
    notes: 'Satpol PP bersama petugas kelurahan telah menertibkan lapak komersial liar. Jalur pemandu ubin taktil kini bebas hambatan.'
  },
  {
    name: 'Koridor Terang Benderang (Perbaikan Lampu Jalan)',
    url: 'https://images.unsplash.com/photo-1533240332313-0db49b439ad3?auto=format&fit=crop&q=80&w=800',
    notes: 'Teknisi dinas terkait telah meremajakan panel gardu listrik setempat dan memasang lampu LED berkapasitas tinggi terbaru.'
  }
];

export default function AddResolutionModal({
  isOpen,
  onClose,
  onSubmit,
  issueTitle,
}: AddResolutionModalProps) {
  const [afterImageUrl, setAfterImageUrl] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [notes, setNotes] = useState('');
  const [validationError, setValidationError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [hasTakenPhoto, setHasTakenPhoto] = useState(() => localStorage.getItem('civicwatch_taken_photo') === 'true');
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAfterImageUrl(reader.result as string);
        setImagePreview(reader.result as string);
        setValidationError('');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleApplyPreset = (preset: typeof PRESET_RESOLVED_PHOTOS[0]) => {
    setAfterImageUrl(preset.url);
    setImagePreview(preset.url);
    setNotes(preset.notes);
    setValidationError('');
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!afterImageUrl || !notes) {
      setValidationError('Foto Bukti Setelah Perbaikan dan Catatan Hasil wajib diisi.');
      return;
    }

    onSubmit({
      afterImageUrl,
      notes,
    });

    // Reset Form
    setAfterImageUrl('');
    setImagePreview('');
    setNotes('');
    setValidationError('');
    onClose();
  };

  return (
    <div id="add-resolution-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
      />

      {/* Modal Dialog */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 15 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 15 }}
        className="relative bg-white dark:bg-slate-900 w-full max-w-lg h-[80vh] rounded-2.5xl overflow-hidden shadow-2xl border border-slate-100 dark:border-slate-800 flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0 bg-white dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-indigo-600" />
            <h3 className="font-extrabold text-slate-950 dark:text-slate-50 text-base">
              Kirim Bukti Perbaikan Selesai
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body (Scrollable) */}
        <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {validationError && (
            <div className="bg-rose-50 border border-rose-200 text-rose-750 text-xs font-bold p-3 rounded-xl animate-fadeIn">
              ⚠️ {validationError}
            </div>
          )}

          <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/50 p-4 rounded-2xl">
            <h4 className="text-[11px] font-extrabold text-emerald-800 dark:text-emerald-400 uppercase tracking-widest mb-1 select-none">
              Menambahkan Bukti Selesai Untuk:
            </h4>
            <p className="text-xs text-slate-750 dark:text-slate-300 font-bold line-clamp-1">{issueTitle}</p>
          </div>

          {/* Quick presets for testers */}
          <div className="space-y-2 relative">
            <label className="text-xs font-bold text-indigo-655 dark:text-indigo-400 uppercase tracking-widest flex items-center gap-1 leading-none select-none">
              <Sparkles className="w-3.5 h-3.5 text-indigo-505 animate-pulse" />
              Pilihan Cepat Prototipe (Klik isi otomatis)
            </label>
            <div className={`grid grid-cols-3 gap-2 ${!hasTakenPhoto ? 'opacity-40 select-none pointer-events-none' : ''}`}>
              {PRESET_RESOLVED_PHOTOS.map((preset, index) => (
                <button
                  key={index}
                  type="button"
                  disabled={!hasTakenPhoto}
                  onClick={() => handleApplyPreset(preset)}
                  className="px-2 py-2 text-[10px] text-left border border-slate-200 dark:border-slate-700 hover:border-indigo-400 rounded-xl bg-slate-50 hover:bg-indigo-50/20 text-slate-750 dark:text-slate-350 transition-all hover:-translate-y-0.5 cursor-pointer line-clamp-2"
                >
                  <p className="font-bold truncate">{preset.name}</p>
                </button>
              ))}
            </div>
            {!hasTakenPhoto && (
              <div className="absolute inset-0 bg-slate-50/50 dark:bg-slate-900/50 rounded-xl flex items-center justify-center p-2 z-10 border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] bg-amber-500/10 text-amber-600 border border-amber-500/25 font-extrabold px-3 py-1.5 rounded-full flex items-center gap-1 select-none shadow-xs">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Modul Isi Otomatis Terkunci</span>
                </span>
              </div>
            )}
          </div>

          <hr className="border-slate-100 dark:border-slate-800" />

          {/* After Photo Upload */}
          <div className="space-y-2">
            <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider block flex items-center justify-between">
              <span>Foto Bukti "Setelah" Perbaikan <span className="text-red-500">*</span></span>
              {hasTakenPhoto ? (
                <span className="text-[9px] font-extrabold text-emerald-600 uppercase flex items-center gap-0.5 select-none bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded-full border border-emerald-100 dark:border-emerald-900/30">
                  <Unlock className="w-3 h-3 text-emerald-500" /> Upload Terbuka
                </span>
              ) : (
                <span className="text-[9px] font-extrabold text-amber-600 uppercase flex items-center gap-0.5 select-none bg-amber-50 dark:bg-amber-950/20 px-2 py-0.5 rounded-full border border-amber-100 dark:border-amber-900/30">
                  <Lock className="w-3 h-3 text-amber-500" /> Upload Terkunci
                </span>
              )}
            </label>
            
            {imagePreview ? (
              <div className="relative group rounded-xl overflow-hidden shadow border border-slate-100 dark:border-slate-800 h-44 animate-fadeIn">
                <img src={imagePreview} alt="Pratinjau Hasil" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsCameraOpen(true)}
                    className="bg-slate-905/90 hover:bg-slate-950 text-white font-bold text-[10px] px-3.5 py-2 rounded-xl transition cursor-pointer"
                  >
                    Foto Ulang
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAfterImageUrl('');
                      setImagePreview('');
                    }}
                    className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-[10px] px-3.5 py-2 rounded-xl transition cursor-pointer"
                  >
                    Hapus Foto
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {/* Take Photo Button - Mandatory First Action */}
                <button
                  type="button"
                  onClick={() => setIsCameraOpen(true)}
                  className="w-full py-6 rounded-xl border-2 border-indigo-600 hover:border-indigo-750 bg-indigo-50/25 hover:bg-indigo-50/45 text-indigo-700 dark:text-indigo-400 font-bold text-xs transition duration-205 flex flex-col items-center justify-center gap-1.5 shadow-xs active:scale-99 hover:-translate-y-0.5 cursor-pointer"
                >
                  <div className="p-2.5 bg-indigo-600 text-white rounded-full shadow-md">
                    <Camera className="w-5 h-5 animate-pulse" />
                  </div>
                  <span className="uppercase tracking-wider">Jepret Bukti Perbaikan dengan Kamera</span>
                  <span className="text-[10px] text-indigo-505 font-bold lowercase">Buka kunci upload galeri dan pilihan otomatis</span>
                </button>

                {/* Local Upload - Unlocked only if hasTakenPhoto is true */}
                {hasTakenPhoto ? (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-slate-205 hover:border-blue-500 rounded-xl py-6 flex flex-col items-center justify-center gap-1.5 cursor-pointer bg-slate-50 hover:bg-blue-50/10 transition-all group"
                  >
                    <div className="text-xs text-slate-555 dark:text-slate-400 font-bold group-hover:text-blue-600">
                      Pilih Foto Bukti "Setelah" dari Galeri Gambar
                    </div>
                    <span className="text-[9.5px] text-slate-400 text-center px-4">Membuktikan secara visual perbaikan tuntas</span>
                  </div>
                ) : (
                  <div className="border border-dashed border-slate-200 bg-slate-50/50 rounded-xl py-5 flex flex-col items-center justify-center gap-1 text-slate-400 cursor-not-allowed select-none">
                    <div className="text-[10.5px] font-bold text-slate-400 flex items-center gap-1 px-3 py-1 bg-slate-100 rounded-md">
                      <Lock className="w-3.5 h-3.5" />
                      <span>Upload Berkas Galeri Terkunci</span>
                    </div>
                    <span className="text-[8.5px] text-slate-400 max-w-xs text-center px-4 font-semibold uppercase leading-relaxed mt-1">Harus ambil foto langsung via Kamera minimal 1 kali</span>
                  </div>
                )}
              </div>
            )}
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>

          {/* Notes description of finish */}
          <div className="space-y-1.5">
            <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
              Detail Hasil Pekerjaan / Catatan Warga <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <MessageSquare className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              <textarea
                required
                rows={3}
                placeholder="Jelaskan perubahan apa yang terjadi (contoh: Petugas sudah mengaspal lubang, trotoar sudah bersih dibersihkan ppsu, lampu hidup kembali)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full text-xs sm:text-sm pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-950 dark:text-slate-50 font-medium"
              />
            </div>
          </div>
        </form>

        {/* Footer actions */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 shrink-0 flex items-center justify-end gap-3 bg-slate-50 dark:bg-slate-900/50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-slate-200 dark:border-slate-700 hover:bg-slate-150 text-slate-600 dark:text-slate-400 rounded-xl text-xs font-bold transition duration-200 cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            onClick={handleFormSubmit}
            className="bg-blue-600 hover:bg-blue-700 shadow-sm text-white font-bold py-2 px-5 rounded-xl text-xs transition duration-200 hover:-translate-y-0.5 cursor-pointer animate-fadeIn"
          >
            Simpan Bukti Perbaikan Selesai
          </button>
        </div>
      </motion.div>

      {/* Real-time custom simulation/device camera modal app */}
      <CameraAppModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapture={(photoDataUrl) => {
          setAfterImageUrl(photoDataUrl);
          setImagePreview(photoDataUrl);
          setHasTakenPhoto(true);
          setValidationError('');
        }}
      />
    </div>
  );
}
