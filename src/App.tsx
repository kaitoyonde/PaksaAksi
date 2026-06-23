/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  MapPin, 
  Search, 
  TrendingUp, 
  CheckCircle, 
  Clock, 
  ThumbsUp, 
  Award, 
  ChevronRight, 
  Sparkles, 
  Compass, 
  BadgeAlert,
  Info,
  Phone,
  BarChart3,
  Users,
  Camera,
  Shield,
  Check,
  X,
  FileSpreadsheet,
  Lock,
  Unlock,
  AlertTriangle,
  Settings,
  LogOut
} from 'lucide-react';
import { CivicIssue } from './types';
import { INITIAL_ISSUES } from './mockData';
import CivicIssueCard from './components/CivicIssueCard';
import MapModal from './components/MapModal';
import NewReportModal from './components/NewReportModal';
import AddGovResponseModal from './components/AddGovResponseModal';
import AddResolutionModal from './components/AddResolutionModal';
import CameraAppModal from './components/CameraAppModal';
import AdminLogin from './components/AdminLogin';
import CityReportCard from './components/CityReportCard';
import * as issueService from './api/issueService';
import * as adminService from './api/adminService';

interface CivicWatchToast {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warning';
}

const DISTRICT_PRESETS = [
  { name: 'Kecamatan Bogor Utara, Bogor Kota', code: 'bogor_utara', province: 'Jawa Barat', city: 'Bogor Kota', district: 'Bogor Utara' },
  { name: 'Kecamatan Bogor Timur, Bogor Kota', code: 'bogor_timur', province: 'Jawa Barat', city: 'Bogor Kota', district: 'Bogor Timur' },
  { name: 'Kecamatan Bogor Tengah, Bogor Kota', code: 'bogor_tengah', province: 'Jawa Barat', city: 'Bogor Kota', district: 'Bogor Tengah' },
  { name: 'Kecamatan Bogor Barat, Bogor Kota', code: 'bogor_barat', province: 'Jawa Barat', city: 'Bogor Kota', district: 'Bogor Barat' },
  { name: 'Kecamatan Bogor Selatan, Bogor Kota', code: 'bogor_selatan', province: 'Jawa Barat', city: 'Bogor Kota', district: 'Bogor Selatan' },
  { name: 'Kecamatan Tanah Sareal, Bogor Kota', code: 'bogor_tanah_sareal', province: 'Jawa Barat', city: 'Bogor Kota', district: 'Tanah Sareal' }
];

export default function App() {
  // --- Persistent Storage ---
  const [issues, setIssues] = useState<CivicIssue[]>(() => {
    try {
      const saved = localStorage.getItem('civicwatch_issues_v2');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed loading localStorage state:', e);
    }
    return INITIAL_ISSUES;
  });

  useEffect(() => {
    localStorage.setItem('civicwatch_issues_v2', JSON.stringify(issues));
  }, [issues]);

  // --- Admin/Moderator State ---
  const [publishThreshold, setPublishThreshold] = useState<number>(() => {
    const saved = localStorage.getItem('civicwatch_threshold');
    return saved ? parseInt(saved, 10) : 5;
  });

  const saveThreshold = async (newVal: number) => {
    try {
      const val = await adminService.saveThreshold(newVal);
      setPublishThreshold(val);
    } catch (e: any) {
      addToast(`Gagal menyimpan konfigurasi: ${e.message}`, "warning");
    }
  };

  const [moderators, setModerators] = useState(() => {
    const saved = localStorage.getItem('civicwatch_moderators');
    if (saved) return JSON.parse(saved);
    return [
      { id: 'mod-1', name: 'Kang Dani', district: 'Bogor Tengah', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100', role: 'Moderator Daerah' },
      { id: 'mod-2', name: 'Teh Laras', district: 'Bogor Timur', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100', role: 'Moderator Daerah' },
      { id: 'mod-3', name: 'Asep Sentinel', district: 'Bogor Utara', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=100', role: 'Moderator Daerah' },
      { id: 'mod-4', name: 'Pak Bambang', district: 'Bogor Barat', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=100', role: 'Moderator Daerah' },
      { id: 'mod-5', name: 'Bu Endang', district: 'Bogor Selatan', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=100', role: 'Moderator Daerah' },
      { id: 'mod-6', name: 'Suryana', district: 'Tanah Sareal', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=100', role: 'Moderator Daerah' },
    ];
  });

  const saveModerators = async (newMods: any) => {
    try {
      const mods = await adminService.saveModerators(newMods);
      setModerators(mods);
    } catch (e: any) {
      addToast(`Gagal memperbarui moderator: ${e.message}`, "warning");
    }
  };

  const [blockedUserIds, setBlockedUserIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('civicwatch_blocked_users');
    return saved ? JSON.parse(saved) : [];
  });

  const blockUser = async (userId: string) => {
    if (!userId) return;
    try {
      const { blockedList, purgedIssuesCount } = await adminService.blockUser(userId);
      setBlockedUserIds(blockedList);
      // Purge bad actor's reports from the UI immediately
      setIssues(prev => prev.filter(iss => iss.reporterUserId !== userId));
      addToast(`ID Pengguna ${userId} berhasil diblokir secara permanen dari sistem! ${purgedIssuesCount} laporan pelanggar telah dihapus.`, "warning");
    } catch (e: any) {
      addToast(`Gagal memblokir pengguna: ${e.message}`, "warning");
    }
  };

  // --- Simulated Authentication login switcher ---
  const [appView, setAppView] = useState<'citizen' | 'admin_login' | 'admin_dashboard'>('citizen');
  const [loggedInUser, setLoggedInUser] = useState<{ id: string; name: string; district: string | null; role: 'admin' | 'moderator' | 'citizen'; avatar: string }>({
    id: 'citizen',
    name: 'Warga Mandiri',
    district: null,
    role: 'citizen',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'
  });

  // --- Backdoor URL router for admins/moderators ---
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const viewParam = params.get('view') || params.get('admin');
    const isLocalhostAdmin = window.location.hostname.includes('admin') || window.location.hostname.includes('petugas');
    
    if (viewParam === 'admin' || viewParam === 'petugas' || isLocalhostAdmin) {
      setAppView('admin_dashboard');
      setLoggedInUser({
        id: 'admin-super',
        name: 'Super Admin',
        district: null,
        role: 'admin',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=100'
      });
      addToast("Selamat datang kembali, Petugas. Sesi Admin Aktif secara manual.", "success");
    } else if (viewParam === 'login') {
      setAppView('admin_login');
      addToast("Menuju portal login petugas.", "info");
    }
  }, []);

  const [isDashboardActive, setIsDashboardActive] = useState(false);
  const [adminTab, setAdminTab] = useState<'config' | 'delegation' | 'pending' | 'proofs' | 'export'>('pending');

  // --- Active Session States ---
  const [toasts, setToasts] = useState<CivicWatchToast[]>([]);
  const [activeTab, setActiveTab] = useState<'near_me' | 'trending' | 'pending_verification' | 'promises' | 'resolved'>('near_me');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentDistrict, setCurrentDistrict] = useState(DISTRICT_PRESETS[0].name);
  const [showDistrictSelector, setShowDistrictSelector] = useState(false);
  const [highlightedCardId, setHighlightedCardId] = useState<string | null>(null);

  // --- Interactive Side Poll State saved in Local Storage ---
  const [pollVotes, setPollVotes] = useState<{ [key: string]: number }>(() => {
    try {
      const saved = localStorage.getItem('civicwatch_poll_votes');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return { road: 38, sanitation: 19, lighting: 29 };
  });

  const [hasVotedPoll, setHasVotedPoll] = useState<string | null>(() => {
    return localStorage.getItem('civicwatch_poll_voted');
  });

  const handleVotePoll = (key: string) => {
    if (hasVotedPoll) return;
    const newVotes = { ...pollVotes, [key]: pollVotes[key] + 1 };
    setPollVotes(newVotes);
    setHasVotedPoll(key);
    localStorage.setItem('civicwatch_poll_votes', JSON.stringify(newVotes));
    localStorage.setItem('civicwatch_poll_voted', key);
    addToast("Aspirasi Anda berhasil masuk indeks prioritas pembangunan daerah!", "success");
  };

  // --- Modal Open States ---
  const [selectedMapIssue, setSelectedMapIssue] = useState<CivicIssue | null>(null);
  const [isNewReportOpen, setIsNewReportOpen] = useState(false);
  const [addGovResponseIssue, setAddGovResponseIssue] = useState<CivicIssue | null>(null);
  const [addResolutionIssue, setAddResolutionIssue] = useState<CivicIssue | null>(null);
  const [isMainCameraOpen, setIsMainCameraOpen] = useState(false);

  // --- Notification Service ---
  const addToast = (message: string, type: 'info' | 'success' | 'warning' = 'info') => {
    const newToast: CivicWatchToast = {
      id: `toast-${Date.now()}-${Math.random()}`,
      message,
      type
    };
    setToasts(prev => [...prev, newToast]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Auto-expire toast notices
  useEffect(() => {
    if (toasts.length > 0) {
      const timer = setTimeout(() => {
        removeToast(toasts[0].id);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toasts]);

  // --- Map coordinates focusing triggers ---
  const handleFocusOnFeed = (id: string) => {
    setHighlightedCardId(id);
    setIsDashboardActive(false); // Shunt user automatically to feed
    addToast("Kamera dinavigasikan pada kartu laporan pilihan.", "info");
    
    setTimeout(() => {
      const elem = document.getElementById(`card-${id}`);
      if (elem) {
        elem.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 150);

    // Timeout highlight flare removal
    setTimeout(() => {
      setHighlightedCardId(null);
    }, 3000);
  };

  // --- Interactive State Machine actions ---

  // Action 1: Me Too/Upvote verifications (Orange Validation / Threshold Checks)
  const handleVerify = async (id: string) => {
    try {
      const { issue: updated, currentThreshold } = await issueService.verifyIssue(id);
      setIssues(prev => prev.map(issue => (issue.id === id ? updated : issue)));
      if (updated.verifiedByMe) {
        if (updated.stage === 'reported' && updated.subStatus === 'validated') {
          addToast(`Dukungan gotong-royong mencapai ${currentThreshold} warga! Laporan resmi TERPUBLIKASI.`, "success");
        } else {
          addToast(`Dukungan dicatat (${updated.verificationsCount} dukungan saat ini).`, "info");
        }
      }
    } catch (e: any) {
      addToast(e.message || "Gagal mencatat dukungan.", "warning");
    }
  };

  // Action 1.5: Toggle following status
  const handleToggleFollow = async (id: string) => {
    try {
      const updated = await issueService.toggleFollowIssue(id);
      setIssues(prev => prev.map(issue => (issue.id === id ? updated : issue)));
      if (updated.followedByMe) {
        addToast("Kawal diaktifkan! Anda akan mendapatkan notifikasi perkembangan terbaru laporan ini.", "success");
      } else {
        addToast("Batal mengawal laporan.", "info");
      }
    } catch (e: any) {
      addToast(e.message || "Gagal mengubah status kawal.", "warning");
    }
  };

  // Action 2: Public records official Gov Promise (Awaiting Moderator/Admin Approval)
  const handleAddGovResponse = async (promiseData: any) => {
    if (!addGovResponseIssue) return;
    try {
      const updated = await issueService.addGovResponse(addGovResponseIssue.id, promiseData);
      setIssues(prev => prev.map(issue => (issue.id === addGovResponseIssue.id ? updated : issue)));
      addToast(`Bukti tanggapan dinas diajukan! Menunggu peninjauan moderator daerah.`, "info");
    } catch (e: any) {
      addToast(`Gagal menambahkan tanggapan: ${e.message}`, "warning");
    }
    setAddGovResponseIssue(null);
  };

  // Action 2.5: Approve Gov Promise (Admin Action / Orange -> Blue Transition)
  const handleApproveGovPromise = async (id: string) => {
    try {
      const updated = await adminService.approveGovPromise(id);
      setIssues(prev => prev.map(issue => (issue.id === id ? updated : issue)));
      addToast(`Janji perbaikan keluhan DISETUJUI oleh moderator. Countdown janji dinas aktif!`, "success");
    } catch (e: any) {
      addToast(`Gagal menyetujui janji: ${e.message}`, "warning");
    }
  };

  // Action 2.6: Reject Gov Promise (Admin Action / Wipes bad submission)
  const handleRejectGovPromise = async (id: string) => {
    try {
      const updated = await adminService.rejectGovPromise(id);
      setIssues(prev => prev.map(issue => (issue.id === id ? updated : issue)));
      addToast(`Bukti postingan instansi ditolak oleh moderator karena tidak valid.`, "warning");
    } catch (e: any) {
      addToast(`Gagal menolak janji: ${e.message}`, "warning");
    }
  };

  // Action 3: Public uploads "After Photo" of finish (Blue -> Resolved Pending Approval)
  const handleAddResolutionProof = async (resolutionData: any) => {
    if (!addResolutionIssue) return;
    try {
      const updated = await issueService.addResolutionProof(addResolutionIssue.id, resolutionData);
      setIssues(prev => prev.map(issue => (issue.id === addResolutionIssue.id ? updated : issue)));
      addToast("Bukti perbaikan tersimpan! Masuk antrean musyawarah & persetujuan warga/moderator.", "success");
    } catch (e: any) {
      addToast(`Gagal menambahkan bukti: ${e.message}`, "warning");
    }
    setAddResolutionIssue(null);
  };

  // Action 3.5: Approve Resolution Manually (Admin Action / Green Pending -> Fully Resolved)
  const handleApproveResolutionManually = async (id: string) => {
    try {
      const updated = await adminService.approveResolutionManually(id);
      setIssues(prev => prev.map(issue => (issue.id === id ? updated : issue)));
      addToast("Laporan dinyatakan TUNTAS oleh moderator setelah verifikasi tumpang tindih berkas.", "success");
    } catch (e: any) {
      addToast(`Gagal menyetujui penyelesaian: ${e.message}`, "warning");
    }
  };

  // Action 4: Community checks resolution and votes (Green Verified vs Back to Orange Validated)
  const handleVoteResolution = async (id: string, vote: 'yes' | 'no') => {
    try {
      const { issue: updated, reverted } = await issueService.voteResolution(id, vote);
      setIssues(prev => prev.map(issue => (issue.id === id ? updated : issue)));
      if (reverted) {
        addToast("Warga menyatakan perbaikan belum mantap sepenuhnya. Dialihkan kembali ke tahap validasi.", "warning");
      } else {
        const yesVotes = updated.resolutionData?.communityVotesYes || 0;
        const isFullyResolved = updated.subStatus === 'fully_resolved';
        if (isFullyResolved) {
          addToast("Dukungan penuh tercapai! Konsensus warga menetapkan status laporan ini TUNTAS SELESAI.", "success");
        } else {
          addToast(`Dukungan tuntas tercatat (${yesVotes}/3 suara penandatangan untuk penetapan tuntas).`, "success");
        }
      }
    } catch (e: any) {
      addToast(`Gagal mencatat dukungan: ${e.message}`, "warning");
    }
  };

  // Action 5: Submit a clean new neighborhood incident (Starts in Stage 0/1 Pending)
  const handleCreateReport = async (reportData: any) => {
    try {
      const reporterIpId = 'user-' + Math.random().toString(36).substring(2, 9);
      const newReport = await issueService.createIssue({
        ...reportData,
        reporterUserId: reporterIpId,
      });
      setIssues(prev => [newReport, ...prev]);
      addToast(`Aduan ditampung! Masuk antrean verifikasi (${publishThreshold} dukungan warga atau persetujuan admin untuk terbit).`, "success");
    } catch (e: any) {
      addToast(`Gagal membuat laporan: ${e.message}`, "warning");
    }
  };

  // Action 6: Approve report manually (Admin Pending Inbox)
  const handleApproveReport = async (id: string) => {
    try {
      const updated = await adminService.approveReport(id);
      setIssues(prev => prev.map(issue => (issue.id === id ? updated : issue)));
      addToast("Aduan disetujui! Laporan diterbitkan di feed publik dengan tanda divalidasi.", "success");
    } catch (e: any) {
      addToast(`Gagal menyetujui laporan: ${e.message}`, "warning");
    }
  };

  // Action 7: Reject / Delete report (Admin Pending Inbox)
  const handleRejectReport = async (id: string) => {
    try {
      await adminService.rejectReport(id);
      setIssues(prev => prev.filter(iss => iss.id !== id));
      addToast("Laporan aduan ditolak dan dihapus permanen dari arsip.", "warning");
    } catch (e: any) {
      addToast(`Gagal menolak laporan: ${e.message}`, "warning");
    }
  };

  // --- Filtering and Sorting Logic Engine ---
  const filteredAndSortedIssues = [...issues]
    .filter(issue => {
      // Hide blocked reporters
      if (blockedUserIds.includes(issue.reporterUserId || '')) return false;

      // Search Box filter
      const matchesSearch = 
        issue.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        issue.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        issue.locationName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        issue.category.toLowerCase().includes(searchQuery.toLowerCase());
      
      if (!matchesSearch) return false;

      // Filter tabs filter
      if (activeTab === 'pending_verification') {
        return issue.stage === 'pending' || (issue.stage === 'reported' && issue.subStatus === 'pending_verification');
      }
      
      // Other public tabs display only non-pending approved/N-verified reports
      if (issue.stage === 'pending' && !issue.isApprovedByAdmin && issue.verificationsCount < publishThreshold) {
        return false;
      }

      if (activeTab === 'unresolved') return issue.stage === 'reported';
      if (activeTab === 'promises') return issue.stage === 'acknowledged';
      if (activeTab === 'resolved') return issue.stage === 'resolved' && issue.subStatus === 'fully_resolved';
      
      return true; // "Terdekat" and "Sedang Hangat" read all approved cards but apply sorting
    })
    .sort((a, b) => {
      if (activeTab === 'near_me') {
        return a.distanceMetres - b.distanceMetres; // ascending by meters
      }
      if (activeTab === 'trending') {
        return b.verificationsCount - a.verificationsCount; // descending by votes
      }
      // Defaults to newest timestamp
      return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
    });

  // --- Stats Board summary logic ---
  const totalVerifiedWins = issues.filter(issue => issue.subStatus === 'fully_resolved').length;
  const activePromisesCheck = issues.filter(issue => issue.stage === 'acknowledged').length;
  const healthScore = Math.min(100, Math.round(70 + (totalVerifiedWins * 6) - (issues.filter(i => i.stage === 'reported').length * 2)));

  const currentPreset = DISTRICT_PRESETS.find(p => p.name === currentDistrict) || DISTRICT_PRESETS[0];

  // Simulate switching district center location
  const handleSwapDistrict = (preset: typeof DISTRICT_PRESETS[0]) => {
    setCurrentDistrict(preset.name);
    setShowDistrictSelector(false);
    
    // Simulate updating distance metring values on district switch!
    setIssues(prev => prev.map(issue => ({
      ...issue,
      distanceMetres: Math.floor(Math.random() * 1500) + 120
    })));
    
    addToast(`Wilayah berhasil digeser. Jarak relatif dihitung ulang untuk ${preset.district}`, "success");
  };

  // --- CSV Export Logic ---
  const handleExportCSV = () => {
    try {
      let csvContent = "data:text/csv;charset=utf-8,";
      csvContent += "ID,Judul,Kategori,Kecamatan,Pelapor,Waktu_Laporan,Status,Dukungan_Warga,Tanggapan_Dinas,Tanggal_Janji_Dinas\n";
      
      issues.forEach(issue => {
        const row = [
          issue.id,
          `"${issue.title.replace(/"/g, '""')}"`,
          issue.category,
          issue.district,
          issue.reporterName,
          issue.timestamp,
          issue.stage === 'resolved' ? (issue.subStatus === 'fully_resolved' ? 'Tuntas' : 'Menunggu_Sign_Off') : issue.stage,
          issue.verificationsCount,
          issue.governmentPromise ? `"${issue.governmentPromise.sourceName}"` : "Belum",
          issue.governmentPromise ? issue.governmentPromise.promisedDate : "-"
        ].join(",");
        csvContent += row + "\n";
      });

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `PaksaAksi_Bogor_Export_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      addToast("Database berhasil diekspor menjadi format .csv ke folder Downloads!", "success");
    } catch (err) {
      console.error(err);
      addToast("Gagal melakukan ekspor data CSV.", "warning");
    }
  };

  if (appView === 'admin_login') {
    return (
      <div className="min-h-screen bg-slate-900">
        <AdminLogin 
          moderators={moderators} 
          onBack={() => setAppView('citizen')} 
          onLoginSuccess={(user) => { 
            setLoggedInUser(user); 
            setAppView('admin_dashboard');
            setIsDashboardActive(true);
          }} 
          addToast={addToast} 
        />
        {/* Render Toast Container copy so toast is visible in Admin Login too */}
        <div id="civic-watch-toast-container" className="fixed bottom-6 right-6 z-50 flex flex-col gap-2.5 max-w-sm select-none">
          <AnimatePresence>
            {toasts.map((toast) => (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className={`p-4 rounded-2xl shadow-xl flex items-center justify-between gap-3 text-xs font-bold border max-w-xs
                  ${toast.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : ''}
                  ${toast.type === 'warning' ? 'bg-rose-50 text-rose-800 border-rose-205' : ''}
                  ${toast.type === 'info' ? 'bg-blue-50 text-blue-800 border-blue-200' : ''}
                `}
              >
                <span>{toast.message}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    );
  }

  if (appView === 'admin_dashboard') {
    return (
      <div className="min-h-screen bg-slate-900 border-t-4 border-indigo-500 text-slate-100 font-sans tracking-tight flex flex-col antialiased">
        {/* 1. Admin Top Header Bar */}
        <header className="sticky top-0 z-40 bg-slate-950/95 border-b border-slate-800 shrink-0 shadow-lg backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            
            {/* Logo Part */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-indigo-650/20 border border-indigo-500/30 flex items-center justify-center">
                <Shield className="w-4 h-4 text-indigo-450 animate-pulse" />
              </div>
              <h1 className="text-sm sm:text-base font-black text-white tracking-tight">
                PaksaAksi <span className="text-indigo-400">Bogor</span> <span className="text-[10px] ml-1 px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 font-bold tracking-widest border border-indigo-500/20 uppercase font-sans">Portal Pengawas</span>
              </h1>
            </div>

            {/* Quick Status Light */}
            <div className="hidden md:flex items-center gap-2 text-[10px] px-3 py-1.5 rounded-full bg-slate-900 font-extrabold text-indigo-300 tracking-wider uppercase border border-slate-800">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Sistem Monitoring Terpadu</span>
            </div>

            {/* Profile Avatar & Log Out */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="hidden sm:block text-right min-w-0">
                <p className="text-[11px] font-black leading-tight text-white">{loggedInUser.name}</p>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                  {loggedInUser.district ? `Sektor: ${loggedInUser.district}` : 'Super Admin Utama'}
                </p>
              </div>

              <img 
                src={loggedInUser.avatar} 
                className="w-10 h-10 rounded-xl object-cover border-2 border-indigo-505 shadow-inner shrink-0" 
                alt="" 
              />

              <div className="w-px h-6 bg-slate-800" />

              {/* Log Out Button */}
              <button
                onClick={() => {
                  setLoggedInUser({
                    id: 'citizen',
                    name: 'Warga Mandiri',
                    district: null,
                    role: 'citizen',
                    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'
                  });
                  setAppView('citizen');
                  setIsDashboardActive(false);
                  addToast("Keluar dari Sesi Supervisor. Kembali ke Mode Publik.", "info");
                }}
                className="flex items-center gap-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-900/40 hover:border-rose-700/80 font-black py-2 px-3.5 rounded-xl text-xs sm:text-[11.5px] transition duration-200 cursor-pointer select-none"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden xs:inline font-sans">Keluar Sesi</span>
              </button>
            </div>

          </div>
        </header>

        {/* 2. Main Workspace */}
        <main className="max-w-7xl w-full mx-auto px-4 md:px-6 py-8 flex-grow flex flex-col lg:flex-row gap-6 overflow-hidden">
          
          {/* Left Column Navigation Sidebar */}
          <aside className="w-full lg:w-72 shrink-0 space-y-4">
            
            {/* Session ID badge widget */}
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-3.5 shadow-xl relative overflow-hidden font-sans">
              <div className="absolute right-[-15px] top-[-15px] w-24 h-24 bg-indigo-500/5 rounded-full blur-xl" />
              
              <div className="flex items-center gap-2.5">
                <img src={loggedInUser.avatar} className="w-11 h-11 rounded-xl object-cover border border-slate-805" alt="" />
                <div className="min-w-0">
                  <span className="text-[9px] font-black bg-indigo-500/15 text-indigo-405 border border-indigo-500/10 rounded-md px-1.5 py-0.5 uppercase tracking-wider">SIPIL-CERTIFIED</span>
                  <p className="font-extrabold text-slate-205 text-xs sm:text-sm mt-0.5 truncate">{loggedInUser.name}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-850 space-y-2 text-[10px] font-bold text-slate-400">
                <div className="flex justify-between items-center bg-slate-900/55 p-2 rounded-xl">
                  <span>Sandi Login:</span>
                  <span className="font-mono text-slate-100 uppercase tracking-widest">{loggedInUser.id}</span>
                </div>
                <div className="flex justify-between items-center bg-slate-900/55 p-2 rounded-xl">
                  <span>Wewenang:</span>
                  <span className="text-emerald-400 uppercase tracking-wider">{loggedInUser.role === 'admin' ? 'Master Admin' : 'Moderator Sektoral'}</span>
                </div>
              </div>
            </div>

            {/* Menu navigation selections */}
            <div className="bg-slate-950 border border-slate-800 rounded-3xl p-4 space-y-2 shadow-xl">
              <span className="text-[9px] font-extrabold text-slate-500 uppercase tracking-widest block px-2 mb-2">Konsol Navigasi:</span>
              
              <div className="flex flex-col gap-1.5">
                {(['pending', 'proofs', 'delegation', 'config', 'export'] as const).map((tab) => {
                  const isCur = adminTab === tab;
                  return (
                    <button
                      key={tab}
                      onClick={() => setAdminTab(tab)}
                      className={`w-full text-left px-3.5 py-3 rounded-xl text-xs font-extrabold transition-all duration-150 cursor-pointer select-none flex items-center justify-between border
                        ${isCur
                          ? 'bg-indigo-650 border-indigo-550 text-white shadow-md shadow-indigo-600/10'
                          : 'bg-transparent border-transparent text-slate-400 hover:bg-slate-900 hover:text-white'
                        }`}
                    >
                      <span className="flex items-center gap-2.5">
                        {tab === 'pending' && <Clock className={`w-4 h-4 shrink-0 ${isCur ? 'text-white' : 'text-indigo-400'}`} />}
                        {tab === 'proofs' && <Search className={`w-4 h-4 shrink-0 ${isCur ? 'text-white' : 'text-[#10B981]'}`} />}
                        {tab === 'delegation' && <Users className={`w-4 h-4 shrink-0 ${isCur ? 'text-white' : 'text-blue-400'}`} />}
                        {tab === 'config' && <Settings className={`w-4 h-4 shrink-0 ${isCur ? 'text-white' : 'text-amber-400'}`} />}
                        {tab === 'export' && <FileSpreadsheet className={`w-4 h-4 shrink-0 ${isCur ? 'text-white' : 'text-rose-400'}`} />}
                        
                        <span>
                          {tab === 'pending' && "Antrean Laporan"}
                          {tab === 'proofs' && "Peninjauan Bukti"}
                          {tab === 'delegation' && "Sektor Kecamatan"}
                          {tab === 'config' && "Atur Batas (N)"}
                          {tab === 'export' && "Ekspor CSV"}
                        </span>
                      </span>

                      {/* Pill Badge numbers for counts */}
                      {tab === 'pending' && (
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full shrink-0
                          ${isCur ? 'bg-indigo-700 text-indigo-100' : 'bg-slate-900 border border-slate-805 text-indigo-400'}`}>
                          {issues.filter(i => i.stage === 'pending' && (loggedInUser.district === null || i.district === loggedInUser.district)).length}
                        </span>
                      )}
                      {tab === 'proofs' && (
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full shrink-0
                          ${isCur ? 'bg-emerald-700 text-emerald-100' : 'bg-slate-900 border border-slate-805 text-emerald-400'}`}>
                          {issues.filter(i => i.subStatus === 'pending_gov_approval' || i.subStatus === 'pending_confirmation').length}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Instant Swap Mode Warga Shortcut */}
              <div className="pt-4 border-t border-slate-900 mt-2">
                <button
                  onClick={() => {
                    setAppView('citizen');
                    setIsDashboardActive(false);
                    addToast("Beralih ke mode pandangan warga sekitar.", "info");
                  }}
                  className="w-full text-slate-500 hover:text-slate-300 text-center font-bold text-[10.5px] py-1.5 rounded-lg border border-transparent hover:border-slate-850 bg-slate-900/40 hover:bg-slate-900 transition flex items-center justify-center gap-1.5 cursor-pointer font-sans"
                >
                  <Compass className="w-3.5 h-3.5 text-slate-400" />
                  <span>Lihat Tampilan Warga</span>
                </button>
              </div>

            </div>

          </aside>

          {/* Right Column Workspace Frame Card with dark container adjustments */}
          <section className="flex-1 min-w-0 bg-slate-950 border border-slate-805 rounded-3xl p-6 shadow-2xl space-y-6 overflow-y-auto max-h-[85vh]">
            
            {/* Header description for the selected view tab inside console */}
            <div className="border-b border-slate-850 pb-5">
              <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                {adminTab === 'pending' && "📋 Kelola Antrean Laporan Warga"}
                {adminTab === 'proofs' && "🔍 Verifikasi Janji Dinas & Hasil Tuntas"}
                {adminTab === 'delegation' && "👮 Koordinasi & Penugasan Moderator"}
                {adminTab === 'config' && "⚙️ Pengaturan Ambang Batas Otomatis"}
                {adminTab === 'export' && "📊 Ekspor Database .CSV"}
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                {adminTab === 'pending' && "Tinjau keluhan baru yang diajukan warga. Setujui agar naik ke feed publik, atau block akun pelaku spam."}
                {adminTab === 'proofs' && "Verifikasi kecocokan dokumen bukti dari dinas (untuk melahirkan janji) serta persetujuan manual hasil tuntas."}
                {adminTab === 'delegation' && "Manajemen cakupan kerja personil kecamatan untuk melayani keluhan di regional masing-masing."}
                {adminTab === 'config' && "Atur sistem N agar gotong-royong warga bekerja mandiri tanpa intervensi manual pejabat daerah."}
                {adminTab === 'export' && "Hasilkan dokumen kompilasi laporan untuk pelaporan lembar kerja dinas semesteran."}
              </p>
            </div>

            {/* Render the selected tab content but styled for dark console container */}
            <div className="space-y-6 pt-2 select-none text-slate-300 font-sans">
              
              {/* Tab: Config Panel */}
              {adminTab === 'config' && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="bg-slate-900/65 border border-slate-800 rounded-2xl p-5 space-y-3 font-sans text-xs">
                    <h3 className="text-sm font-black text-indigo-400 flex items-center gap-1.5">
                      <Settings className="w-4 h-4 text-indigo-500" />
                      Nilai "N" Ambang Batas Terbit Warga
                    </h3>
                    <p className="text-xs text-slate-350 leading-relaxed font-semibold">
                      Menentukan jumlah dukungan unik dari warga sekitar ("Me Too" vote) yang diperlukan agar sebuah laporan aduan baru dapat diverifikasi secara gotong-royong dan otomatis terbit ke feed publik tanpa memerlukan peninjauan manual moderator.
                    </p>
                    <div className="flex items-center gap-4 pt-2">
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={publishThreshold}
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10);
                          if (val > 0) saveThreshold(val);
                        }}
                        className="w-24 px-3 py-2 bg-slate-950 border border-slate-805 rounded-xl text-xs font-bold font-mono text-white focus:ring-1.5 focus:ring-indigo-500 focus:outline-hidden"
                      />
                      <span className="text-xs font-bold text-slate-400 font-sans">Dukungan Warga Terverifikasi</span>
                    </div>
                    <button
                      onClick={() => addToast(`Ambang Batas "N" berhasil disetel menjadi ${publishThreshold}!`, "success")}
                      className="bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold px-4 py-2 rounded-xl text-xs transition duration-200 cursor-pointer shadow-xs border border-indigo-500/20 font-sans"
                    >
                      Simpan Konfigurasi
                    </button>
                  </div>

                  <div className="border border-slate-805 bg-slate-900/40 rounded-2xl p-5 space-y-2">
                    <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest font-sans">Metadata Sistem</h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-1.5">
                      <div className="bg-slate-900/70 p-3 rounded-xl border border-slate-800 text-center">
                        <span className="text-[10px] text-slate-500 font-extrabold uppercase">Jumlah Aduan Terpelihara</span>
                        <p className="text-xl font-black text-slate-205 mt-1">{issues.length}</p>
                      </div>
                      <div className="bg-slate-900/70 p-3 rounded-xl border border-slate-850 text-center">
                        <span className="text-[10px] text-slate-505 font-extrabold uppercase font-sans">Banned Citizens (IP)</span>
                        <p className="text-xl font-black text-rose-455 mt-1">{blockedUserIds.length}</p>
                      </div>
                      <div className="bg-slate-905/70 p-3 rounded-xl border border-slate-850 text-center col-span-2 sm:col-span-1">
                        <span className="text-[10px] text-slate-505 font-extrabold uppercase font-sans">Kecamatan Aktif</span>
                        <p className="text-xl font-black text-blue-450 mt-1">6 Wilayah</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab: Moderator Delegation */}
              {adminTab === 'delegation' && (
                <div className="space-y-4 animate-fadeIn font-sans text-xs">
                  <div className="border border-slate-805 rounded-2xl overflow-hidden shadow-xs bg-slate-900/20">
                    <div className="bg-slate-900 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                      <span className="text-xs font-black text-slate-200 uppercase tracking-wide font-sans">Tabel Penugasan Sektor Kecamatan</span>
                      <span className="text-[10px] bg-indigo-500/15 text-indigo-400 border border-indigo-500/10 font-extrabold px-2.5 py-0.5 rounded-full uppercase font-sans">3 Petugas Terdaftar</span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs text-slate-300">
                        <thead>
                          <tr className="bg-slate-950 border-b border-slate-850 font-extrabold text-slate-400 uppercase text-[10px]">
                            <th className="px-4 py-3">Nama Moderator</th>
                            <th className="px-5 py-3">Peran Otentik</th>
                            <th className="px-4 py-3">Kecamatan Tugas</th>
                            <th className="px-4 py-3">Status Kontrol</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-850">
                          {moderators.map((m: any, idx: number) => (
                            <tr key={m.id} className="hover:bg-slate-900/40">
                              <td className="px-4 py-3 flex items-center gap-2.5">
                                <img src={m.avatar} className="w-8 h-8 rounded-full object-cover border border-slate-805" alt="" />
                                <div>
                                  <p className="font-bold text-white leading-tight font-sans">{m.name}</p>
                                  <p className="text-[9px] font-mono text-slate-505 uppercase tracking-wider">SIPIL-ID: {m.id}</p>
                                </div>
                              </td>
                              <td className="px-5 py-3 text-slate-455 font-bold font-sans">{m.role}</td>
                              <td className="px-4 py-3">
                                <select
                                  value={m.district}
                                  onChange={(e) => {
                                    const newDistrict = e.target.value;
                                    const updated = [...moderators];
                                    updated[idx].district = newDistrict;
                                    saveModerators(updated);
                                    addToast(`Kawasan ${m.name} digeser ke Kecamatan ${newDistrict}!`, "success");
                                  }}
                                  className="px-2 py-1 bg-slate-950 border border-slate-800 text-slate-300 font-bold rounded-lg text-xs cursor-pointer focus:ring-1 focus:ring-indigo-550 focus:outline-hidden"
                                >
                                  <option value="Bogor Tengah">Bogor Tengah</option>
                                  <option value="Bogor Timur">Bogor Timur</option>
                                  <option value="Bogor Utara">Bogor Utara</option>
                                  <option value="Bogor Selatan">Bogor Selatan</option>
                                  <option value="Bogor Barat">Bogor Barat</option>
                                  <option value="Tanah Sareal">Tanah Sareal</option>
                                </select>
                              </td>
                              <td className="px-4 py-3">
                                <span className="flex items-center gap-1 text-emerald-450 font-bold font-sans">
                                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping shrink-0" />
                                  <span className="text-emerald-400">Aktif Bertugas</span>
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab: Pending Queue */}
              {adminTab === 'pending' && (
                <div className="space-y-4 animate-fadeIn font-sans text-xs">
                  {issues.filter(i => i.stage === 'pending' && (loggedInUser.district === null || i.district === loggedInUser.district)).length === 0 ? (
                    <div className="text-center py-10 bg-slate-900/30 border border-slate-850 border-dashed rounded-2xl flex flex-col items-center justify-center gap-4">
                      <div className="bg-slate-900 border border-slate-800 p-3 h-12 w-12 rounded-full text-slate-500 flex items-center justify-center shadow-inner">
                        <Check className="w-6 h-6 text-emerald-400" />
                      </div>
                      <div className="max-w-xs">
                        <h4 className="text-sm font-black text-slate-100 font-sans">Antrean Bersih Sempurna!</h4>
                        <p className="text-xs text-slate-455 leading-relaxed font-semibold mt-1">
                          Tidak ada laporan aduan bersubstatus pending untuk wilayah {loggedInUser.district || 'Bogor Utama'} saat ini.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {issues.filter(i => i.stage === 'pending' && (loggedInUser.district === null || i.district === loggedInUser.district)).map((issue) => (
                        <div key={issue.id} className="bg-slate-900/40 hover:bg-slate-900/80 transition border border-slate-850 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-start md:items-center">
                          <img
                            src={issue.imageUrl}
                            alt=""
                            className="w-24 h-24 object-cover rounded-xl border border-slate-800 shrink-0 select-none cursor-pointer"
                            onClick={() => {
                              setSelectedMapIssue(issue);
                              addToast("Fokus koordinat lokasi laporan ditampilkan pada peta.", "info");
                            }}
                          />
                          <div className="flex-1 min-w-0 font-sans">
                            <div className="flex items-center gap-2 flex-wrap mb-1">
                              <span className="px-2 py-0.5 rounded-md text-[9px] bg-slate-800 border border-slate-750 font-black text-slate-300 uppercase tracking-widest font-sans">{issue.category}</span>
                              <span className="px-2 py-0.5 rounded-md text-[9px] bg-indigo-500/10 border border-indigo-500/20 text-indigo-405 select-none uppercase tracking-widest font-extrabold">{issue.district}</span>
                              <span className="text-[10px] text-amber-550 font-extrabold uppercase tracking-wider font-sans">⚠️ Dukungan: {issue.verificationsCount}/{publishThreshold}</span>
                            </div>
                            <h4 className="font-extrabold text-white text-sm line-clamp-1">{issue.title}</h4>
                            <p className="text-xs text-slate-400 line-clamp-1 mt-0.5 font-medium">Pengaju IP: <span className="font-mono text-[10px] text-slate-500">{issue.reporterUserId}</span> • Laporan: "{issue.description}"</p>
                            <span className="text-[10px] text-slate-505 font-bold block mt-1 uppercase">Dukungan Gotong-Royong: Minimal {publishThreshold} Warga Dibutuhkan</span>
                          </div>

                          {/* Moderation Controls for verification */}
                          <div className="flex sm:flex-row md:flex-col gap-2 shrink-0 w-full md:w-auto font-sans">
                            <button
                              onClick={() => {
                                setIssues(prev => prev.map(iss => {
                                  if (iss.id === issue.id) {
                                    addToast("Aduan warga disetujui moderator dan telah resmi dipublikasikan di feed utama!", "success");
                                    return {
                                      ...iss,
                                      stage: 'reported' as const,
                                      subStatus: 'validated' as const
                                    };
                                  }
                                  return iss;
                                }));
                              }}
                              className="flex-1 bg-indigo-650 hover:bg-indigo-600 text-white font-extrabold py-2 px-3.5 rounded-xl text-xs transition border border-indigo-500/20 cursor-pointer flex items-center justify-center gap-1.5"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Setujui Terbit</span>
                            </button>
                            <button
                              onClick={() => blockUser(issue.reporterUserId)}
                              className="flex-1 bg-rose-950/65 hover:bg-rose-900 border border-rose-800 text-rose-300 font-bold py-2 px-3.5 rounded-xl text-xs transition cursor-pointer flex items-center justify-center gap-1.5"
                            >
                              <AlertTriangle className="w-3.5 h-3.5" />
                              <span>Banned Spammer</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab: Proofs review */}
              {adminTab === 'proofs' && (
                <div className="space-y-4 animate-fadeIn text-xs font-sans">
                  
                  {/* Part A: Pending Gov Acknowledged Promises */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-extrabold uppercase tracking-widest text-indigo-400 border-b border-slate-850 pb-2">📂 Antrean Pengesahan Janji Tindakan Dinas</h3>
                    {issues.filter(i => i.subStatus === 'pending_gov_approval' && i.governmentPromise).length === 0 ? (
                      <p className="text-xs text-slate-550 font-bold bg-slate-900/20 p-4 border border-slate-850/60 rounded-2xl text-center">Bagus, tidak ada draf janji perbaikan dinas yang membutuhkan peninjauan manual moderator saat ini.</p>
                    ) : (
                      <div className="space-y-3 font-sans">
                        {issues.filter(i => i.subStatus === 'pending_gov_approval' && i.governmentPromise).map((issue) => (
                          <div key={issue.id} className="bg-slate-900/40 hover:bg-slate-900/80 border border-slate-850 p-4 rounded-xl flex flex-col md:flex-row gap-4 items-start md:items-center">
                            <div className="flex-1 min-w-0 text-slate-305">
                              <p className="text-[10px] text-indigo-400 font-extrabold uppercase tracking-wider">{issue.category} • {issue.district}</p>
                              <h4 className="font-extrabold text-white text-xs sm:text-sm mb-2">{issue.title}</h4>
                              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs leading-relaxed font-semibold">
                                <span className="font-bold text-slate-500 block text-[9px] uppercase tracking-wider">Identifikasi Pengirim Resmi Instansi:</span>
                                <p className="text-slate-100 font-extrabold py-0.5">"{issue.governmentPromise?.sourceName}" <span className="text-[10px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded-md ml-1.5 border border-indigo-500/15">Sertifikat Resmi</span></p>
                                <span className="font-bold text-slate-400 block text-[9px] uppercase tracking-wider mt-2.5">Pernyataan Janji / Estimasi Tuntut Tuntas:</span>
                                <p className="text-slate-205 py-0.5">"{issue.governmentPromise?.promiseText}"</p>
                                <div className="text-[10px] text-indigo-405 font-black uppercase tracking-wider mt-2 block border-t border-slate-855 pt-2">
                                  Target Pekerjaan: <span className="text-white font-mono">{issue.governmentPromise?.promisedDate}</span>
                                </div>
                              </div>
                            </div>
                            <div className="flex md:flex-col gap-2 shrink-0 w-full md:w-auto">
                              <button
                                onClick={() => handleApproveGovPromise(issue.id)}
                                className="flex-1 bg-indigo-600 hover:bg-indigo-550 text-white font-black py-2.5 px-4 rounded-xl text-xs transition duration-150 flex items-center justify-center gap-1 cursor-pointer font-sans"
                              >
                                <Check className="w-3.5 h-3.5" />
                                Sahkan Janji Dinas
                              </button>
                              <button
                                onClick={() => handleRejectGovPromise(issue.id)}
                                className="flex-1 bg-slate-900 hover:bg-rose-955/45 border border-slate-805 text-slate-400 hover:text-rose-350 font-bold py-2.5 px-4 rounded-xl text-xs transition duration-150 flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                                Tolak Bukti
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Part B: Pending Resolution Handlers */}
                  <div className="space-y-3 pt-6">
                    <h3 className="text-xs font-extrabold uppercase tracking-widest text-[#10B981] border-b border-slate-850 pb-2 font-sans">📂 Antrean Pengesahan Berkas Tuntas (Sesudah Perbaikan)</h3>
                    {issues.filter(i => i.stage === 'resolved' && i.subStatus === 'pending_confirmation' && i.resolutionData).length === 0 ? (
                      <p className="text-xs text-slate-500 font-bold bg-slate-900/20 p-4 border border-slate-850 rounded-2xl text-center font-sans">Bagus, tidak ada berkas janji tuntas dari lapangan yang menunggu penyelarasan moderator saat ini.</p>
                    ) : (
                      <div className="space-y-3 font-sans">
                        {issues.filter(i => i.stage === 'resolved' && i.subStatus === 'pending_confirmation' && i.resolutionData).map((issue) => (
                          <div key={issue.id} className="bg-slate-900/40 hover:bg-slate-900/80 border border-slate-855 p-4 rounded-xl flex flex-col md:flex-row gap-4 items-start md:items-center">
                            <div className="flex-1 min-w-0">
                              <p className="text-[10px] text-[#10B981] font-extrabold uppercase tracking-wider">{issue.category} • {issue.district}</p>
                              <h4 className="font-extrabold text-white text-xs sm:text-sm mb-3 font-sans">{issue.title}</h4>
                              
                              {/* Before / After Thumbnail previews */}
                              <div className="grid grid-cols-2 gap-3 max-w-sm mt-2 select-none">
                                <div>
                                  <span className="text-[9px] font-extrabold text-slate-500 uppercase tracking-widest block mb-1">Sebelum</span>
                                  <img src={issue.resolutionData?.beforeImageUrl} alt="" className="w-full h-24 object-cover rounded-lg border border-slate-800" />
                                </div>
                                <div>
                                  <span className="text-[9px] font-extrabold text-emerald-450 uppercase tracking-widest block mb-1 font-sans">Hasil Perbaikan (Sesudah)</span>
                                  <img src={issue.resolutionData?.afterImageUrl} alt="" className="w-full h-24 object-cover rounded-lg border border-emerald-950" />
                                </div>
                              </div>

                              <div className="bg-slate-950 border border-slate-850 rounded-xl p-3.5 mt-3 text-xs leading-relaxed text-slate-300 font-medium">
                                <span className="font-extrabold text-slate-500 block text-[9.5px] uppercase font-sans">Catatan Bukti Warga:</span>
                                <p className="text-slate-100 font-bold mt-0.5">"{issue.resolutionData?.notes}"</p>
                                <div className="mt-2 text-[10px] text-indigo-400 font-extrabold uppercase tracking-wide bg-indigo-500/5 p-2 rounded-lg border border-indigo-500/10 flex items-center justify-between">
                                  <span>Konsensus warga pemilih setuju:</span>
                                  <span className="text-white font-mono">👍 {issue.resolutionData?.communityVotesYes}/3 Suara Terkumpul</span>
                                </div>
                              </div>
                            </div>
                            <div className="flex md:flex-col gap-2 shrink-0 w-full md:w-auto font-sans">
                              <button
                                onClick={() => handleApproveResolutionManually(issue.id)}
                                className="flex-1 bg-[#10B981] hover:bg-emerald-600 text-white font-black py-2.5 px-4 rounded-xl text-xs transition duration-150 flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                                Sahkan Selesai Tuntas
                              </button>
                              <button
                                onClick={() => handleVoteResolution(issue.id, 'no')}
                                className="flex-1 bg-slate-900 hover:bg-rose-955/45 border border-slate-800 text-rose-400 font-bold py-2.5 px-4 rounded-xl text-xs transition duration-150 flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                                Tolak & Revert Aktif
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </div>
              )}

              {/* Tab: Data Export */}
              {adminTab === 'export' && (
                <div className="space-y-4 animate-fadeIn text-xs font-sans text-slate-300">
                  <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 text-center max-w-md mx-auto space-y-4 my-6">
                    <div className="mx-auto w-12 h-12 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20">
                      <FileSpreadsheet className="w-6 h-6 text-indigo-400 animate-pulse" />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-white">Unduh Simpanan/Arsip PaksaAksi</h4>
                      <p className="text-xs text-slate-400 mt-1 sm:px-6 leading-relaxed">
                        Kompilasi log aduan warga, titik koordinat peta, klasifikasi perbaikan kecamatan, serta materi status aksi pemerintah daerah dalam format tabel klasifikasi CSV Excel.
                      </p>
                    </div>
                    <button
                      onClick={handleExportCSV}
                      className="w-full bg-indigo-650 hover:bg-indigo-650 text-white font-black py-3 rounded-xl text-xs transition duration-200 cursor-pointer shadow-md border border-indigo-500/20"
                    >
                      Ekspor Database (.CSV)
                    </button>
                  </div>
                </div>
              )}

            </div>
          </section>

        </main>

        {/* Global floating MapModal for coordinate focus */}
        {selectedMapIssue && (
          <MapModal
            isOpen={!!selectedMapIssue}
            onClose={() => setSelectedMapIssue(null)}
            selectedIssue={selectedMapIssue}
            allIssues={issues}
            onFocusIssue={handleFocusOnFeed}
          />
        )}

        {/* Global Toast Notifications for actions */}
        <div id="civic-watch-toast-container" className="fixed bottom-6 right-6 z-50 flex flex-col gap-2.5 max-w-sm select-none">
          <AnimatePresence>
            {toasts.map((toast) => (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className={`p-4 rounded-2xl shadow-xl flex items-center justify-between gap-3 text-xs font-bold border max-w-xs
                  ${toast.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-250' : ''}
                  ${toast.type === 'warning' ? 'bg-rose-50 text-rose-800 border-rose-250' : ''}
                  ${toast.type === 'info' ? 'bg-blue-50 text-blue-800 border-blue-250' : ''}
                `}
              >
                <span>{toast.message}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans tracking-tight flex flex-col antialiased">
      
      {/* 1. Header Toolbar */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-205 shrink-0 shadow-xs">
        <div className="max-w-3xl lg:max-w-7xl xl:max-w-[1440px] 2xl:max-w-[1536px] mx-auto px-2 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          
          {/* Logo & District Selector Group */}
          <div className="flex items-center gap-4 sm:gap-6 shrink-0">
            <h1 className="text-base sm:text-lg font-black text-blue-650 tracking-tight cursor-default select-none">
              PaksaAksi <span className="text-indigo-600">Bogor</span>
            </h1>
            
            {/* Interactive District Locator Widget - Breadcrumb Style */}
            <div className="hidden sm:flex items-center gap-1 bg-slate-50 hover:bg-slate-100 border border-slate-205 rounded-full py-1.5 px-3 relative text-xs transition-colors">
              <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0 mr-1 animate-pulse" />
              
              {/* Province Part */}
              <span className="text-slate-400 font-extrabold tracking-wider uppercase text-[9px] select-none">{currentPreset.province}</span>
              
              {/* Separator */}
              <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="text-slate-300 mx-0.5"><path d="m9 18 6-6-6-6"/></svg>
              
              {/* City Part with Dropdown Button */}
              <button
                onClick={() => setShowDistrictSelector(!showDistrictSelector)}
                className="font-extrabold text-slate-700 hover:text-blue-600 transition cursor-pointer flex items-center gap-1 select-none focus:outline-hidden"
              >
                <span>{currentPreset.city}</span>
                <span className="font-semibold text-slate-400 text-[10px]">({currentPreset.district})</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400 ml-0.5"><path d="m6 9 6 6 6-6"/></svg>
              </button>

              {/* Dropdown presets panel */}
              <AnimatePresence>
                {showDistrictSelector && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute left-0 top-11 bg-white shadow-xl rounded-2xl border border-slate-200 p-2 text-xs min-w-64 z-50 overflow-hidden"
                  >
                    <div className="px-3 py-2 border-b border-slate-100 select-none">
                      <p className="font-extrabold text-[10px] uppercase text-blue-600 tracking-wider">
                        Pilih Wilayah Pantau:
                      </p>
                    </div>
                    
                    {/* Unique Provinces Grouping */}
                    {Array.from(new Set(DISTRICT_PRESETS.map(p => p.province))).map(prov => (
                      <div key={prov} className="py-1">
                        <div className="px-3 py-1 font-bold text-[9px] text-slate-400 uppercase tracking-widest bg-slate-50 rounded-sm">
                          {prov}
                        </div>
                        <div className="space-y-0.5 mt-1 px-1">
                          {DISTRICT_PRESETS.filter(p => p.province === prov).map(p => (
                            <button
                              key={p.code}
                              onClick={() => handleSwapDistrict(p)}
                              className={`w-full text-left px-2.5 py-1.5 rounded-lg font-bold transition flex items-center justify-between cursor-pointer text-[11px]
                                ${p.name === currentDistrict 
                                  ? 'bg-blue-50 text-blue-600' 
                                  : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                                }`}
                            >
                              <span>
                                <span className={p.name === currentDistrict ? 'text-blue-700' : 'text-slate-800'}>{p.city}</span>
                                <span className="text-slate-400 mx-1 font-normal">&rsaquo;</span>
                                <span className="font-medium text-slate-500">{p.district}</span>
                              </span>
                              {p.name === currentDistrict && (
                                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Quick Context-Aware Search Input Bar in Header Navbar */}
          <div className="flex-1 max-w-xs md:max-w-md relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400 select-none" />
            <input
              type="text"
              placeholder="Cari aduan warga, jalan, kecamatan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-8 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs sm:text-sm font-semibold focus:bg-white focus:outline-hidden focus:ring-1.5 focus:ring-blue-600 transition-colors text-slate-900"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 font-bold text-xs"
              >
                ✕
              </button>
            )}
          </div>

          {/* Submit report CTA button */}
          <button
            onClick={() => setIsNewReportOpen(true)}
            className="hidden sm:flex bg-blue-600 text-white font-extrabold px-3 py-2 sm:px-5 sm:py-2.5 rounded-lg items-center gap-1.5 sm:gap-2 hover:bg-blue-700 active:scale-95 shadow-sm text-xs cursor-pointer transition-all uppercase tracking-wider"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
            <span><span className="hidden sm:inline">Buat </span>Laporan</span>
          </button>
        </div>
      </header>

      {/* 2. Secondary Filter Navigation Row (Sticky under Header) */}
      <nav className="hidden sm:block sticky top-16 z-30 bg-white border-b border-slate-200 shrink-0 select-none">
        <div className="max-w-3xl lg:max-w-7xl xl:max-w-[1440px] 2xl:max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-row items-center justify-between h-12 gap-4">
            <div className="flex-1 min-w-0 flex gap-1 h-full overflow-x-auto whitespace-nowrap scrollbar-none">
              
              {/* Tab: Near Me */}
              <button
                onClick={() => {
                  setActiveTab('near_me');
                  setIsDashboardActive(false);
                }}
                className={`px-3 sm:px-4 h-full border-b-2 text-xs uppercase tracking-wider font-extrabold transition-colors cursor-pointer flex items-center gap-2 shrink-0
                  ${activeTab === 'near_me' && !isDashboardActive
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-555 hover:text-slate-800'
                  }`}
              >
                <span>Terdekat</span>
              </button>

              {/* Tab: Trending */}
              <button
                onClick={() => {
                  setActiveTab('trending');
                  setIsDashboardActive(false);
                }}
                className={`px-3 sm:px-4 h-full border-b-2 text-xs uppercase tracking-wider font-extrabold transition-colors cursor-pointer flex items-center gap-2 shrink-0
                  ${activeTab === 'trending' && !isDashboardActive
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-555 hover:text-slate-800'
                  }`}
              >
                <span>Sedang Hangat</span>
              </button>

              {/* Tab: Pending / Verification Required */}
              <button
                onClick={() => {
                  setActiveTab('pending_verification');
                  setIsDashboardActive(false);
                }}
                className={`hidden md:flex px-3 sm:px-4 h-full border-b-2 text-xs uppercase tracking-wider font-extrabold transition-colors cursor-pointer items-center gap-2 shrink-0
                  ${activeTab === 'pending_verification' && !isDashboardActive
                    ? 'border-orange-500 text-orange-600'
                    : 'border-transparent text-slate-555 hover:text-slate-800'
                  }`}
              >
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-ping" />
                  Butuh Verifikasi
                  <span className="px-1.5 py-0.5 rounded-full text-[9px] bg-slate-100 text-slate-600 font-black">
                    {issues.filter(i => i.stage === 'pending').length}
                  </span>
                </span>
              </button>

              {/* Tab: Promises Tracked */}
              <button
                onClick={() => {
                  setActiveTab('promises');
                  setIsDashboardActive(false);
                }}
                className={`hidden md:flex px-3 sm:px-4 h-full border-b-2 text-xs uppercase tracking-wider font-extrabold transition-colors cursor-pointer items-center gap-2 shrink-0
                  ${activeTab === 'promises' && !isDashboardActive
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-555 hover:text-slate-800'
                  }`}
              >
                <span>Janji Dinas</span>
              </button>

              {/* Tab: Resolved */}
              <button
                onClick={() => {
                  setActiveTab('resolved');
                  setIsDashboardActive(false);
                }}
                className={`hidden md:flex px-3 sm:px-4 h-full border-b-2 text-xs uppercase tracking-wider font-extrabold transition-colors cursor-pointer items-center gap-2 shrink-0
                  ${activeTab === 'resolved' && !isDashboardActive
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-555 hover:text-slate-800'
                  }`}
              >
                <span>Tuntas Selesai</span>
              </button>

            </div>

          </div>
        </div>
      </nav>

      {/* 3. Main Dashboard Workspace Frame */}
      <main className="flex-1 w-full max-w-3xl lg:max-w-7xl xl:max-w-[1440px] 2xl:max-w-[1536px] mx-auto px-2 sm:px-6 lg:px-8 py-3.5 sm:py-6 flex flex-col lg:flex-row gap-6 md:gap-8 justify-center items-start">
        
        {/* Central Feed Container */}
        <div className="flex-1 min-w-0 w-full max-w-3xl space-y-2.5 sm:space-y-6">

          {isDashboardActive ? (
            <div className="flex-1 min-w-0 bg-white rounded-2xl border border-slate-205 card-shadow p-6 space-y-6">
              {/* Admin Dashboard header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-5">
                <div>
                  <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                    <Shield className="w-5 h-5 text-indigo-600 animate-pulse" />
                    <span>Portal Pengawasan PaksaAksi</span>
                  </h2>
                  <p className="text-xs text-slate-550 mt-1">
                    Petugas: <strong className="text-indigo-600 font-extrabold">{loggedInUser.name}</strong> • Wilayah Kerja: <strong className="text-indigo-650 font-black">{loggedInUser.district || "Super Admin (Sektor Bogor Utama)"}</strong>
                  </p>
                </div>
                <div className="bg-slate-100 text-[10px] px-3 py-1 rounded-full font-black text-slate-600 select-none uppercase tracking-wider flex items-center gap-1.5 border border-slate-200">
                  <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                  Sesi Supervisor
                </div>
              </div>

              {/* Dashboard Menu Tabs */}
              <div className="flex flex-wrap gap-1.5 border-b border-slate-100 pb-3">
                {(['pending', 'proofs', 'delegation', 'config', 'export'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setAdminTab(tab)}
                    className={`px-3 py-2 rounded-xl text-xs font-black transition cursor-pointer select-none
                      ${adminTab === tab
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                  >
                    {tab === 'pending' && `📥 Antrean Laporan (${issues.filter(i => i.stage === 'pending' && (loggedInUser.district === null || i.district === loggedInUser.district)).length})`}
                    {tab === 'proofs' && `🔍 Peninjauan Bukti (${issues.filter(i => i.subStatus === 'pending_gov_approval' || i.subStatus === 'pending_confirmation').length})`}
                    {tab === 'delegation' && "👮 Sektor Kecamatan"}
                    {tab === 'config' && "⚙️ Atur Batas (N)"}
                    {tab === 'export' && "📊 Ekspor CSV"}
                  </button>
                ))}
              </div>

              {/* Tab contents */}
              <div className="space-y-6 pt-2 select-none">
                
                {/* Tab 1: Config Panel */}
                {adminTab === 'config' && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3">
                      <h3 className="text-sm font-black text-slate-800 flex items-center gap-1.5">
                        <Settings className="w-4 h-4 text-slate-600" />
                        Nilai "N" Ambang Batas Terbit Warga
                      </h3>
                      <p className="text-xs text-slate-550 leading-relaxed font-semibold">
                        Menentukan jumlah dukungan unik dari warga sekitar ("Me Too" vote) yang diperlukan agar sebuah laporan aduan baru dapat diverifikasi secara gotong-royong dan otomatis terbit ke feed publik tanpa memerlukan peninjauan manual moderator.
                      </p>
                      <div className="flex items-center gap-4 pt-2">
                        <input
                          type="number"
                          min={1}
                          max={20}
                          value={publishThreshold}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10);
                            if (val > 0) saveThreshold(val);
                          }}
                          className="w-24 px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold font-mono focus:ring-1.5 focus:ring-indigo-500 bg-white"
                        />
                        <span className="text-xs font-bold text-slate-500">Dukungan Warga Terverifikasi</span>
                      </div>
                      <button
                        onClick={() => addToast(`Ambang Batas "N" berhasil disetel menjadi ${publishThreshold}!`, "success")}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-4 py-2 rounded-xl text-xs transition duration-200 cursor-pointer shadow-xs"
                      >
                        Simpan Konfigurasi
                      </button>
                    </div>

                    <div className="border border-slate-200 rounded-2xl p-5 space-y-2">
                      <h4 className="text-xs font-extrabold text-slate-700 uppercase tracking-widest">Metadata Sistem</h4>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-1.5">
                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-center">
                          <span className="text-[10px] text-slate-400 font-extrabold uppercase">Jumlah Aduan Terpelihara</span>
                          <p className="text-xl font-black text-slate-800 mt-1">{issues.length}</p>
                        </div>
                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-center">
                          <span className="text-[10px] text-slate-400 font-extrabold uppercase">Banned Citizens (IP)</span>
                          <p className="text-xl font-black text-rose-600 mt-1">{blockedUserIds.length}</p>
                        </div>
                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-center col-span-2 sm:col-span-1">
                          <span className="text-[10px] text-slate-400 font-extrabold uppercase">Kecamatan Aktif</span>
                          <p className="text-xl font-black text-blue-600 mt-1">6 Wilayah</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab 2: Moderator Delegation */}
                {adminTab === 'delegation' && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
                      <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                        <span className="text-xs font-black text-slate-800 uppercase tracking-wide">Tabel Penugasan Sektor Kecamatan</span>
                        <span className="text-[10px] bg-indigo-100 text-indigo-700 font-extrabold px-2.5 py-0.5 rounded-full uppercase">3 Petugas Terdaftar</span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="bg-slate-100 border-b border-slate-200 font-extrabold text-slate-505 uppercase text-[10px]">
                              <th className="px-4 py-3">Nama Moderator</th>
                              <th className="px-4 py-3">Peran Otentik</th>
                              <th className="px-4 py-3">Kecamatan Tugas</th>
                              <th className="px-4 py-3">Status Kontrol</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-150">
                            {moderators.map((m: any, idx: number) => (
                              <tr key={m.id} className="hover:bg-slate-50/50">
                                <td className="px-4 py-3 flex items-center gap-2.5">
                                  <img src={m.avatar} className="w-8 h-8 rounded-full object-cover border border-slate-200" alt="" />
                                  <div>
                                    <p className="font-bold text-slate-800 leading-tight">{m.name}</p>
                                    <p className="text-[9px] font-mono text-slate-400 uppercase tracking-wider">SIPIL-ID: {m.id}</p>
                                  </div>
                                </td>
                                <td className="px-4 py-3 text-slate-500 font-bold">{m.role}</td>
                                <td className="px-4 py-3">
                                  <select
                                    value={m.district}
                                    onChange={(e) => {
                                      const newDistrict = e.target.value;
                                      const updated = [...moderators];
                                      updated[idx].district = newDistrict;
                                      saveModerators(updated);
                                      addToast(`Kawasan ${m.name} digeser ke Kecamatan ${newDistrict}!`, "success");
                                    }}
                                    className="px-2 py-1 bg-white border border-slate-250 text-slate-700 font-bold rounded-lg text-xs cursor-pointer focus:ring-1 focus:ring-indigo-505 focus:outline-hidden"
                                  >
                                    <option value="Bogor Tengah">Bogor Tengah</option>
                                    <option value="Bogor Timur">Bogor Timur</option>
                                    <option value="Bogor Utara">Bogor Utara</option>
                                    <option value="Bogor Selatan">Bogor Selatan</option>
                                    <option value="Bogor Barat">Bogor Barat</option>
                                    <option value="Tanah Sareal">Tanah Sareal</option>
                                  </select>
                                </td>
                                <td className="px-4 py-3">
                                  <span className="flex items-center gap-1 text-emerald-600 font-bold">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping shrink-0" />
                                    <span>Aktif Bertugas</span>
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab 3: Pending Queue */}
                {adminTab === 'pending' && (
                  <div className="space-y-4 animate-fadeIn">
                    {issues.filter(i => i.stage === 'pending' && (loggedInUser.district === null || i.district === loggedInUser.district)).length === 0 ? (
                      <div className="text-center py-10 bg-slate-50 border border-slate-205 border-dashed rounded-2xl flex flex-col items-center justify-center gap-4">
                        <div className="bg-slate-250 p-3 h-12 w-12 rounded-full text-slate-500 flex items-center justify-center shadow-inner">
                          <Check className="w-6 h-6 text-emerald-600" />
                        </div>
                        <div className="max-w-xs">
                          <h4 className="text-sm font-black text-slate-800">Antrean Bersih Sempurna!</h4>
                          <p className="text-xs text-slate-400 leading-relaxed font-semibold mt-1">
                            Tidak ada laporan aduan bersubstatus pending untuk wilayah {loggedInUser.district || 'Bogor Utama'} saat ini.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {issues.filter(i => i.stage === 'pending' && (loggedInUser.district === null || i.district === loggedInUser.district)).map((issue) => (
                          <div key={issue.id} className="bg-slate-50/50 hover:bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-start md:items-center">
                            <img
                              src={issue.imageUrl}
                              alt=""
                              className="w-24 h-24 object-cover rounded-xl border border-slate-200 shrink-0 select-none cursor-pointer"
                              onClick={() => handleFocusOnFeed(issue.id)}
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap mb-1">
                                <span className="px-2 py-0.5 rounded-md text-[9px] bg-slate-200 font-black text-slate-600 uppercase tracking-widest">{issue.category}</span>
                                <span className="px-2 py-0.5 rounded-md text-[9px] bg-blue-105 font-black text-blue-700 select-none uppercase tracking-widest">{issue.district}</span>
                                <span className="text-[10px] text-amber-600 font-extrabold uppercase tracking-wider">⚠️ Dukungan: {issue.verificationsCount}/{publishThreshold}</span>
                              </div>
                              <h4 className="font-extrabold text-slate-800 text-sm line-clamp-1">{issue.title}</h4>
                              <p className="text-xs text-slate-505 font-medium line-clamp-2 mt-1 leading-relaxed">{issue.description}</p>
                              <p className="text-[10px] text-slate-400 font-bold mt-2.5 block uppercase tracking-wide">
                                ID Reporter: {issue.reporterUserId || "Warga Anonim"} • Lokasi: {issue.locationName}
                              </p>
                            </div>
                            <div className="flex md:flex-col gap-2 shrink-0 w-full md:w-auto">
                              <button
                                onClick={() => handleApproveReport(issue.id)}
                                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-black py-2 px-3.5 rounded-xl text-xs transition duration-150 flex items-center justify-center gap-1 shadow-sm cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                                Setujui (Sahkan)
                              </button>
                              <button
                                onClick={() => handleRejectReport(issue.id)}
                                className="flex-1 bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-rose-600 font-bold py-2 px-3.5 rounded-xl text-xs transition duration-150 flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                                Tolak Aduan
                              </button>
                              {issue.reporterUserId && (
                                <button
                                  onClick={() => blockUser(issue.reporterUserId!)}
                                  className="flex-1 bg-rose-600 hover:bg-rose-705 text-white font-black py-2 px-3.5 rounded-xl text-xs transition duration-150 flex items-center justify-center gap-1 shadow-sm cursor-pointer"
                                  title="Blokir ID Pengguna ini dan hapus seluruh kirimannya"
                                >
                                  <Lock className="w-3.5 h-3.5" />
                                  Blokir Reporter
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Tab 4: Proof Reviews */}
                {adminTab === 'proofs' && (
                  <div className="space-y-6 animate-fadeIn">
                    
                    {/* Part A: Gov responses proof pending approval */}
                    <div className="border border-slate-200 rounded-2xl p-5 space-y-4">
                      <h3 className="text-sm font-black text-slate-805 border-b border-slate-100 pb-3 flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shrink-0 animate-pulse" />
                        Tanggapan Komitmen Instansi (Aset Komitmen Biru)
                      </h3>

                      {issues.filter(i => i.subStatus === 'pending_gov_approval' && i.governmentPromise).length === 0 ? (
                        <p className="text-slate-400 italic text-xs py-4 text-center">Belum ada draf komitmen dinas yang dikirimkan warga untuk ditinjau saat ini.</p>
                      ) : (
                        <div className="space-y-4">
                          {issues.filter(i => i.subStatus === 'pending_gov_approval' && i.governmentPromise).map((issue) => (
                            <div key={issue.id} className="bg-slate-50 border border-slate-205 p-4 rounded-xl flex flex-col md:flex-row gap-4 items-start md:items-center">
                              <div className="flex-1 min-w-0">
                                <p className="text-[10px] text-blue-650 font-black uppercase tracking-wider">{issue.category} • {issue.district}</p>
                                <h4 className="font-extrabold text-slate-800 text-xs sm:text-sm">{issue.title}</h4>
                                <div className="bg-white border border-slate-200 rounded-xl p-3.5 mt-3 space-y-2.5 text-xs text-slate-655 font-medium leading-relaxed shadow-xs">
                                  <div className="flex justify-between items-center text-[10px] border-b border-slate-100 pb-1 flex-wrap gap-1">
                                    <span className="font-extrabold uppercase text-slate-450">Instansi Penjawab:</span>
                                    <span className="font-black text-blue-600 uppercase">{issue.governmentPromise?.sourceName}</span>
                                  </div>
                                  <div>
                                    <span className="font-bold text-slate-405 block text-[9.5px] uppercase">Ringkasan Janji Dinas:</span>
                                    <p className="italic text-slate-800 font-semibold mt-0.5">"{issue.governmentPromise?.promiseSummary}"</p>
                                  </div>
                                  <div className="flex justify-between items-center text-[10px] pt-1">
                                    <span className="font-extrabold uppercase text-slate-450">Limit Tenggat Pengerjaan:</span>
                                    <span className="font-bold text-slate-705 px-2 py-0.5 bg-slate-100 rounded-md font-mono">{issue.governmentPromise?.promisedDate}</span>
                                  </div>
                                  {issue.governmentPromise?.evidenceUrl && (
                                    <div className="pt-1.5 flex items-center justify-between border-t border-slate-100">
                                      <span className="font-extrabold uppercase text-[9.5px] text-slate-455">URL Tautan Dokumen/Sosmed:</span>
                                      <a
                                        href={issue.governmentPromise.evidenceUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-blue-600 hover:underline font-extrabold text-[10px]"
                                      >
                                        Buka Postingan Instansi &rsaquo;
                                      </a>
                                    </div>
                                  )}
                                </div>
                              </div>
                              <div className="flex md:flex-col gap-2 shrink-0 w-full md:w-auto">
                                <button
                                  onClick={() => handleApproveGovPromise(issue.id)}
                                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-black py-2.5 px-4 rounded-xl text-xs transition duration-150 flex items-center justify-center gap-1 shadow-xs cursor-pointer"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  Sahkan Janji (Publish)
                                </button>
                                <button
                                  onClick={() => handleRejectGovPromise(issue.id)}
                                  className="flex-1 bg-white hover:bg-rose-50 border border-slate-200 text-rose-600 font-bold py-2.5 px-4 rounded-xl text-xs transition duration-150 flex items-center justify-center gap-1 cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" />
                                  Tolak Bukti
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Part B: Citizen resolution fixes proof pending approval */}
                    <div className="border border-slate-200 rounded-2xl p-5 space-y-4">
                      <h3 className="text-sm font-black text-slate-805 border-b border-slate-100 pb-3 flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                        Bukti Tuntas Fisik dari Warga (Aset Solusi Hijau)
                      </h3>

                      {issues.filter(i => i.stage === 'resolved' && i.subStatus === 'pending_confirmation' && i.resolutionData).length === 0 ? (
                        <p className="text-slate-400 italic text-xs py-4 text-center">Belum ada unggahan hasil penuntasan fisik warga yang butuh diverifikasi.</p>
                      ) : (
                        <div className="space-y-4">
                          {issues.filter(i => i.stage === 'resolved' && i.subStatus === 'pending_confirmation' && i.resolutionData).map((issue) => (
                            <div key={issue.id} className="bg-slate-50 border border-slate-205 p-4 rounded-xl flex flex-col md:flex-row gap-4 items-start md:items-center animate-fadeIn">
                              <div className="flex-1 min-w-0">
                                <p className="text-[10px] text-emerald-650 font-black uppercase tracking-wider">{issue.category} • {issue.district}</p>
                                <h4 className="font-extrabold text-slate-800 text-xs sm:text-sm mb-3">{issue.title}</h4>
                                
                                {/* Before / After Thumbnail previews */}
                                <div className="grid grid-cols-2 gap-3 max-w-sm mt-2 select-none">
                                  <div>
                                    <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest block mb-1">Sebelum</span>
                                    <img src={issue.resolutionData?.beforeImageUrl} alt="" className="w-full h-24 object-cover rounded-lg border border-slate-200" />
                                  </div>
                                  <div>
                                    <span className="text-[9px] font-extrabold text-[#10B981] uppercase tracking-widest block mb-1">Hasil Perbaikan (Sesudah)</span>
                                    <img src={issue.resolutionData?.afterImageUrl} alt="" className="w-full h-24 object-cover rounded-lg border border-[#A7F3D0]" />
                                  </div>
                                </div>

                                <div className="bg-white border border-slate-200 rounded-xl p-3.5 mt-3 text-xs leading-relaxed text-slate-655 font-medium shadow-xs">
                                  <span className="font-extrabold text-slate-405 block text-[9.5px] uppercase">Catatan Bukti Selesai Warga:</span>
                                  <p className="text-slate-800 font-semibold mt-0.5">"{issue.resolutionData?.notes}"</p>
                                  <div className="mt-2 text-[10px] text-indigo-600 font-extrabold uppercase tracking-wide bg-indigo-50/50 p-2 rounded-lg border border-indigo-100 flex items-center justify-between">
                                    <span>Konsensus warga pemilih setuju:</span>
                                    <span>👍 {issue.resolutionData?.communityVotesYes}/3 Suara Terkumpul</span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex md:flex-col gap-2 shrink-0 w-full md:w-auto">
                                <button
                                  onClick={() => handleApproveResolutionManually(issue.id)}
                                  className="flex-1 bg-emerald-605 hover:bg-emerald-700 bg-emerald-600 text-white font-black py-2.5 px-4 rounded-xl text-xs transition duration-150 flex items-center justify-center gap-1 shadow-xs cursor-pointer"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  Sahkan Selesai Tuntas
                                </button>
                                <button
                                  onClick={() => handleVoteResolution(issue.id, 'no')}
                                  className="flex-1 bg-white hover:bg-rose-50 border border-slate-200 text-rose-600 font-bold py-2.5 px-4 rounded-xl text-xs transition duration-150 flex items-center justify-center gap-1 cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" />
                                  Tolak & Revert Aktif
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                  </div>
                )}

                {/* Tab 5: Data Export */}
                {adminTab === 'export' && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="bg-slate-50 border border-slate-205 rounded-2xl p-5 text-center max-w-md mx-auto space-y-4 my-6">
                      <div className="mx-auto w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-200">
                        <FileSpreadsheet className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <h4 className="text-sm font-black text-slate-800">Unduh Arsip PaksaAksi</h4>
                        <p className="text-xs text-slate-505 mt-1 sm:px-6 leading-relaxed">
                          Kompilasi log aduan warga, titik koordinat, klasifikasi perbaikan kecamatan, serta histori status aksi dinas dalam format CSV Excel.
                        </p>
                      </div>
                      <button
                        onClick={handleExportCSV}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-3 rounded-xl text-xs transition duration-200 cursor-pointer shadow-md"
                      >
                        Ekspor Database (.CSV)
                      </button>
                    </div>
                  </div>
                )}

              </div>
            </div>
          ) : (
            <>
              {/* Compact Community Dashboard Card - Mobile & Tablet only */}
              <div className="lg:hidden">
                <CityReportCard issues={issues} healthScore={healthScore} />
              </div>

              {/* Mobile CTA: Create Report Button (replacing the location bar) */}
              <div className="sm:hidden">
                <button
                  onClick={() => setIsNewReportOpen(true)}
                  className="w-full bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white font-black py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-sm text-xs uppercase tracking-wider transition-all select-none cursor-pointer"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>Buat Laporan Baru</span>
                </button>
              </div>

              {/* Feed Column */}
              <div className="space-y-4 sm:space-y-6">
                <AnimatePresence mode="popLayout">
                  {filteredAndSortedIssues.length > 0 ? (
                    filteredAndSortedIssues.map((issue) => (
                      <div
                        key={issue.id}
                        id={`card-${issue.id}`}
                        className={`transition-all duration-500 rounded-3xl
                          ${highlightedCardId === issue.id 
                            ? 'ring-4 ring-indigo-550 ring-offset-4 ring-offset-slate-50 dark:ring-offset-slate-955' 
                            : ''
                          }`}
                      >
                        <CivicIssueCard
                          issue={issue}
                          onVerify={handleVerify}
                          onToggleFollow={handleToggleFollow}
                          onOpenAddGov={(iss) => setAddGovResponseIssue(iss)}
                          onOpenResolve={(iss) => setAddResolutionIssue(iss)}
                          onVoteResolution={handleVoteResolution}
                          onOpenMap={(iss) => setSelectedMapIssue(iss)}
                        />
                      </div>
                    ))
                  ) : (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-150 dark:border-slate-800/80 p-12 text-center flex flex-col items-center justify-center gap-3 shadow-xs select-none"
                    >
                      <BadgeAlert className="w-12 h-12 text-slate-400" />
                      <h3 className="font-extrabold text-slate-805 dark:text-slate-100 text-base">
                        Belum Ada Laporan di Wilayah Ini
                      </h3>
                      <p className="text-xs text-slate-450 dark:text-slate-400 max-w-sm font-semibold">
                        Tidak ada keluhan warga aktif yang sesuai dengan penyaringan di wilayah kordinat ini. Silakan ganti penyaringan atau laporkan aduan baru.
                      </p>
                      <button
                        onClick={() => {
                          setSearchQuery('');
                          setActiveTab('near_me');
                        }}
                        className="mt-2 text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                      >
                        Kosongkan Filter & Pencarian
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          )}

        </div>

        {/* Right Column (Community Hub Statistics Dashboard — Desktop only) */}
        <aside className="hidden lg:flex w-80 xl:w-90 shrink-0 flex-col gap-6 select-none sticky top-32 h-[calc(100vh-160px)] overflow-y-auto pb-8 border-l border-slate-200/80 pl-5 ml-1">
          
          {/* Civic Health Card Widget */}
          <div className="bg-white rounded-2xl border border-slate-200 card-shadow p-3.5 space-y-3 animate-fadeIn">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 relative group/tooltip">
                <span className="text-[10px] font-extrabold text-slate-555 uppercase tracking-widest block">
                  Skor Kepedulian Kota
                </span>
                <div className="relative cursor-pointer">
                  <Info className="w-3.5 h-3.5 text-slate-400 hover:text-slate-600 transition-colors" />
                  <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 hidden group-hover/tooltip:block w-64 p-2.5 bg-slate-900 text-white text-[10px] font-medium leading-relaxed rounded-lg shadow-xl z-50 pointer-events-none select-none">
                    Dihitung berdasarkan rata-rata kecepatan pengerjaan dinas instansi, tingkat partisipasi dukungan, dan audit tuntas kesepakatan warga sekitar.
                    <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900" />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-end gap-3 animate-fadeIn">
              <span className="text-4xl font-extrabold text-slate-900 leading-none tracking-tight">
                {healthScore}
              </span>
              <div>
                <span className="text-[#059669] font-black text-xs block">
                  ▲ +4.2%
                </span>
                <span className="text-[9px] text-slate-405 font-bold block uppercase">
                  Bulan Ini
                </span>
              </div>
            </div>

            {/* Custom progress slide bar */}
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <div 
                className="bg-blue-600 h-full transition-all duration-500" 
                style={{ width: `${healthScore}%`, backgroundColor: '#2563EB' }} 
              />
            </div>
          </div>

          {/* Quick Metrics Statistics (Clean Utility Layout) */}
          <div className="grid grid-cols-2 gap-4 select-none">
            <div className="bg-white rounded-2xl border border-slate-205 p-4 text-center shadow-xs">
              <p className="text-2xl font-black text-emerald-600 leading-none">{totalVerifiedWins}</p>
              <p className="text-[9px] font-extrabold text-slate-500 uppercase mt-2">Laporan Beres</p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-205 p-4 text-center shadow-xs">
              <p className="text-2xl font-black text-blue-600 leading-none">{activePromisesCheck}</p>
              <p className="text-[9px] font-extrabold text-slate-500 uppercase mt-2">Janji Dinas</p>
            </div>
          </div>

          {/* Interactive Community Opinion Poll Card */}
          <div className="bg-white rounded-2xl border border-slate-200 card-shadow p-5 space-y-4">
            <div className="flex items-center gap-1.5 justify-between">
              <h4 className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-blue-600 animate-pulse" />
                Polling Prioritas Warga
              </h4>
              <span className="text-[8px] font-extrabold px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-700 uppercase tracking-wider animate-pulse">Live</span>
            </div>
            <p className="text-[11px] font-bold text-slate-700 leading-normal animate-fadeIn">
              Menurut Anda, apa yang harus diprioritaskan dalam anggaran daerah di wilayah {currentPreset.district} kuartal ini?
            </p>

            <div className="space-y-2">
              {[
                { key: 'road', label: '🚧 Pengaspalan Mulus & Tambal Lubang' },
                { key: 'sanitation', label: '🧹 Pengangkutan Tempat Sampah Liar' },
                { key: 'lighting', label: '💡 Peremajaan Bohlam & Tiang Penerangan' }
              ].map((opt) => {
                const totalPollVotes = (pollVotes.road || 0) + (pollVotes.sanitation || 0) + (pollVotes.lighting || 0);
                const percent = totalPollVotes > 0 ? Math.round(((pollVotes[opt.key] || 0) / totalPollVotes) * 100) : 0;
                const isSelected = hasVotedPoll === opt.key;

                return (
                  <button
                    key={opt.key}
                    disabled={!!hasVotedPoll}
                    onClick={() => handleVotePoll(opt.key)}
                    className={`w-full text-left p-2.5 rounded-xl border text-[11px] relative overflow-hidden transition-all flex flex-col gap-1 cursor-pointer focus:outline-hidden
                      ${hasVotedPoll 
                        ? 'border-slate-100 bg-slate-50/50 cursor-default' 
                        : 'border-slate-200 hover:border-blue-300 hover:bg-slate-50 active:scale-[0.99]'
                      }
                      ${isSelected ? 'ring-2 ring-blue-500 bg-blue-50/25 border-blue-300' : ''}`}
                  >
                    {/* Visual Progress Bar inside option button */}
                    {hasVotedPoll && (
                      <div 
                        className={`absolute left-0 top-0 bottom-0 transition-all duration-700 ${isSelected ? 'bg-blue-100/50' : 'bg-slate-100/35'}`}
                        style={{ width: `${percent}%` }}
                      />
                    )}
                    <div className="relative z-10 flex justify-between font-bold w-full">
                      <span className="text-slate-750 truncate">{opt.label}</span>
                      {hasVotedPoll && <span className="text-slate-900 shrink-0 ml-1">{percent}%</span>}
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="text-[9px] text-slate-400 font-bold uppercase text-center select-none pt-0.5">
              {hasVotedPoll ? "Terima kasih! Suara Anda terekam dalam database." : "Terbuka bagi seluruh perwakilan warga mandiri"}
            </p>
          </div>

          {/* Indeks Partisipasi Gotong Royong Warga (NEW widget as requested by the user!) */}
          <div className="bg-white rounded-2xl border border-slate-200 card-shadow p-5 space-y-4">
            <h4 className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-100 pb-3">
              <BarChart3 className="w-4 h-4 text-blue-650" />
              Statistik Gotong Royong
            </h4>
            <div className="space-y-3 font-semibold select-none text-[11px] text-slate-600">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-blue-600" /> Relawan Pemantau</span>
                <span className="font-extrabold text-slate-805">2,490 Warga</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-orange-500" /> Rata Tanggapan Dinas</span>
                <span className="font-extrabold text-slate-805">3.4 Hari</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-emerald-500" /> Rasio Penuntasan</span>
                <span className="font-extrabold text-slate-805">94.6% Tuntas</span>
              </div>
            </div>
          </div>

          {/* Wins / History log ticker (Direct anchor jumps) */}
          <div className="bg-white rounded-2xl border border-slate-200 card-shadow p-5 space-y-4">
            <h4 className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-100 pb-3">
              <Award className="w-4 h-4 text-blue-600" />
              Laporan Baru Tuntas Selesai
            </h4>

            <div className="space-y-3.5">
              {issues.filter(i => i.subStatus === 'fully_resolved').length > 0 ? (
                issues.filter(i => i.subStatus === 'fully_resolved').slice(0, 3).map((issue) => (
                  <button
                    key={issue.id}
                    onClick={() => handleFocusOnFeed(issue.id)}
                    className="w-full text-left group/nav hover:bg-slate-50 p-2 rounded-xl transition flex gap-3 items-start cursor-pointer focus:outline-hidden"
                  >
                    <img
                      src={issue.imageUrl}
                      alt={issue.title}
                      className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
                    />
                    <div className="flex-1 overflow-hidden">
                      <p className="text-xs font-bold text-slate-800 line-clamp-1 group-hover/nav:text-blue-600 transition">
                        {issue.title}
                      </p>
                      <span className="text-[9px] font-bold text-emerald-600 block pt-0.5 uppercase tracking-wide">
                        Lestari & Tuntas Selesai
                      </span>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover/nav:translate-x-0.5 transition shrink-0 mt-3" />
                  </button>
                ))
              ) : (
                <p className="text-[10px] text-slate-400 text-center py-4 italic">Belum ada penyelesaian hari ini. Laporkan hasil perbaikan!</p>
              )}
            </div>
          </div>

        </aside>

      </main>

      {/* 4. Bottom Footer information widget */}
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 py-6 select-none shrink-0 text-center text-[10px] text-slate-400 font-bold uppercase tracking-wider">
        <div className="max-w-3xl lg:max-w-7xl xl:max-w-[1440px] 2xl:max-w-[1536px] mx-auto px-4 lg:px-8">
          <span>Platform KawalKota Mandiri Warga • Peta Lapis OpenStreetMap • {new Date().getFullYear()}</span>
        </div>
      </footer>

      {/* --- Floating Interactive Toasts Container --- */}
      <div id="civic-watch-toast-container" className="fixed bottom-6 right-6 z-50 flex flex-col gap-2.5 max-w-sm select-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, x: 50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 50, scale: 0.9 }}
              className={`p-4.5 rounded-2xl shadow-xl flex items-start gap-3 border backdrop-blur-md
                ${toast.type === 'success' 
                  ? 'bg-emerald-50/95 dark:bg-emerald-950/95 border-emerald-200 text-emerald-900 dark:text-emerald-300' 
                  : ''}
                ${toast.type === 'warning' 
                  ? 'bg-rose-50/95 dark:bg-rose-955/95 border-rose-200 text-rose-900 dark:text-rose-350' 
                  : ''}
                ${toast.type === 'info' 
                  ? 'bg-indigo-50/95 dark:bg-slate-900/95 border-indigo-150 text-slate-900 dark:text-slate-150' 
                  : ''}
              `}
            >
              {toast.type === 'success' && <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />}
              {toast.type === 'warning' && <BadgeAlert className="w-5 h-5 text-rose-500 shrink-0" />}
              {toast.type === 'info' && <Award className="w-5 h-5 text-indigo-500 shrink-0" />}
              
              <div className="flex-1 text-xs font-bold leading-normal">{toast.message}</div>
              
              <button
                onClick={() => removeToast(toast.id)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* --- Modals Portal Panels --- */}

      {/* Modal 1: OpenStreetMap dynamic Leaflet map dialog */}
      <AnimatePresence>
        {selectedMapIssue && (
          <MapModal
            isOpen={!!selectedMapIssue}
            onClose={() => setSelectedMapIssue(null)}
            selectedIssue={selectedMapIssue}
            allIssues={issues}
            onFocusIssue={handleFocusOnFeed}
          />
        )}
      </AnimatePresence>

      {/* Modal 2: New incident report creation */}
      <AnimatePresence>
        {isNewReportOpen && (
          <NewReportModal
            isOpen={isNewReportOpen}
            onClose={() => setIsNewReportOpen(false)}
            onSubmit={handleCreateReport}
          />
        )}
      </AnimatePresence>

      {/* Modal 3: Bureaucratic government promise response upload */}
      <AnimatePresence>
        {addGovResponseIssue && (
          <AddGovResponseModal
            isOpen={!!addGovResponseIssue}
            onClose={() => setAddGovResponseIssue(null)}
            onSubmit={handleAddGovResponse}
            issueTitle={addGovResponseIssue.title}
          />
        )}
      </AnimatePresence>

      {/* Modal 4: Action completed after-photo comparison resolution proof */}
      <AnimatePresence>
        {addResolutionIssue && (
          <AddResolutionModal
            isOpen={!!addResolutionIssue}
            onClose={() => setAddResolutionIssue(null)}
            onSubmit={handleAddResolutionProof}
            issueTitle={addResolutionIssue.title}
          />
        )}
      </AnimatePresence>

      {/* Main Diagnostic camera sandbox app */}
      <CameraAppModal
        isOpen={isMainCameraOpen}
        onClose={() => setIsMainCameraOpen(false)}
        onCapture={() => {
          localStorage.setItem('civicwatch_taken_photo', 'true');
          addToast("Kamera teruji! Anda berhasil memotret kejadian. Menu upload galeri kini terbuka penuh!", "success");
          setIsMainCameraOpen(false);
          // Wait briefly, then trigger page updates
          setTimeout(() => {
            window.location.reload();
          }, 800);
        }}
      />

    </div>
  );
}
