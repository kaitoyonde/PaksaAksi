/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, Eye } from 'lucide-react';

interface BeforeAfterSliderProps {
  beforeImage: string;
  afterImage: string;
}

export default function BeforeAfterSlider({ beforeImage, afterImage }: BeforeAfterSliderProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [activeSegment, setActiveSegment] = useState<'before' | 'after'>('before');

  const scrollTo = (target: 'before' | 'after') => {
    if (!scrollContainerRef.current) return;
    const container = scrollContainerRef.current;
    const items = container.querySelectorAll('[data-snap-item]');
    if (items.length >= 2) {
      const index = target === 'before' ? 0 : 1;
      const targetElement = items[index] as HTMLElement;
      container.scrollTo({
        left: targetElement.offsetLeft - container.offsetLeft,
        behavior: 'smooth'
      });
      setActiveSegment(target);
    }
  };

  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollLeft, clientWidth } = scrollContainerRef.current;
    // Threshold is 50% scroll
    if (scrollLeft > clientWidth / 2) {
      setActiveSegment('after');
    } else {
      setActiveSegment('before');
    }
  };

  return (
    <div className="relative w-full group">
      {/* Scroll indicator header */}
      <div className="flex items-center justify-between mb-2 px-1">
        <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest flex items-center gap-1">
          <Eye className="w-3 h-3 text-slate-400" />
          Komparasi Hasil Kerja
        </span>
        <div className="flex items-center gap-1.5 bg-slate-100 p-0.5 rounded-lg border border-slate-200">
          <button
            onClick={() => scrollTo('before')}
            className={`px-2 py-0.5 rounded text-[9px] font-extrabold transition-all uppercase tracking-wider ${
              activeSegment === 'before'
                ? 'bg-white text-amber-600 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Sebelum
          </button>
          <button
            onClick={() => scrollTo('after')}
            className={`px-2 py-0.5 rounded text-[9px] font-extrabold transition-all uppercase tracking-wider ${
              activeSegment === 'after'
                ? 'bg-white text-emerald-600 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Sesudah
          </button>
        </div>
      </div>

      {/* Main Snap Scrolling Area */}
      <div className="relative">
        <div 
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="relative w-full h-80 rounded-2xl flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-smooth select-none scrollbar-none bg-slate-100"
          style={{ scrollbarWidth: 'none' }}
        >
          {/* Section 1: BEFORE */}
          <div 
            data-snap-item
            className="snap-start shrink-0 w-full h-full relative rounded-2xl overflow-hidden border border-slate-200"
          >
            <img 
              src={beforeImage} 
              alt="Sebelum Perbaikan" 
              className="w-full h-full object-cover pointer-events-none"
              referrerPolicy="no-referrer"
            />
            {/* Dynamic Status Tag Overlay at top left */}
            <span className="absolute top-3 left-3 sm:top-4 sm:left-4 inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-600 border border-white/20 text-white text-[10px] sm:text-xs font-black rounded-xl shadow-md uppercase tracking-wider backdrop-blur-xs select-none z-10 font-sans">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              Tuntas
            </span>
          </div>

          {/* Section 2: AFTER */}
          <div 
            data-snap-item
            className="snap-start shrink-0 w-full h-full relative rounded-2xl overflow-hidden border border-slate-200"
          >
            <img 
               src={afterImage} 
               alt="Sesudah Perbaikan" 
               className="w-full h-full object-cover pointer-events-none"
               referrerPolicy="no-referrer"
            />
            {/* Dynamic Status Tag Overlay at top left */}
            <span className="absolute top-3 left-3 sm:top-4 sm:left-4 inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-600 border border-white/20 text-white text-[10px] sm:text-xs font-black rounded-xl shadow-md uppercase tracking-wider backdrop-blur-xs select-none z-10 font-sans">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              Tuntas
            </span>
          </div>
        </div>

        {/* Floating Navigation Dots & Indicators */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-slate-900/60 backdrop-blur-xs px-2.5 py-1.5 rounded-full z-10">
          <div 
            className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
              activeSegment === 'before' ? 'bg-amber-500 w-3' : 'bg-slate-400'
            }`} 
          />
          <div 
            className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
              activeSegment === 'after' ? 'bg-emerald-500 w-3' : 'bg-slate-400'
            }`} 
          />
        </div>

        {/* Floating Arrows for desktop/hover convenience */}
        {activeSegment === 'after' && (
          <button
            onClick={() => scrollTo('before')}
            className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 hover:bg-white text-slate-800 shadow-md flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
            aria-label="Sebelum"
          >
            <ArrowLeft className="w-4 h-4 text-slate-700 stroke-[3]" />
          </button>
        )}
        {activeSegment === 'before' && (
          <button
            onClick={() => scrollTo('after')}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 hover:bg-white text-slate-800 shadow-md flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
            aria-label="Sesudah"
          >
            <ArrowRight className="w-4 h-4 text-slate-700 stroke-[3]" />
          </button>
        )}
      </div>

      <p className="text-[9px] text-slate-400 font-extrabold text-center mt-1.5 uppercase tracking-wider select-none animate-pulse">
        ↔ Geser layar / ketuk tombol untuk komparasi hasil perbaikan warga
      </p>
    </div>
  );
}

