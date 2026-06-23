/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Camera, MapPin, Sparkles, PlusCircle, Lock, Unlock } from 'lucide-react';
import { CivicIssue } from '../types';
import CameraAppModal from './CameraAppModal';

interface NewReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (report: Partial<CivicIssue>) => void;
}

const PRESET_PHOTOS = [
  {
    name: 'Pipa Air Bocor',
    url: 'https://images.unsplash.com/photo-1542060748-10c28b629f6f?auto=format&fit=crop&q=80&w=800',
    category: 'Infrastruktur',
    desc: 'Bocoran air bersih berskala besar dari pipa bawah tanah utama membanjiri trotoar pejalan kaki hingga membuat genangan cukup dalam.'
  },
  {
    name: 'Puing Konstruksi Terbengkalai',
    url: 'https://images.unsplash.com/photo-1508962914676-134849a727f0?auto=format&fit=crop&q=80&w=800',
    category: 'Pelanggaran',
    desc: 'Pelat baja jalanan bekas galian dan beton pembatas jalan diletakkan sembarangan menyumbat lajur sepeda dan sepeda motor. Tanpa ada lampu rambu keselamatan.'
  },
  {
    name: 'Sampah Elektronik Liar',
    url: 'https://images.unsplash.com/photo-1555664424-778a1e5e1b48?auto=format&fit=crop&q=80&w=800',
    category: 'Lingkungan',
    desc: 'Tumpukan komponen monitor bekas, casing komputer kosong, dan potongan sirkuit dibuang liar tepat di depan pagar akses pintu utama taman warga.'
  }
];

export default function NewReportModal({ isOpen, onClose, onSubmit }: NewReportModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<'Infrastruktur' | 'Pelanggaran' | 'Lingkungan' | 'Keamanan' | 'Lalu Lintas'>('Infrastruktur');
  const [locationName, setLocationName] = useState('');
  const [district, setDistrict] = useState<'Bogor Tengah' | 'Bogor Timur' | 'Bogor Utara' | 'Bogor Selatan' | 'Bogor Barat' | 'Tanah Sareal'>('Bogor Tengah');
  const [imageUrl, setImageUrl] = useState('');
  const [imagePreview, setImagePreview] = useState('');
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
        setImageUrl(reader.result as string);
        setImagePreview(reader.result as string);
        setValidationError('');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleApplyPreset = (preset: typeof PRESET_PHOTOS[0]) => {
    setImageUrl(preset.url);
    setImagePreview(preset.url);
    setCategory(preset.category as any);
    setTitle(`Temuan: ${preset.name}`);
    setDescription(preset.desc);
    setValidationError('');
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !locationName) {
      setValidationError('Mohon isi semua kolom wajib (Judul, Deskripsi, dan Lokasi).');
      return;
    }

    const finalImage = imageUrl || 'https://images.unsplash.com/photo-1584467541268-b040f83be3fd?auto=format&fit=crop&q=80&w=800'; // fallback placeholder

    onSubmit({
      title,
      description,
      category,
      locationName,
      imageUrl: finalImage,
      district,
    });

    // Reset Form
    setTitle('');
    setDescription('');
    setCategory('Infrastruktur');
    setLocationName('');
    setDistrict('Bogor Tengah');
    setImageUrl('');
    setImagePreview('');
    setValidationError('');
    onClose();
  };

  return (
    <div id="new-report-form-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4">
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
        className="relative bg-white dark:bg-slate-900 w-full max-w-lg h-[90vh] rounded-2.5xl overflow-hidden shadow-2xl border border-slate-100 dark:border-slate-800 flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0 bg-white dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-indigo-600" />
            <h3 className="font-extrabold text-slate-950 dark:text-slate-50 text-base">
              Laporkan Masalah Warga
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Form Scroll container */}
        <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {validationError && (
            <div className="bg-rose-50 border border-rose-200 text-rose-750 text-xs font-bold p-3 rounded-xl">
              ⚠️ {validationError}
            </div>
          )}
          <div className="space-y-2 relative">
            <label className="text-xs font-bold text-indigo-655 dark:text-indigo-400 uppercase tracking-widest flex items-center gap-1 leading-none select-none">
              <Sparkles className="w-3.5 h-3.5 text-indigo-505 animate-pulse" />
              Pilihan Cepat Prototipe (Klik isi otomatis)
            </label>
            <div className={`grid grid-cols-3 gap-2 ${!hasTakenPhoto ? 'opacity-40 select-none pointer-events-none' : ''}`}>
              {PRESET_PHOTOS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  disabled={!hasTakenPhoto}
                  onClick={() => handleApplyPreset(preset)}
                  className="px-2 py-2 text-[10px] text-left border border-slate-200 dark:border-slate-700 hover:border-indigo-400 rounded-xl bg-slate-50 hover:bg-indigo-50/20 text-slate-750 dark:text-slate-350 transition-all hover:-translate-y-0.5 cursor-pointer line-clamp-2"
                >
                  <p className="font-bold shrink-0">{preset.name}</p>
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

          {/* Photo upload section */}
          <div className="space-y-2">
            <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider block flex items-center justify-between">
              <span>Foto Bukti Masalah <span className="text-red-500">*</span></span>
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
                <img src={imagePreview} alt="Pratinjau" className="w-full h-full object-cover" />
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
                      setImageUrl('');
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
                  <span className="uppercase tracking-wider">Jepret dengan Kamera Kawal Kota</span>
                  <span className="text-[10px] text-indigo-505 font-bold lowercase">Buka kunci upload galeri dan pilihan otomatis</span>
                </button>

                {/* Local Upload - Unlocked only if hasTakenPhoto is true */}
                {hasTakenPhoto ? (
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-slate-200 hover:border-blue-500 rounded-xl py-6 flex flex-col items-center justify-center gap-1.5 cursor-pointer bg-slate-50 hover:bg-blue-50/10 transition-all group"
                  >
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-bold group-hover:text-blue-600">
                      Pilih Foto dari Galeri Gambar
                    </div>
                    <span className="text-[9.5px] text-slate-400">Format PNG, JPG, JPEG</span>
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

          {/* Category Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
              Kategori Masalah
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(['Infrastruktur', 'Pelanggaran', 'Lingkungan', 'Keamanan', 'Lalu Lintas'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl border font-bold text-xs transition duration-200 cursor-pointer text-center 
                    ${category === cat 
                      ? 'bg-blue-600 border-blue-600 text-white shadow-xs' 
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 hover:bg-slate-50 text-slate-600 dark:text-slate-300'
                    }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Title Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
              Judul Laporan <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Saluran air tersumbat di jalan pemukiman"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full text-xs sm:text-sm px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-550 text-slate-950 dark:text-slate-50 font-semibold"
            />
          </div>

          {/* Description Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
              Deskripsi Detail Kejadian <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              rows={3}
              placeholder="Berikan detail objektif mengenai kondisi di lapangan, bahaya bagi warga sekitar, dll."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full text-xs sm:text-sm px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-550 text-slate-950 dark:text-slate-50 font-medium"
            />
          </div>

          {/* District Select Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
              Wilayah Kecamatan <span className="text-red-500">*</span>
            </label>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value as any)}
              className="w-full text-xs sm:text-sm px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-550 text-slate-950 dark:text-slate-5 font-bold cursor-pointer"
            >
              <option value="Bogor Tengah">Bogor Tengah</option>
              <option value="Bogor Timur">Bogor Timur</option>
              <option value="Bogor Utara">Bogor Utara</option>
              <option value="Bogor Selatan">Bogor Selatan</option>
              <option value="Bogor Barat">Bogor Barat</option>
              <option value="Tanah Sareal">Tanah Sareal</option>
            </select>
          </div>

          {/* Location Area Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
              Nama Lokasi / Alamat <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <MapPin className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                required
                placeholder="Contoh: Jl. Sudirman No 42, depan halte busway"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                className="w-full text-xs sm:text-sm pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-550 text-slate-950 dark:text-slate-5  font-semibold"
              />
            </div>
          </div>
        </form>

        {/* Footer toolbar buttons */}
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
            Kirim Laporan Masalah
          </button>
        </div>
      </motion.div>

      {/* Real-time custom simulation/device camera modal app */}
      <CameraAppModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapture={(photoDataUrl) => {
          setImageUrl(photoDataUrl);
          setImagePreview(photoDataUrl);
          setHasTakenPhoto(true);
          setValidationError('');
        }}
      />
    </div>
  );
}
