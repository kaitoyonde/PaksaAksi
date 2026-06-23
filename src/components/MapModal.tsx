/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { X, MapPin, Info } from 'lucide-react';
import { CivicIssue } from '../types';

interface MapModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedIssue: CivicIssue;
  allIssues: CivicIssue[];
  onFocusIssue: (id: string) => void;
}

export default function MapModal({
  isOpen,
  onClose,
  selectedIssue,
  allIssues,
  onFocusIssue,
}: MapModalProps) {
  const [leafletLoaded, setLeafletLoaded] = useState(false);
  const mapRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Load Leaflet assets dynamically from CDN
  useEffect(() => {
    if (!isOpen) return;

    if ((window as any).L) {
      setLeafletLoaded(true);
      return;
    }

    // Append Leaflet styles
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    link.crossOrigin = 'anonymous';
    link.onerror = (e) => {
      console.warn("Leaflet CSS failed to load gracefully. Mapping features might have degraded styles.", e);
    };
    document.head.appendChild(link);

    // Append Leaflet script
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.crossOrigin = 'anonymous';
    script.onload = () => {
      setLeafletLoaded(true);
    };
    script.onerror = (e) => {
      console.error("Leaflet JS failed to load gracefully:", e);
      setLeafletLoaded(false);
    };
    document.body.appendChild(script);
  }, [isOpen]);

  // Render & Update Map Object
  useEffect(() => {
    if (!isOpen || !leafletLoaded || !containerRef.current) return;

    const L = (window as any).L;
    if (!L) return;

    // Reset map instance if exists
    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    // Initialize Map centered on selected issue coordinate
    const map = L.map(containerRef.current, {
      zoomControl: true,
      scrollWheelZoom: true,
    }).setView([selectedIssue.latitude, selectedIssue.longitude], 15);
    mapRef.current = map;

    // OpenStreetMap standard tile layer
    L.tileLayer('https://{s}.tile.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors',
    }).addTo(map);

    // Define custom marker generator
    const getMarkerIcon = (stage: string, isCurrent: boolean) => {
      let colorClass = 'bg-amber-500 border-amber-200 text-amber-700';
      if (stage === 'acknowledged') colorClass = 'bg-blue-600 border-blue-200 text-blue-100';
      if (stage === 'resolved') colorClass = 'bg-emerald-600 border-emerald-200 text-emerald-100';
      if (stage === 'pending') colorClass = 'bg-orange-500 border-orange-200 text-orange-100 animate-pulse';

      const outline = isCurrent ? 'ring-4 ring-indigo-500 ring-offset-2 scale-110' : 'shadow-md';

      return L.divIcon({
        className: 'custom-map-marker',
        html: `<div class="w-8 h-8 rounded-full ${colorClass} border-2 ${outline} flex items-center justify-center font-bold text-xs">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-map-pin"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.74a1.095 1.095 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
        </div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -32],
      });
    };

    // Plot all markers
    allIssues.forEach((issue) => {
      const isSelected = issue.id === selectedIssue.id;
      const marker = L.marker([issue.latitude, issue.longitude], {
        icon: getMarkerIcon(issue.stage, isSelected),
        zIndexOffset: isSelected ? 1000 : 0,
      }).addTo(map);

      // Construct interactive popup box (Indonesian Translated)
      const popupDiv = document.createElement('div');
      popupDiv.className = 'p-2 max-w-[240px] font-sans antialiased text-xs text-slate-800 leading-normal';
      
      const badgeColor = 
        issue.stage === 'reported' ? 'bg-amber-50 text-amber-700 border-amber-200' :
        issue.stage === 'acknowledged' ? 'bg-blue-50 text-blue-700 border-blue-200' :
        'bg-emerald-50 text-emerald-700 border-emerald-200';

      popupDiv.innerHTML = `
        <div class="relative rounded-lg overflow-hidden mb-2">
          <img src="${issue.imageUrl}" alt="${issue.title}" class="w-full h-24 object-cover" />
          <span class="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full text-[10px] font-extrabold border uppercase ${badgeColor}">
            ${issue.category}
          </span>
        </div>
        <div class="font-bold text-slate-900 text-sm mb-1 line-clamp-1">${issue.title}</div>
        <div class="text-slate-500 mb-2 truncate">${issue.locationName}</div>
        <div class="flex items-center justify-between border-t border-slate-100 pt-2 mt-2">
          <span class="text-[10px] text-slate-400 font-bold">Jarak ${issue.distanceMetres}m</span>
          <button id="map-modal-btn-${issue.id}" class="bg-blue-600 hover:bg-blue-700 text-white font-extrabold px-2.5 py-1 rounded-md transition-all text-[10px] cursor-pointer">
            Lihat Laporan
          </button>
        </div>
      `;

      marker.bindPopup(popupDiv);

      marker.on('popupopen', () => {
        const btn = document.getElementById(`map-modal-btn-${issue.id}`);
        if (btn) {
          btn.addEventListener('click', () => {
            onFocusIssue(issue.id);
            onClose();
          });
        }
      });

      if (isSelected) {
        marker.openPopup();
      }
    });

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [isOpen, leafletLoaded, selectedIssue, allIssues, onClose, onFocusIssue]);

  if (!isOpen) return null;

  return (
    <div id="osm-map-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
      />

      {/* Modal Container */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 15 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 15 }}
        className="relative bg-white dark:bg-slate-900 w-full max-w-4xl h-[85vh] sm:h-[75vh] rounded-2.5xl overflow-hidden shadow-2xl border border-slate-100 dark:border-slate-800 flex flex-col"
      >
        {/* Header toolbar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md z-10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/40 rounded-xl text-indigo-600 dark:text-indigo-400">
              <MapPin className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-950 dark:text-slate-50 text-sm sm:text-base flex items-center gap-2">
                Peta Keresahan Warga Interaktif
              </h3>
              <p className="text-xs text-slate-500 hover:text-slate-700 font-semibold select-none">
                Menampilkan {allIssues.length} lokasi laporan kerusakan di sekitar Koordinat Anda
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Info Banner */}
        <div className="bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800 px-6 py-2 flex items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400 select-none font-bold">
          <Info className="w-4 h-4 text-indigo-500 shrink-0" />
          <span>Klik pin warna untuk rincian bukti foto masalah. Keterangan Pin: 
            <span className="inline-flex items-center gap-1 mx-1 text-amber-600 font-bold"><span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>Dilaporkan</span>|
            <span className="inline-flex items-center gap-1 mx-1 text-blue-600 font-bold"><span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>Ditanggapi</span>|
            <span className="inline-flex items-center gap-1 mx-1 text-emerald-600 font-bold"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>Tuntas Selesai</span>
          </span>
        </div>

        {/* Map Stage Element */}
        <div className="flex-1 w-full bg-slate-100 dark:bg-slate-950 relative">
          {!leafletLoaded && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
              <div className="w-8 h-8 rounded-full border-3 border-indigo-500 border-t-transparent animate-spin"></div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                Memuat Lapisan Sistem OpenStreetMap...
              </p>
            </div>
          )}
          <div ref={containerRef} className="w-full h-full z-0" />
        </div>

        {/* Selected Issue Preview Bar */}
        <div className="bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 p-4 shrink-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex gap-3">
            <img
              src={selectedIssue.imageUrl}
              alt={selectedIssue.title}
              className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
            <div>
              <div className="font-extrabold text-slate-900 dark:text-slate-100 text-sm line-clamp-1">{selectedIssue.title}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 pt-0.5">
                <MapPin className="w-3.5 h-3.5 text-rose-500" />
                <span>{selectedIssue.locationName}</span>
              </div>
            </div>
          </div>
          <button
            onClick={() => {
              onFocusIssue(selectedIssue.id);
              onClose();
            }}
            className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 hover:shadow-lg dark:bg-blue-500 dark:hover:bg-blue-650 text-white font-extrabold py-2 px-5 rounded-xl text-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            Fokus ke Kartu Laporan
          </button>
        </div>
      </motion.div>
    </div>
  );
}
