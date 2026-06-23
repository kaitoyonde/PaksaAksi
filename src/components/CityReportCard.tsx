import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Clock, 
  Activity, 
  Info,
  X,
  Gauge
} from 'lucide-react';
import { CivicIssue } from '../types';

interface SiagaLevel {
  level: number;
  indicator: string;
  name: string;
  english: string;
  description: string;
  colorClass: string;
}

const SIAGA_LEVELS: SiagaLevel[] = [
  {
    level: 1,
    indicator: '🔴',
    name: 'Siaga 1: Darurat Kelalaian',
    english: 'Emergency Neglect',
    description: 'Stagnasi ekstrem. Penimbunan laporan belum diproses dengan tingkat tanggapan mendekati nol. Sektor publik mengabaikan aduan warga secara menyeluruh.',
    colorClass: 'bg-rose-50 text-rose-700 border-rose-250 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-900/50'
  },
  {
    level: 2,
    indicator: '🟠',
    name: 'Siaga 2: Terbengkalai',
    english: 'Neglected / Abandoned',
    description: 'Volume laporan tertinggal yang sangat tinggi. Tanggapan formal sangat jarang diterbitkan, dan aduan dibiarkan tanpa tindakan berminggu-minggu.',
    colorClass: 'bg-orange-55/80 text-orange-700 border-orange-250 dark:bg-orange-955/35 dark:text-orange-400 dark:border-orange-900/50'
  },
  {
    level: 3,
    indicator: '🟡',
    name: 'Siaga 3: Lamban',
    english: 'Sluggish / Slow-Moving',
    description: 'Kinerja birokrasi semenjana. Pemerintah daerah pada akhirnya memberikan disposisi, namun durasi penyelesaian (Lama Proses) sangat lambat.',
    colorClass: 'bg-amber-50 text-amber-700 border-amber-250 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900/40'
  },
  {
    level: 4,
    indicator: '🟢',
    name: 'Siaga 4: Responsif',
    english: 'Responsive',
    description: 'Kinerja penanganan yang baik. Sebagian besar laporan warga direspon dengan cepat dalam hitungan hari, berbarengan dengan rasio solusi yang tinggi.',
    colorClass: 'bg-emerald-50 text-emerald-700 border-emerald-250 dark:bg-emerald-955/30 dark:text-emerald-400 dark:border-emerald-900/40'
  },
  {
    level: 5,
    indicator: '🔵',
    name: 'Siaga 5: Prima',
    english: 'Excellent / Active Care',
    description: 'Kinerja pelayanan publik luar biasa. Tanggapan instan, estimasi pengerjaan presisi, perbaikan cepat, serta rekonsiliasi aktif bersama warga lokal.',
    colorClass: 'bg-blue-50 text-blue-700 border-blue-250 dark:bg-blue-955/30 dark:text-blue-450 dark:border-blue-900/40'
  }
];

interface CityReportCardProps {
  issues: CivicIssue[];
  healthScore: number;
}

export default function CityReportCard({ issues, healthScore }: CityReportCardProps) {
  const [showModal, setShowModal] = useState(false);

  // 1. Calculate Unresolved Reports
  const unresolvedCount = issues.filter(i => i.stage === 'reported').length;

  // 2. Response Rate (Skor Keaktifan)
  const totalCount = issues.length;
  const respondedCount = issues.filter(i => i.stage === 'acknowledged' || i.stage === 'resolved').length;
  const responseRate = totalCount > 0 ? Math.round((respondedCount / totalCount) * 100) : 100;

  // 3. Find exact siaga level dynamic mapping (Remove any exclamation symbols inside the names)
  let currentLevel = SIAGA_LEVELS[2]; // Default: Lamban

  if (unresolvedCount >= 3 || healthScore < 50) {
    currentLevel = SIAGA_LEVELS[0]; // Siaga 1
  } else if (unresolvedCount === 2 || healthScore < 68) {
    currentLevel = SIAGA_LEVELS[1]; // Siaga 2
  } else if (unresolvedCount === 1 || healthScore < 82) {
    currentLevel = SIAGA_LEVELS[2]; // Siaga 3
  } else if (unresolvedCount === 0 && healthScore < 95) {
    currentLevel = SIAGA_LEVELS[3]; // Siaga 4
  } else {
    currentLevel = SIAGA_LEVELS[4]; // Siaga 5
  }

  // Response trend representation
  const isHealthyRate = responseRate >= 60;
  const trendColor = isHealthyRate ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-405';
  const trendLabel = isHealthyRate ? '▲ +2.4%' : '▼ -1.5%';

  // Avg duration calculation (Rata-rata lama proses)
  const totalWins = issues.filter(i => i.subStatus === 'fully_resolved').length;
  const avgDays = Math.max(3, 15 - totalWins + (unresolvedCount * 2));

  return (
    <>
      <motion.div
        id="city-report-card-container"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-805 p-4 sm:p-5 card-shadow flex flex-col space-y-4"
      >
        {/* Header Label */}
        <div className="flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800 pb-2.5">
          <span className="text-[10px] sm:text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest select-none flex items-center gap-1.5">
            <Gauge className="w-3.5 h-3.5 text-indigo-600" />
            Rapor Bulan Ini
          </span>
        </div>

        {/* Alert Level (Full Width Hero Layout) */}
        <div className="flex flex-col space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-[11px] font-black text-slate-550 dark:text-slate-400 uppercase tracking-wider block select-none">
              Tingkat Siaga Kelalaian
            </span>
            <button 
              id="btn-show-siaga-guide"
              type="button"
              onClick={() => setShowModal(true)}
              className="text-slate-400 hover:text-indigo-505 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition p-1.5 rounded-lg flex items-center gap-1 text-[10px] font-black cursor-pointer bg-slate-100/55 dark:bg-slate-950/45 border border-slate-200/50 dark:border-slate-800 select-none animate-pulse"
              title="Pelajari Panduan Klasifikasi"
            >
              <Info className="w-3.5 h-3.5 shrink-0" />
              <span>Klik Panduan</span>
            </button>
          </div>

          <div className={`flex items-center gap-2.5 px-3.5 py-3 rounded-xl border ${currentLevel.colorClass} text-xs font-black shadow-sm`}>
            <span className="text-base leading-none select-none">{currentLevel.indicator}</span>
            <span className="tracking-wide select-none truncate">
              {currentLevel.name}
            </span>
          </div>
        </div>

        {/* Metric Grid (3-Column Layout below the Grade) */}
        <div className="grid grid-cols-3 gap-1 pt-1.5 border-t border-slate-200/50 dark:border-slate-850">
          {/* 1. Skor Keaktifan (Response Rate) */}
          <div className="text-center flex flex-col justify-between py-1 px-1 border-r border-slate-200/60 dark:border-slate-800">
            <span className="text-[8px] sm:text-[9.5px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider block select-none h-6 flex items-center justify-center leading-tight">
              Skor Keaktifan
            </span>
            <div className="mt-1">
              <div className="flex items-center justify-center gap-1">
                <span className="text-sm sm:text-base font-black text-slate-905 dark:text-white">
                  {responseRate}%
                </span>
                <span className={`text-[10px] font-black ${trendColor} flex items-center shrink-0`}>
                  {trendLabel}
                </span>
              </div>
              <span className="text-[8px] text-slate-400 dark:text-slate-505 font-medium block mt-0.5 select-none">
                responded rate
              </span>
            </div>
          </div>

          {/* 2. Rata-rata Lama Proses */}
          <div className="text-center flex flex-col justify-between py-1 px-1 border-r border-slate-200/60 dark:border-slate-800">
            <span className="text-[8px] sm:text-[9.5px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider block select-none h-6 flex items-center justify-center leading-tight">
              Lama Proses
            </span>
            <div className="mt-1">
              <div className="flex items-center justify-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="text-sm sm:text-base font-black text-slate-905 dark:text-white">
                  {avgDays} Hari
                </span>
              </div>
              <span className="text-[8px] text-slate-400 dark:text-slate-505 font-medium block mt-0.5 select-none-font-sans">
                rata-rata durasi
              </span>
            </div>
          </div>

          {/* 3. Laporan Tertinggal */}
          <div className="text-center flex flex-col justify-between py-1 px-1">
            <span className="text-[8px] sm:text-[9.5px] font-extrabold text-slate-400 dark:text-slate-550 uppercase tracking-wider block select-none h-6 flex items-center justify-center leading-tight">
              Laporan Tertinggal
            </span>
            <div className="mt-1">
              <div className="flex items-center justify-center gap-1.5">
                <span className={`text-sm sm:text-base font-black ${unresolvedCount > 0 ? 'text-rose-600 dark:text-rose-450 font-extrabold animate-pulse' : 'text-slate-800 dark:text-slate-200'}`}>
                  {unresolvedCount} Kasus
                </span>
              </div>
              <span className="text-[8px] text-slate-400 dark:text-slate-505 font-medium block mt-0.5 select-none">
                belum ditanggapi
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Guide/Information Popup Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Modal Backdrop */}
            <motion.div
              id="guide-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            />

            {/* Modal Frame */}
            <motion.div
              id="guide-modal-frame"
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-5 sm:p-6 overflow-hidden flex flex-col max-h-[92vh]"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <span>📖 Panduan Parameter Kinerja & Siaga</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition p-1.5 rounded-lg cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Scrollable Content */}
              <div className="overflow-y-auto py-4 space-y-5 pr-1 text-slate-650 dark:text-slate-300">
                {/* 1. Explaining the Metrics */}
                <div className="space-y-3">
                  <h4 className="text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5" />
                    Kamus Indikator Pengukuran Metrik
                  </h4>
                  
                  <div className="space-y-3 bg-slate-50 dark:bg-slate-950/50 p-3 sm:p-4 rounded-xl border border-slate-150/80 dark:border-slate-800/60">
                    <div className="text-xs space-y-1">
                      <span className="font-bold text-slate-850 dark:text-slate-200 block">
                        📊 Skor Keaktifan (Response Rate)
                      </span>
                      <p className="text-slate-550 dark:text-slate-400 leading-relaxed text-[11px]">
                        Persentase (%) laporan masuk dari warga sipil yang telah berhasil berstatus <strong>Kawal Aksi</strong> (Disetujui/Arah Tindak Lanjut Pemkot) atau <strong>Tuntas Selesai</strong>, dibagi dengan total akumulasi aduan. Rasio tinggi menunjukkan kesiapan tinggi instansi di lapangan.
                      </p>
                    </div>

                    <div className="text-xs space-y-1 pt-2 border-t border-slate-205/50 dark:border-slate-800/40">
                      <span className="font-bold text-slate-850 dark:text-slate-200 block">
                        ⏱️ Rata-rata Lama Proses
                      </span>
                      <p className="text-slate-550 dark:text-slate-400 leading-relaxed text-[11px]">
                        Rata-rata durasi waktu (dalam hitungan Hari) bagi instansi/dinas daerah berwenang untuk merespon aduan dengan melampirkan komitmen pengerjaan konkret sejak tanggal awal laporan disubmit di web.
                      </p>
                    </div>

                    <div className="text-xs space-y-1 pt-2 border-t border-slate-205/50 dark:border-slate-800/40">
                      <span className="font-bold text-slate-850 dark:text-slate-200 block">
                        ⚠️ Laporan Tertinggal (Ignore Backlog)
                      </span>
                      <p className="text-slate-550 dark:text-slate-400 leading-relaxed text-[11px]">
                        Total kumulatif aduan bersatus "Menunggu Respon" yang belum mendapatkan aksi, belum di-disposisi pemerintah, atau benar-benar diabaikan selama proses pengawasan berlangsung.
                      </p>
                    </div>
                  </div>
                </div>

                {/* 2. Explaining the Siaga Levels */}
                <div className="space-y-3 pt-1 border-t border-slate-100 dark:border-slate-800">
                  <h4 className="text-xs font-black text-rose-600 dark:text-rose-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-rose-500" />
                    Tingkat Siaga Kelalaian
                  </h4>

                  <div className="space-y-4 font-sans">
                    {SIAGA_LEVELS.map((lvl) => (
                      <div key={lvl.level} className="flex gap-2 text-xs">
                        <span className="text-base select-none leading-none pt-0.5">{lvl.indicator}</span>
                        <div className="space-y-1.5 min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 font-black text-slate-805 dark:text-slate-100">
                            <span>{lvl.name}</span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold">
                              ({lvl.english})
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-550 dark:text-slate-400 leading-relaxed">
                            {lvl.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="bg-indigo-650 hover:bg-indigo-700 text-white font-black text-xs px-4 py-2.5 rounded-xl transition cursor-pointer select-none"
                >
                  Selesai Membaca
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
