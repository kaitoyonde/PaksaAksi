/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { 
  MapPin, 
  ThumbsUp, 
  ExternalLink, 
  CheckCircle, 
  ChevronRight, 
  Twitter, 
  FileSignature, 
  Clock,
  ShieldCheck,
  CheckCircle2,
  X,
  Bell
} from 'lucide-react';
import { CivicIssue } from '../types';
import { getRelativeTime, getPromiseCountdown } from '../utils';
import BeforeAfterSlider from './BeforeAfterSlider';

interface CivicIssueCardProps {
  issue: CivicIssue;
  onVerify: (id: string) => void;
  onToggleFollow?: (id: string) => void;
  onOpenAddGov: (issue: CivicIssue) => void;
  onOpenResolve: (issue: CivicIssue) => void;
  onVoteResolution: (id: string, vote: 'yes' | 'no') => void;
  onOpenMap: (issue: CivicIssue) => void;
}

export default function CivicIssueCard({
  issue,
  onVerify,
  onToggleFollow,
  onOpenAddGov,
  onOpenResolve,
  onVoteResolution,
  onOpenMap,
}: CivicIssueCardProps) {
  const [showLinksModal, setShowLinksModal] = React.useState(false);

  // Compute stage and subStatus stylings
  const isReported = issue.stage === 'reported';
  const isAcknowledged = issue.stage === 'acknowledged';
  const isResolved = issue.stage === 'resolved';

  // Extract urls from government Promise
  const rawUrls = issue.governmentPromise?.tweetUrl || '';
  const urlsList = rawUrls
    .split(/[\s,;]+/)
    .map(url => url.trim())
    .filter(url => url.startsWith('http://') || url.startsWith('https://'));

  // Build OSM Static Map url
  const bboxPaddingLon = 0.003;
  const bboxPaddingLat = 0.0015;
  const lon = issue.longitude;
  const lat = issue.latitude;
  const osmEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${lon - bboxPaddingLon}%2C${lat - bboxPaddingLat}%2C${lon + bboxPaddingLon}%2C${lat + bboxPaddingLat}&layer=mapnik&marker=${lat}%2C${lon}`;

  // Get countdown label if Gov Promise exists
  const countdown = issue.governmentPromise ? getPromiseCountdown(issue.governmentPromise.promisedDate) : null;

  return (
    <motion.div
      layoutId={`card-${issue.id}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="relative bg-white dark:bg-slate-900 rounded-2xl card-shadow border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col"
    >
      {/* 1. Header Toolbar (Title on mobile, Reporter & Badges on desktop) */}
      <div className="border-b border-slate-50 dark:border-slate-800/50 bg-slate-50/40 dark:bg-slate-900/40 select-none">
        {/* Desktop Header Content (Reporter Info + Badge Engine) */}
        <div className="hidden sm:flex items-center justify-between w-full px-6 py-4">
          <div className="flex items-center gap-3">
            <img
              src={issue.avatarUrl}
              alt={issue.reporterName}
              className="w-8 h-8 rounded-full object-cover ring-2 ring-slate-150 dark:ring-slate-855"
            />
            <div>
              <div className="text-xs font-bold text-slate-805 dark:text-slate-100 flex items-center gap-1">
                <span>{issue.reporterName}</span>
                <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 px-1.5 py-0.2 rounded font-extrabold uppercase tracking-wide">
                  Pelapor
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-semibold">{getRelativeTime(issue.timestamp)}</p>
            </div>
          </div>

          {/* Dynamic Badge Engine */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-slate-400 select-none">
              Jarak {issue.distanceMetres}m
            </span>
            <div className="flex items-center">
              {isReported && (
                <span className="px-3 py-1 flex items-center gap-1.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider status-orange">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
                  {issue.subStatus === 'pending_verification' ? 'Belum Tervalidasi' : 'Aktif'}
                </span>
              )}
              {isAcknowledged && (
                <span className="px-3 py-1 flex items-center gap-1.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider status-blue">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  Dinas
                </span>
              )}
              {isResolved && (
                <span className="px-3 py-1 flex items-center gap-1.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider status-green">
                  <span className={`w-1.5 h-1.5 rounded-full bg-emerald-500 ${issue.subStatus === 'pending_confirmation' ? 'animate-ping' : ''}`} />
                  {issue.subStatus === 'pending_confirmation' ? 'Verifikasi' : 'Tuntas'}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Header: Title ONLY */}
        <div className="sm:hidden px-3.5 py-3">
          <h2 className="font-extrabold text-slate-900 dark:text-slate-50 text-sm leading-snug">
            {issue.title}
          </h2>
        </div>
      </div>

      {/* 2. Visual Media Stage (Before & After comparison or Main photo) */}
      <div className="relative group">
        {isResolved && issue.resolutionData ? (
          <div className="p-3 sm:p-4 bg-slate-50 dark:bg-slate-950/40 relative">
            <BeforeAfterSlider 
              beforeImage={issue.resolutionData.beforeImageUrl}
              afterImage={issue.resolutionData.afterImageUrl}
            />
          </div>
        ) : (
          <div className="w-full h-52 sm:h-80 overflow-hidden relative">
            <img
              src={issue.imageUrl}
              alt={issue.title}
              className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500 ease-in-out pointer-events-none"
              referrerPolicy="no-referrer"
            />
            {/* Dynamic Status Tag Overlay (replacing the category tag overlay) */}
            {isReported && (
              <span className="absolute top-3 left-3 sm:top-4 sm:left-4 inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-600 border border-white/20 text-white text-[10px] sm:text-xs font-black rounded-xl shadow-md uppercase tracking-wider backdrop-blur-xs select-none z-10">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                {issue.subStatus === 'pending_verification' ? 'Laporan' : 'Aktif'}
              </span>
            )}
            {isAcknowledged && (
              <span className="absolute top-3 left-3 sm:top-4 sm:left-4 inline-flex items-center gap-1.5 px-2.5 py-1 bg-blue-600 border border-white/20 text-white text-[10px] sm:text-xs font-black rounded-xl shadow-md uppercase tracking-wider backdrop-blur-xs select-none z-10">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                Dinas
              </span>
            )}
            {isResolved && (
              <span className="absolute top-3 left-3 sm:top-4 sm:left-4 inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-600 border border-white/20 text-white text-[10px] sm:text-xs font-black rounded-xl shadow-md uppercase tracking-wider backdrop-blur-xs select-none z-10">
                <span className={`w-1.5 h-1.5 rounded-full bg-white ${issue.subStatus === 'pending_confirmation' ? 'animate-ping' : ''}`} />
                {issue.subStatus === 'pending_confirmation' ? 'Verifikasi' : 'Tuntas'}
              </span>
            )}
          </div>
        )}
      </div>

      {/* 3. Core Text Information */}
      <div className="p-3.5 sm:p-6 flex-1 flex flex-col space-y-3 sm:space-y-4">
        {/* Mobile View: Reporter Info & Dynamic Badge Engine placed after image (where title originally was) */}
        <div className="sm:hidden flex items-center justify-between w-full pb-3 border-b border-slate-100 dark:border-slate-800/60 select-none">
          <div className="flex items-center gap-2.5">
            <img
              src={issue.avatarUrl}
              alt={issue.reporterName}
              className="w-7.5 h-7.5 rounded-full object-cover ring-2 ring-slate-150 dark:ring-slate-855"
            />
            <div>
              <div className="text-[11px] font-bold text-slate-805 dark:text-slate-100 flex items-center gap-1">
                <span>{issue.reporterName}</span>
                <span className="text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-500 px-1.5 py-0.2 rounded font-extrabold uppercase tracking-wide">
                  Pelapor
                </span>
              </div>
              <p className="text-[9px] text-slate-400 font-semibold">{getRelativeTime(issue.timestamp)}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[9px] font-bold text-slate-400 select-none bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-200/60 dark:border-slate-700/60">
              Jarak {issue.distanceMetres}m
            </span>
          </div>
        </div>

        <div>
          <h2 className="hidden sm:block font-extrabold text-slate-900 dark:text-slate-50 text-base sm:text-lg line-clamp-2 leading-snug">
            {issue.title}
          </h2>
          <p className="hidden sm:block text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-2 font-medium leading-relaxed">
            {issue.description}
          </p>
        </div>

        {/* 4. Geography Indicator Block (Location name + Static Map Embed) */}
        <div className="bg-slate-50 dark:bg-slate-950/40 rounded-2xl p-3 sm:p-4 border border-slate-100 dark:border-slate-800/60 space-y-3">
          <button
            type="button"
            onClick={() => onOpenMap(issue)}
            className="w-full text-left flex items-start gap-2.5 p-2 -m-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/60 transition group cursor-pointer focus:outline-hidden focus:ring-1 focus:ring-indigo-500/30"
            title="Klik untuk membuka peta interaktif"
          >
            <MapPin className="w-4 h-4 text-rose-500 shrink-0 mt-0.5 group-hover:scale-110 transition-transform duration-200" />
            <div className="flex-1 min-w-0">
              <span className="text-xs text-slate-705 dark:text-slate-300 font-bold leading-tight group-hover:text-indigo-600 dark:group-hover:text-indigo-400 group-hover:underline decoration-indigo-400 decoration-1 underline-offset-2 transition-colors block">
                {issue.locationName}
              </span>
              <span className="text-[10px] text-slate-400 font-semibold group-hover:text-indigo-500 dark:group-hover:text-indigo-450 transition-colors flex items-center gap-0.5 mt-0.5 select-none">
                Lihat di Peta Interaktif
                <ExternalLink className="w-2.5 h-2.5" />
              </span>
            </div>
          </button>

          {/* OSM styled iframe acting as a beautiful miniature preview */}
          <div 
            onClick={() => onOpenMap(issue)}
            className="hidden sm:block w-full h-36 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden relative shadow-inner group/map cursor-pointer select-none"
          >
            <iframe
              src={osmEmbedUrl}
              className="w-full h-full border-0 pointer-events-none select-none grayscale dark:invert dark:hue-rotate-180"
              title={`Akses peta untuk ${issue.title}`}
            />
            {/* Click to expand map hover card */}
            <div className="absolute inset-0 bg-slate-900/30 group-hover/map:bg-blue-900/40 transition-colors flex items-center justify-center gap-2">
              <span className="bg-white/95 dark:bg-slate-900/95 text-slate-805 dark:text-white font-bold text-[10px] tracking-wider uppercase px-4 py-2 rounded-xl border border-slate-205 shadow-md group-hover/map:scale-105 transition-transform flex items-center gap-1.5 select-none animate-fadeIn">
                <MapPin className="w-3.5 h-3.5 text-blue-600 animate-bounce" />
                Buka Peta Interaktif
              </span>
            </div>
          </div>
        </div>

        {/* 5. Bureaucratic Government Promise Section (Visible in Stage 2 & 3 if present) */}
        {issue.governmentPromise && (
          <div className="border border-indigo-100/80 dark:border-indigo-950/40 bg-indigo-50/30 dark:bg-indigo-950/5 rounded-xl p-3.5 space-y-2.5 animate-fadeIn font-sans">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider flex items-center gap-1 select-none">
                <Clock className="w-3.5 h-3.5 text-indigo-550" />
                Janji Penuntasan Resmi
              </span>
              {issue.governmentPromise.tweetUrl && (
                <button 
                  type="button"
                  onClick={() => setShowLinksModal(true)}
                  className="text-indigo-600 dark:text-indigo-400 hover:underline font-extrabold flex items-center gap-1 select-none text-[9px] uppercase tracking-wider cursor-pointer"
                >
                  Tinjau Tautan/Surat
                  <ExternalLink className="w-2.5 h-2.5" />
                </button>
              )}
            </div>

            <div className="space-y-1.5 text-slate-800 dark:text-slate-200">
              <span className="text-xs font-black select-text">
                {issue.governmentPromise.sourceName}
              </span>
              
              {issue.governmentPromise.notes && (
                <p className="text-xs text-slate-700 dark:text-slate-405 leading-relaxed font-bold">
                  "{issue.governmentPromise.notes}"
                </p>
              )}
            </div>
          </div>
        )}

        {/* 6. Active Community Resolution Notes (Visible in Stage 3 [RESOLVED] Fully resolved) */}
        {isResolved && issue.subStatus === 'fully_resolved' && issue.resolutionData && (
          <div className="border border-slate-200 dark:border-slate-800 bg-[#D1FAE5]/20 dark:bg-emerald-950/10 rounded-xl p-5 space-y-2.5 font-sans animate-fadeIn">
            <span className="text-[10px] font-extrabold text-emerald-800 dark:text-emerald-450 uppercase tracking-widest flex items-center gap-1.5 select-none">
              <CheckCircle className="w-4 h-4 text-emerald-600" />
              Hasil Audit Verifikasi Warga
            </span>
            <p className="text-xs text-slate-700 dark:text-slate-405 leading-relaxed font-bold">
              "{issue.resolutionData.notes}"
            </p>
          </div>
        )}
      </div>

      {/* 7. Bottom Dynamic Actions Bar Drawer (Ikut Kawal Action Panel + State-Trigger Action Controls) */}
      <div className="px-3.5 py-3 border-t border-slate-50 dark:border-slate-830 bg-slate-50/50 dark:bg-slate-900/40 flex flex-col sm:flex-row gap-3 items-center justify-between select-none">
        
        {/* Left: Verifications ("Ikut Kawal" or "Ikut Melaporkan") button with joined count */}
        {issue.subStatus !== 'fully_resolved' ? (
          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            {isReported && issue.subStatus === 'pending_verification' ? (
              <>
                {/* Button 1: Ikut Mengawal (Notification update subscription) */}
                <button
                  type="button"
                  onClick={() => onToggleFollow?.(issue.id)}
                  className={`px-3.5 py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer w-full sm:w-auto border
                    ${issue.followedByMe 
                      ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border-blue-200' 
                      : 'bg-white dark:bg-slate-850 hover:bg-slate-100 text-slate-750 dark:text-slate-200 border-slate-200 hover:scale-101'
                    }`}
                >
                  <Bell className={`w-3.5 h-3.5 ${issue.followedByMe ? 'fill-current' : ''}`} />
                  <span>
                    {issue.followedByMe ? "Sudah Mengawal" : "Ikut Mengawal"}
                  </span>
                </button>

                {/* Button 2: Ikut Laporkan (Core validation counts) */}
                <button
                  type="button"
                  onClick={() => onVerify(issue.id)}
                  disabled={issue.verifiedByMe}
                  className={`px-3.5 py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer w-full sm:w-auto border
                    ${issue.verifiedByMe 
                      ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border-blue-250 cursor-not-allowed opacity-90' 
                      : 'bg-amber-500 hover:bg-amber-600 text-white border-amber-500 hover:scale-101 hover:-translate-y-0.5'
                    }`}
                >
                  <ThumbsUp className={`w-3.5 h-3.5 ${issue.verifiedByMe ? 'fill-current' : ''}`} />
                  <span>
                    {issue.verifiedByMe ? "Sudah Ikut Melaporkan" : "Ikut Laporkan"}
                    <span className={`ml-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                      issue.verifiedByMe 
                        ? 'bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300' 
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {issue.verificationsCount}/3
                    </span>
                  </span>
                </button>
              </>
            ) : (
              /* Other stages: Standard Single Kawal Button */
              <button
                type="button"
                onClick={() => onVerify(issue.id)}
                className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer w-full sm:w-auto border
                  ${issue.verifiedByMe 
                    ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border-blue-200' 
                    : 'bg-white dark:bg-slate-850 hover:bg-slate-100 text-slate-750 dark:text-slate-200 border-slate-200 hover:scale-101'
                  }`}
              >
                <ThumbsUp className={`w-3.5 h-3.5 ${issue.verifiedByMe ? 'fill-current' : ''}`} />
                <span>
                  {issue.verifiedByMe ? "Sudah Mengawal" : "Ikut Kawal"}
                  <span className={`ml-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                    issue.verifiedByMe 
                      ? 'bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300' 
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                  }`}>
                    {issue.verificationsCount}
                  </span>
                </span>
              </button>
            )}
          </div>
        ) : (
          <div className="hidden sm:block" />
        )}

        {/* Right: State Action button triggers based on state machine */}
        <div className="w-full sm:w-auto flex justify-end">
          {/* Transition 2: Blue Acknowledged -> Green Resolved (Pending) */}
          {isAcknowledged && (
            <button
              onClick={() => onOpenResolve(issue)}
              className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 hover:shadow-md text-white font-extrabold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer hover:-translate-y-0.5 animate-fadeIn"
            >
              <CheckCircle className="w-4 h-4" />
              <span>Laporkan Telah Selesai</span>
            </button>
          )}

          {/* Verification Voting: Green Resolved (Pending Confirmation) -> Green Fully Resolved WIN OR Orange validated */}
          {isResolved && issue.subStatus === 'pending_confirmation' && issue.resolutionData && (
            <div className="w-full flex flex-col gap-1.5 items-end">
              <span className="text-[10px] font-extrabold text-blue-600 dark:text-blue-400 tracking-wider text-right uppercase block select-none">
                Apakah perbaikan sudah benar tuntas?
              </span>
              <div className="flex gap-2 w-full sm:w-auto">
                <button
                  onClick={() => onVoteResolution(issue.id, 'yes')}
                  disabled={issue.resolutionData.userVoted !== undefined}
                  className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer border
                    ${issue.resolutionData.userVoted === 'yes'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                      : 'bg-white text-emerald-600 hover:bg-emerald-50 border-emerald-200'
                    }`}
                >
                  <CheckCircle2 className="w-4 h-4 fill-emerald-50" />
                  <span>Ya, Sudah Beres!</span>
                </button>
                <button
                  onClick={() => onVoteResolution(issue.id, 'no')}
                  disabled={issue.resolutionData.userVoted !== undefined}
                  className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer border
                    ${issue.resolutionData.userVoted === 'no'
                      ? 'bg-rose-50 text-rose-800 border-rose-300'
                      : 'bg-white text-rose-600 hover:bg-rose-50 border-rose-200'
                    }`}
                >
                  <X className="w-4 h-4" />
                  <span>Belum, Masih Rusak</span>
                </button>
              </div>
            </div>
          )}

          {/* Action Complete: Fully Green resolved win */}
          {isResolved && issue.subStatus === 'fully_resolved' && (
            <div className="flex items-center gap-1.5 text-xs px-3.5 py-1.5 rounded-xl select-none font-bold status-green">
              <ShieldCheck className="w-4.5 h-4.5 text-emerald-600" />
              <span>Terverifikasi Selesai</span>
            </div>
          )}
        </div>
      </div>

      {showLinksModal && urlsList.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs"
            onClick={() => setShowLinksModal(false)}
          />
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative bg-white dark:bg-slate-900 rounded-2.2xl p-5 max-w-sm w-full border border-slate-100 dark:border-slate-800 shadow-xl z-10 flex flex-col space-y-4"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">
                Daftar Tautan Janji Resmi
              </h4>
              <button
                onClick={() => setShowLinksModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <p className="text-xs text-slate-500 font-semibold select-none leading-relaxed">
              Berikut adalah dokumen pendukung atau postingan resmi dari {issue.governmentPromise?.sourceName}:
            </p>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {urlsList.map((url, idx) => {
                let domainName = 'Tautan Dokumen / Postingan';
                try {
                  const urlObj = new URL(url);
                  domainName = urlObj.hostname.replace('www.', '');
                } catch (e) {}
                
                return (
                  <a
                    key={idx}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between p-3 rounded-xl border border-slate-150 dark:border-slate-800 bg-slate-50/50 hover:bg-indigo-50/10 dark:hover:bg-indigo-950/20 text-xs text-indigo-650 dark:text-indigo-400 hover:text-indigo-750 font-bold transition group"
                  >
                    <span className="truncate max-w-[200px]" title={url}>
                      {idx + 1}. {domainName}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 transition-colors" />
                  </a>
                );
              })}
            </div>
            
            <button
              onClick={() => setShowLinksModal(false)}
              className="w-full py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-350 text-xs font-bold rounded-xl transition cursor-pointer"
            >
              Tutup
            </button>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
