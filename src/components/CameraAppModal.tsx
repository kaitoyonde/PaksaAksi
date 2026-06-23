/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Camera, 
  Zap, 
  RefreshCw, 
  Sparkles, 
  Lock, 
  Unlock, 
  Image as ImageIcon,
  Check,
  AlertCircle
} from 'lucide-react';

interface CameraAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (photoDataUrl: string) => void;
}

const SIMULATOR_SCENES = [
  {
    id: 'scene-1',
    name: 'Jalan Rusak & Berlubang',
    category: 'Infrastruktur',
    url: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=600',
    gps: 'LAT: -6.5912 LON: 106.7941'
  },
  {
    id: 'scene-2',
    name: 'Sampah Menumpuk Liar',
    category: 'Lingkungan',
    url: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&q=80&w=600',
    gps: 'LAT: -6.6025 LON: 106.8048'
  },
  {
    id: 'scene-3',
    name: 'Lampu PJU Padam Malam',
    category: 'Keamanan',
    url: 'https://images.unsplash.com/photo-1509023464722-18d996393ca8?auto=format&fit=crop&q=80&w=600',
    gps: 'LAT: -6.5833 LON: 106.7932'
  }
];

export default function CameraAppModal({ isOpen, onClose, onCapture }: CameraAppModalProps) {
  const [useSimulator, setUseSimulator] = useState(false);
  const [selectedScene, setSelectedScene] = useState(SIMULATOR_SCENES[0]);
  const [cameraPermission, setCameraPermission] = useState<'pending' | 'granted' | 'denied' | 'unsupported'>('pending');
  const [isFlashActive, setIsFlashActive] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'normal' | 'mono' | 'vintage' | 'night'>('normal');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Ask for camera permission and start video stream
  useEffect(() => {
    if (!isOpen) return;

    // Reset capture states
    setCapturedImage(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraPermission('unsupported');
      setUseSimulator(true);
      return;
    }

    let activeStream: MediaStream | null = null;

    async function startCamera() {
      try {
        setCameraPermission('pending');
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { 
            facingMode: 'environment',
            width: { ideal: 1280 },
            height: { ideal: 720 }
          },
          audio: false
        });
        
        activeStream = stream;
        streamRef.current = stream;
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setCameraPermission('granted');
        setUseSimulator(false);
      } catch (err) {
        console.warn('Camera access denied or failed:', err);
        setCameraPermission('denied');
        setUseSimulator(true); // default to high quality interactive simulator
      }
    }

    startCamera();

    // Cleanup on close
    return () => {
      if (activeStream) {
        activeStream.getTracks().forEach(track => track.stop());
      }
      streamRef.current = null;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  // Handles capturing the photo frame
  const handleShutterClick = () => {
    // Play camera flash overlay animation
    setIsFlashActive(true);
    setTimeout(() => setIsFlashActive(false), 200);

    // Audio shutter cue
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.frequency.setValueAtTime(800, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.1);
    } catch (e) {
      // Audio context disabled or blocked
    }

    if (useSimulator) {
      // Simulate snapshot from selected image with chosen filter
      // Create canvas to bake filters and scene in the app
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          try {
            ctx.drawImage(img, 0, 0, 640, 480);
            
            // Apply filter modifications to snapshot
            if (activeFilter === 'mono') {
              try {
                const imgData = ctx.getImageData(0, 0, 640, 480);
                const data = imgData.data;
                for (let i = 0; i < data.length; i += 4) {
                  const grey = 0.3 * data[i] + 0.59 * data[i+1] + 0.11 * data[i+2];
                  data[i] = grey;
                  data[i+1] = grey;
                  data[i+2] = grey;
                }
                ctx.putImageData(imgData, 0, 0);
              } catch (e) {
                console.warn("Canvas filters skipped due to CORS restriction", e);
              }
            } else if (activeFilter === 'vintage') {
              try {
                const imgData = ctx.getImageData(0, 0, 640, 480);
                const data = imgData.data;
                for (let i = 0; i < data.length; i += 4) {
                  data[i] = data[i] * 1.1; // Red tint
                  data[i+2] = data[i+2] * 0.8; // Yellow tint
                }
                ctx.putImageData(imgData, 0, 0);
              } catch (e) {
                console.warn("Canvas filters skipped due to CORS restriction", e);
              }
            } else if (activeFilter === 'night') {
              try {
                const imgData = ctx.getImageData(0, 0, 640, 480);
                const data = imgData.data;
                for (let i = 0; i < data.length; i += 4) {
                  data[i] = data[i] * 0.4;
                  data[i+1] = data[i+1] * 1.4; // heavy green tint
                  data[i+2] = data[i+2] * 0.4;
                }
                ctx.putImageData(imgData, 0, 0);
              } catch (e) {
                console.warn("Canvas filters skipped due to CORS restriction", e);
              }
            }

            // Bake metadata overlays onto snapshot
            try {
              ctx.font = 'bold 12px "JetBrains Mono", monospace';
              ctx.fillStyle = '#E11D48'; // Red warning color
              ctx.fillText('KAWALKOTA LIVE APPS CAMERA', 20, 30);
              ctx.fillStyle = '#F59E0B'; // Amber
              ctx.fillText(`GPS COORDINATES: ${selectedScene.gps}`, 20, 50);
              ctx.fillText(`TIMESTAMP: ${new Date().toISOString()}`, 20, 70);
            } catch (e) {
              console.warn("Overlay text drawing failed", e);
            }

            try {
              setCapturedImage(canvas.toDataURL('image/jpeg'));
            } catch (e) {
              console.warn("toDataURL failed, using original source directly", e);
              setCapturedImage(selectedScene.url);
            }
          } catch (err) {
            console.error("Canvas rendering failed", err);
            setCapturedImage(selectedScene.url);
          }
        };
        img.src = selectedScene.url;
      }
    } else {
      // Capture live webcam element frame onto hidden canvas
      if (videoRef.current) {
        const video = videoRef.current;
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          try {
            // Flip mirror if facingMode is user (selfie), usually environment is fine
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

            // Apply selected filter
            if (activeFilter === 'mono') {
              try {
                const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const data = imgData.data;
                for (let i = 0; i < data.length; i += 4) {
                  const grey = 0.3 * data[i] + 0.59 * data[i+1] + 0.11 * data[i+2];
                  data[i] = grey;
                  data[i+1] = grey;
                  data[i+2] = grey;
                }
                ctx.putImageData(imgData, 0, 0);
              } catch (e) {
                console.warn("Mono filter failed on live video", e);
              }
            } else if (activeFilter === 'vintage') {
              try {
                const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const data = imgData.data;
                for (let i = 0; i < data.length; i += 4) {
                  data[i] = Math.min(255, data[i] * 1.15);
                  data[i+2] = data[i+2] * 0.85;
                }
                ctx.putImageData(imgData, 0, 0);
              } catch (e) {
                console.warn("Vintage filter failed on live video", e);
              }
            } else if (activeFilter === 'night') {
              try {
                const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const data = imgData.data;
                for (let i = 0; i < data.length; i += 4) {
                  data[i] = data[i] * 0.3;
                  data[i+1] = Math.min(255, data[i+1] * 1.5);
                  data[i+2] = data[i+2] * 0.3;
                }
                ctx.putImageData(imgData, 0, 0);
              } catch (e) {
                console.warn("Night filter failed on live video", e);
              }
            }

            // Bake overlay
            try {
              ctx.font = 'bold 16px "JetBrains Mono", monospace';
              ctx.fillStyle = '#2563EB'; // Blue
              ctx.fillText('KAWALKOTA LIVE CAPTURE', 25, 40);
              ctx.fillStyle = '#E2E8F0';
              ctx.fillText(`LOKASI: BOGOR KOTA, JAWA BARAT`, 25, 65);
              ctx.font = '12px "JetBrains Mono", monospace';
              ctx.fillText(`GPS: LAT -6.5971 LON 106.7974`, 25, 90);
              ctx.fillText(`WAKTU: ${new Date().toLocaleTimeString()}`, 25, 110);
            } catch (e) {
              console.warn("Text drawing failed on live snapshot", e);
            }

            setCapturedImage(canvas.toDataURL('image/jpeg'));
          } catch (err) {
            console.error("Live photo capture failed", err);
          }
        }
      }
    }
  };

  const handleUsePhoto = () => {
    if (capturedImage) {
      onCapture(capturedImage);
      // Persist that they have taken photo using the camera app at least once
      localStorage.setItem('civicwatch_taken_photo', 'true');
      onClose();
    }
  };

  const toggleCameraMode = () => {
    if (cameraPermission === 'granted') {
      setUseSimulator(!useSimulator);
    } else {
      setUseSimulator(true);
    }
  };

  return (
    <div id="camera-interface-overlay" className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Dark backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
      />

      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 10 }}
        className="relative bg-slate-900 border border-slate-800 w-full max-w-lg rounded-2.5xl overflow-hidden shadow-2xl flex flex-col h-[85vh]"
      >
        {/* Flash Overlay */}
        <AnimatePresence>
          {isFlashActive && (
            <motion.div 
              initial={{ opacity: 1 }} 
              animate={{ opacity: 0 }} 
              className="absolute inset-0 bg-white z-[120] pointer-events-none" 
              transition={{ duration: 0.15 }}
            />
          )}
        </AnimatePresence>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 shrink-0 bg-slate-950/40">
          <div className="flex items-center gap-2">
            <div className="p-1 rounded-md bg-rose-500/10">
              <Camera className="w-5 h-5 text-rose-500" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-50 text-sm tracking-tight">
                Kamera Kawal Kota
              </h3>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                {useSimulator ? 'Mode Simulasi Lapangan' : 'Mode Sensor Kamera Fisik'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-50 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Viewfinder Area */}
        <div className="flex-1 bg-black relative flex items-center justify-center overflow-hidden">
          
          {capturedImage ? (
            /* Snapshot Preview Screen */
            <div className="w-full h-full relative flex flex-col justify-between items-center p-4">
              <div className="text-[10px] bg-emerald-500/20 text-emerald-300 font-extrabold border border-emerald-500/35 uppercase py-1 px-3.5 rounded-full select-none flex items-center gap-1.5 backdrop-blur-xs">
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Foto Berhasil Diambil</span>
              </div>
              
              <div className="relative border-4 border-slate-800 shadow-2xl rounded-2xl overflow-hidden w-full max-w-[320px] aspect-[4/3] bg-slate-950 shrink-0 flex items-center justify-center">
                <img src={capturedImage} className="w-full h-full object-cover" alt="Captured screen" />
              </div>

              <div className="flex items-center gap-3 w-full max-w-xs shrink-0 py-2">
                <button
                  onClick={() => setCapturedImage(null)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-705 text-xs font-bold text-white transition hover:scale-102 cursor-pointer text-center"
                >
                  Ulangi Jepretan
                </button>
                <button
                  onClick={handleUsePhoto}
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-black text-white shadow-lg transition hover:scale-102 cursor-pointer text-center flex items-center justify-center gap-1.5"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  <span>Pakai & Buka Kunci</span>
                </button>
              </div>
            </div>
          ) : (
            /* Live Camera / Simulator Screen */
            <div className="w-full h-full absolute inset-0 flex flex-col justify-between p-4">
              
              {/* Overlay guides / Grid Lines */}
              <div className="absolute inset-x-8 top-[33%] bottom-[33%] border-y border-dashed border-white/10 pointer-events-none z-10" />
              <div className="absolute inset-y-8 left-[33%] right-[33%] border-x border-dashed border-white/10 pointer-events-none z-10" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 pointer-events-none z-10 border border-emerald-500/20 rounded-full flex items-center justify-center">
                <div className="w-1.5 h-1.5 bg-emerald-500/40 rounded-full" />
              </div>

              {/* HUD Header overlay info */}
              <div className="z-10 flex justify-between select-none p-1">
                <div className="space-y-0.5 text-[9px] font-mono font-bold text-emerald-400 tracking-wider">
                  <div>REC ● LIVE</div>
                  <div className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-ping" />
                    <span>ISO 400</span>
                  </div>
                  <div>FPS: 30</div>
                </div>

                <div className="space-y-0.5 text-right text-[9px] font-mono font-bold text-emerald-400 tracking-wider">
                  <div>FILTER: {activeFilter.toUpperCase()}</div>
                  <div>{useSimulator ? 'MODE: SIMULATOR' : 'MODE: DEVICE_CAM'}</div>
                  <div>COORD: {useSimulator ? selectedScene.gps : 'LAT -6.5971 LON 106.7974'}</div>
                </div>
              </div>

              {/* Viewfinder Media Element */}
              <div className="absolute inset-0 flex items-center justify-center">
                {useSimulator ? (
                  <img 
                    src={selectedScene.url} 
                    alt="Simulator Viewport" 
                    className={`w-full h-full object-cover transition-colors duration-305
                      ${activeFilter === 'mono' ? 'grayscale' : ''}
                      ${activeFilter === 'vintage' ? 'sepia hue-rotate-15' : ''}
                      ${activeFilter === 'night' ? 'brightness-75 contrast-125 grayscale tint-green' : ''}
                    `}
                    style={{
                      filter: activeFilter === 'night' ? 'matrix(0,1,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1) brightness(0.85) contrast(1.5)' : undefined
                    }}
                  />
                ) : (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className={`w-full h-full object-cover
                      ${activeFilter === 'mono' ? 'grayscale' : ''}
                      ${activeFilter === 'vintage' ? 'sepia duration-305' : ''}
                      ${activeFilter === 'night' ? 'brightness-75 contrast-125' : ''}
                    `}
                    style={{
                      transform: 'scaleX(1)', // flipped if facing front, back is default 1
                      filter: activeFilter === 'night' ? 'matrix(0,1.5,0,0, 0,1.5,0,0, 0,0,1.5,0, 0,0,0,1)' : undefined
                    }}
                  />
                )}
              </div>

              {/* Bottom Simulator Switch or prompt */}
              <div className="z-10 w-full flex flex-col gap-2 bg-slate-950/85 p-3 rounded-2xl border border-slate-805/50">
                {cameraPermission === 'denied' && (
                  <div className="flex items-start gap-1.5 text-amber-400 text-[10px] font-medium leading-normal mb-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>Kamera perangkat diblokir atau tidak didukung di iframe. Mengaktifkan simulator asisten beresolusi tinggi otomatis.</span>
                  </div>
                )}

                {/* Filter Selector panel */}
                <div className="flex justify-between items-center py-1">
                  <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider">Filter Lensa:</span>
                  <div className="flex gap-1.5">
                    {(['normal', 'mono', 'vintage', 'night'] as const).map((filt) => (
                      <button
                        key={filt}
                        onClick={() => setActiveFilter(filt)}
                        className={`text-[9.5px] font-bold px-2 py-1 rounded-lg border uppercase transition cursor-pointer
                          ${activeFilter === filt
                            ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
                            : 'border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                          }`}
                      >
                        {filt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Scene toggler for simulator mode */}
                {useSimulator && (
                  <div className="space-y-1 py-1 border-t border-slate-900">
                    <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest block mb-1">Pilih Target Simulasi Foto Lapangan:</span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {SIMULATOR_SCENES.map((scene) => (
                        <button
                          key={scene.id}
                          onClick={() => setSelectedScene(scene)}
                          className={`px-2 py-1.5 text-[10px] font-bold rounded-xl border text-center transition cursor-pointer truncate
                            ${selectedScene.id === scene.id
                              ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400 font-extrabold'
                              : 'border-slate-800 text-slate-400 hover:text-slate-200'
                            }`}
                        >
                          {scene.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>

        {/* Shutter Bar controls */}
        {!capturedImage && (
          <div className="bg-slate-950 p-5 shrink-0 flex items-center justify-between px-8 gap-4 border-t border-slate-800">
            {/* Left: Device Cam vs Sim Switch */}
            <button
              onClick={toggleCameraMode}
              disabled={cameraPermission !== 'granted'}
              className={`p-2.5 rounded-xl border transition cursor-pointer flex items-center gap-1.5 text-xs font-bold
                ${useSimulator
                  ? 'border-rose-900 bg-rose-500/10 text-rose-400'
                  : 'border-slate-800 text-slate-400 hover:text-slate-300'
                }`}
              title={cameraPermission !== 'granted' ? "Akses kamera ditolak" : "Ganti sensor gawai"}
            >
              <RefreshCw className="w-4 h-4" />
              <span className="hidden sm:inline">{useSimulator ? "Pakai Kamera Fisik" : "Pakai Simulator"}</span>
            </button>

            {/* Shutter circle button */}
            <button
              onClick={handleShutterClick}
              className="w-16 h-16 rounded-full border-4 border-slate-700 hover:border-slate-500 bg-white hover:bg-slate-50 active:scale-90 transition-all flex items-center justify-center cursor-pointer shadow-xl relative group"
            >
              <div className="w-12 h-12 rounded-full bg-slate-900 group-hover:scale-95 transition-transform" />
            </button>

            {/* Locked/Unlocked indication status */}
            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-bold">
              {localStorage.getItem('civicwatch_taken_photo') === 'true' ? (
                <span className="flex items-center gap-1 text-emerald-400">
                  <Unlock className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Upload Terbuka</span>
                </span>
              ) : (
                <span className="flex items-center gap-1 text-amber-400">
                  <Lock className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Upload Terkunci</span>
                </span>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
