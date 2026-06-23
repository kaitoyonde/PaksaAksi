/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { X, Calendar, ClipboardCheck, MessageSquare, Sparkles } from 'lucide-react';
import { GovernmentPromise } from '../types';

interface AddGovResponseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (promise: GovernmentPromise) => void;
  issueTitle: string;
}

const PRESET_GOV_PROMISES = [
  {
    sourceName: 'Humas Dinas Perhubungan DKI Jakarta (X/Twitter)',
    tweetUrl: 'https://twitter.com/DKIJakarta/status/18849104829',
    promisedDateOffsetDays: 3,
    notes: 'Penertiban lalu lintas terkonfirmasi. Unit derek ditugaskan untuk mengangkut kendaraan dan memindahkan lapak liar penghalang trotoar. Nomor pengaduan: #TRAF-9942.'
  },
  {
    sourceName: 'Layanan Seksi Kebersihan Dinas Lingkungan Hidup',
    tweetUrl: 'https://facebook.com/DinasLingkunganHidup/posts/44919',
    promisedDateOffsetDays: 5,
    notes: 'Penanganan tumpukan sampah liar telah terjadwal. Pasukan oranye PPSU akan dikerahkan beserta truk armada pengangkut sampah.'
  },
  {
    sourceName: 'Posko Pengaduan Teknis Dinas Bina Marga',
    tweetUrl: 'https://jakarta.go.id/lighting-updates/995',
    promisedDateOffsetDays: 2,
    notes: 'Kami mendeteksi korsleting arus listrik pada gardu penerangan setempat. Tim teknisi dikirim untuk penggantian bohlam dan perbaikan boxes sirkuit.'
  }
];

export default function AddGovResponseModal({
  isOpen,
  onClose,
  onSubmit,
  issueTitle
}: AddGovResponseModalProps) {
  const [sourceName, setSourceName] = useState('');
  const [tweetUrl, setTweetUrl] = useState('');
  const [promisedDate, setPromisedDate] = useState('');
  const [notes, setNotes] = useState('');
  const [screenshotUrl, setScreenshotUrl] = useState('');
  const [validationError, setValidationError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshotUrl(reader.result as string);
        setValidationError('');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleApplyPreset = (preset: typeof PRESET_GOV_PROMISES[0]) => {
    setSourceName(preset.sourceName);
    setTweetUrl(preset.tweetUrl);
    setNotes(preset.notes);

    // Calculate future offset date
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + preset.promisedDateOffsetDays);
    const dateString = futureDate.toISOString().split('T')[0];
    setPromisedDate(dateString);

    // Apply a beautiful generic social media layout preview URL
    setScreenshotUrl('https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&q=80&w=600');
    setValidationError('');
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceName || !promisedDate) {
      setValidationError('Nama Dinas Resmi dan Tanggal Janji Penuntasan wajib diisi.');
      return;
    }

    const finalScreenshot = screenshotUrl || 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&q=80&w=600';

    onSubmit({
      sourceName,
      tweetUrl: tweetUrl || 'https://twitter.com/official_government',
      promisedDate: new Date(promisedDate).toISOString(),
      notes,
      screenshotUrl: finalScreenshot
    });

    // Reset Fields
    setSourceName('');
    setTweetUrl('');
    setPromisedDate('');
    setNotes('');
    setScreenshotUrl('');
    setValidationError('');
    onClose();
  };

  return (
    <div id="add-gov-response-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4">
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
        className="relative bg-white dark:bg-slate-900 w-full max-w-lg h-[85vh] rounded-2.5xl overflow-hidden shadow-2xl border border-slate-100 dark:border-slate-800 flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0 bg-white dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-indigo-600" />
            <h3 className="font-extrabold text-slate-950 dark:text-slate-50 text-base">
              Catat Janji/Tanggapan Pemerintah
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body Form (Scrollable) */}
        <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {validationError && (
            <div className="bg-rose-50 border border-rose-200 text-rose-750 text-xs font-bold p-3 rounded-xl">
              ⚠️ {validationError}
            </div>
          )}

          <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/50 p-4 rounded-2xl">
            <h4 className="text-[11px] font-extrabold text-amber-800 dark:text-amber-400 uppercase tracking-widest mb-1 select-none">
              Mencatat Bukti Untuk Laporan:
            </h4>
            <p className="text-xs text-slate-750 dark:text-slate-300 font-bold line-clamp-1">{issueTitle}</p>
          </div>

          {/* Quick presets for testers */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-indigo-650 dark:text-indigo-400 uppercase tracking-widest flex items-center gap-1 leading-none select-none">
              <Sparkles className="w-3.5 h-3.5 text-indigo-505 animate-pulse" />
              Pilihan Cepat Prototipe (Klik isi otomatis)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {PRESET_GOV_PROMISES.map((preset, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  className="px-2 py-2 text-[10px] text-left border border-slate-200 dark:border-slate-700 hover:border-indigo-400 rounded-xl bg-slate-50 hover:bg-indigo-50/20 text-slate-750 dark:text-slate-300 transition-all hover:-translate-y-0.5 cursor-pointer line-clamp-2"
                >
                  <p className="font-bold truncate">{preset.sourceName}</p>
                  <p className="text-[8px] text-slate-500">Target {preset.promisedDateOffsetDays} hari</p>
                </button>
              ))}
            </div>
          </div>

          <hr className="border-slate-100 dark:border-slate-800" />

          {/* Source input */}
          <div className="space-y-1.5">
            <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
              Dinas Resmi / Perwakilan Pemerintah <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Dinas Bina Marga Provinsi DKI Jakarta"
              value={sourceName}
              onChange={(e) => setSourceName(e.target.value)}
              className="w-full text-xs sm:text-sm px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-950 dark:text-slate-50 font-semibold"
            />
          </div>

          {/* Promised Date input */}
          <div className="space-y-1.5">
            <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
              Batas Waktu Janji Penuntasan <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Calendar className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input
                type="date"
                required
                value={promisedDate}
                onChange={(e) => setPromisedDate(e.target.value)}
                className="w-full text-xs sm:text-sm pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-950 dark:text-slate-50 font-semibold"
              />
            </div>
          </div>

          {/* Link URL input */}
          <div className="space-y-1.5">
            <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider block select-none">
              Tautan Posting & Dokumen Resmi (Bisa multiple, pisahkan dengan koma)
            </label>
            <input
              type="text"
              placeholder="Contoh: https://twitter.com/post1, https://drive.google.com/surat..."
              value={tweetUrl}
              onChange={(e) => setTweetUrl(e.target.value)}
              className="w-full text-xs sm:text-sm px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-950 dark:text-slate-50 font-medium"
            />
          </div>

          {/* Screenshot proof preview section */}
          <div className="space-y-2">
            <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
              Tangkapan Layar Bukti Pengumuman (Representasi/Nyata)
            </label>
            {screenshotUrl ? (
              <div className="relative rounded-xl overflow-hidden shadow border border-slate-100 dark:border-slate-800 h-32 animate-fadeIn">
                <img src={screenshotUrl} alt="Bukti tangkapan layar" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setScreenshotUrl('')}
                  className="absolute top-2 right-2 bg-rose-600 hover:bg-rose-750 text-white font-bold text-[10px] px-2 py-1 rounded-md transition"
                >
                  Hapus Bukti
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-2 border-dashed border-slate-200 hover:border-indigo-500 px-4 py-6 rounded-xl flex items-center justify-center gap-2 cursor-pointer bg-slate-50/50 hover:bg-indigo-50/10 transition-all text-xs font-bold text-slate-500 hover:text-indigo-650"
              >
                Unggah Bukti screenshot Postingan Instansi
              </button>
            )}
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>

          {/* Promised Notes field */}
          <div className="space-y-1.5">
            <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
              Detail Tanggapan Resmi / Catatan Pekerjaan
            </label>
            <div className="relative">
              <MessageSquare className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              <textarea
                rows={2}
                placeholder="Apa rincian janji penyelesaian instansi? (contoh: menerjunkan tim ppsu, melakukan penambalan mandiri, mengganti tiang)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full text-xs sm:text-sm pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-950 dark:text-slate-50 font-medium"
              />
            </div>
          </div>
        </form>

        {/* Footer actions toolbar */}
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
            className="bg-blue-600 hover:bg-blue-700 shadow-sm text-white font-bold py-2 px-5 rounded-xl text-xs transition duration-200 hover:-translate-y-0.5 cursor-pointer"
          >
            Simpan Janji Pemerintah
          </button>
        </div>
      </motion.div>
    </div>
  );
}
