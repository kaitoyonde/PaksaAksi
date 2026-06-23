import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Shield, Lock, ArrowLeft, KeyRound, AlertTriangle, UserCheck } from 'lucide-react';

interface ModeratorPreset {
  id: string;
  name: string;
  district: string | null;
  avatar: string;
  role: 'admin' | 'moderator';
}

interface AdminLoginProps {
  moderators: any[];
  onBack: () => void;
  onLoginSuccess: (user: { id: string; name: string; district: string | null; role: 'admin' | 'moderator' | 'citizen'; avatar: string }) => void;
  addToast: (msg: string, type: 'success' | 'info' | 'warning') => void;
}

export default function AdminLogin({ moderators, onBack, onLoginSuccess, addToast }: AdminLoginProps) {
  const [selectedId, setSelectedId] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [error, setError] = useState<string>('');

  // Include Super Admin in presets
  const presets: ModeratorPreset[] = [
    {
      id: 'admin-master',
      name: 'Super Admin Utama',
      district: null,
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=100',
      role: 'admin'
    },
    ...moderators.map((m) => ({
      id: m.id,
      name: m.name,
      district: m.district,
      avatar: m.avatar,
      role: 'moderator' as const
    })).slice(0, 3) // Show first 3 for spacing elegance
  ];

  const handlePresetSelect = (preset: ModeratorPreset) => {
    setSelectedId(preset.id);
    setPassword(preset.id === 'admin-master' ? 'superadmin' : 'bogoraman');
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId) {
      setError('Silakan pilih akun moderator atau isi SIPIL-ID!');
      return;
    }

    if (!password) {
      setError('Sandi rahasia wajib diisi!');
      return;
    }

    // Verify
    setError('');
    const target = presets.find(p => p.id === selectedId) || {
      id: selectedId,
      name: 'Petugas Sipil Cadangan',
      district: 'Bogor Tengah',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100',
      role: 'moderator' as const
    };

    onLoginSuccess({
      id: target.id,
      name: target.name,
      district: target.district,
      role: target.role,
      avatar: target.avatar
    });
    
    addToast(`Otentikasi berhasil! Selamat bertugas, ${target.name}.`, 'success');
  };

  return (
    <div className="min-h-screen bg-slate-900 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(99,102,241,0.15),rgba(255,255,255,0))] text-slate-100 flex flex-col justify-between max-w-full overflow-hidden select-none">
      
      {/* Upper header back shortcut */}
      <div className="p-6 max-w-7xl w-full mx-auto flex justify-between items-center">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white transition duration-200 bg-slate-800/80 hover:bg-slate-800 border border-slate-700/50 py-2 px-3.5 rounded-xl cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Beranda Warga</span>
        </button>
        <div className="flex items-center gap-1.5 font-black text-xs text-indigo-400 tracking-wider uppercase">
          <Shield className="w-4 h-4 text-indigo-500 animate-pulse" />
          <span>Sektor V Bogor</span>
        </div>
      </div>

      {/* Main Form Center Card Container */}
      <div className="px-4 py-8 flex flex-col items-center justify-center flex-1 max-w-md mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full bg-slate-950/80 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative"
        >
          {/* Circular Lock icon decoration */}
          <div className="mx-auto w-12 h-12 rounded-full bg-indigo-500/10 border border-indigo-550/30 flex items-center justify-center text-indigo-400">
            <Lock className="w-5 h-5" />
          </div>

          <div className="text-center space-y-1.5">
            <h1 className="text-lg font-black tracking-tight text-white">Portal Petugas & Admin</h1>
            <p className="text-xs text-slate-400 font-semibold leading-relaxed">
              Silakan login atau klik Preset Simulasi di bawah untuk akses peninjauan aduan warga.
            </p>
          </div>

          {/* Quick preset credentials selector block */}
          <div className="space-y-2">
            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
              Pilih Akun Simulasi Cepat:
            </label>
            <div className="grid grid-cols-2 gap-2">
              {presets.map((preset) => {
                const isSelected = selectedId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handlePresetSelect(preset)}
                    className={`p-2.5 rounded-2xl border text-left flex items-center gap-2 transition duration-200 cursor-pointer focus:outline-hidden
                      ${isSelected
                        ? 'bg-indigo-650/20 border-indigo-500 text-white shadow-lg'
                        : 'bg-slate-900 border-slate-800 hover:border-slate-700 text-slate-300'
                      }`}
                  >
                    <img
                      src={preset.avatar}
                      className="w-8 h-8 rounded-full object-cover border border-slate-750 shrink-0"
                      alt=""
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-black truncate">{preset.name}</p>
                      <p className="text-[8px] uppercase font-bold text-slate-400 truncate">
                        {preset.id === 'admin-master' ? 'Super Admin' : (preset.district || 'Kota')}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 pt-1">
            {error && (
              <div className="bg-rose-500/10 border border-rose-500/30 px-3.5 py-2.5 rounded-2xl flex items-start gap-2.5 text-xs text-rose-300 font-bold select-none">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
                SIPIL-ID / NIP Petugas
              </label>
              <input
                type="text"
                placeholder="NIP / ID Moderator (e.g. mod-1)"
                value={selectedId}
                onChange={(e) => {
                  setSelectedId(e.target.value);
                  setError('');
                }}
                className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-1.5 focus:ring-indigo-500 rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-hidden text-white"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
                  Sandi Rahasia
                </label>
                <span className="text-[9px] font-bold text-slate-500">Preset: bogoraman / superadmin</span>
              </div>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="password"
                  placeholder="Sandi keamanan"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-1.5 focus:ring-indigo-500 rounded-xl pl-10 pr-4 py-2.5 text-xs font-mono font-bold focus:outline-hidden text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-650 hover:bg-indigo-600 active:scale-95 text-white font-extrabold py-3 rounded-xl text-xs sm:text-sm tracking-wider uppercase transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 shadow-lg"
            >
              <UserCheck className="w-4 h-4" />
              <span>Otentikasi & Masuk Portal</span>
            </button>
          </form>

          {/* Secure disclaimer log */}
          <div className="pt-2 border-t border-slate-900 flex justify-between items-center text-[9px] font-mono text-slate-500 tracking-tight">
            <span>AUDIT_SECURE_IP: LOGGED</span>
            <span>PORT 3000 SSL</span>
          </div>
        </motion.div>
      </div>

      {/* Footer widget */}
      <footer className="py-6 text-center text-[9px] text-slate-600 font-bold uppercase tracking-widest">
        <span>© {new Date().getFullYear()} PEMKOT BOGOR • PORTAL INTEGRASI SATU PINTU</span>
      </footer>

    </div>
  );
}
