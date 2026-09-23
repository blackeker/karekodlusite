'use client';

import React from 'react';

export default function LoadingScreen({
  karanlikMod = true,
  mesaj = 'Menü ve Lezzetler Yükleniyor',
  altMesaj = 'Sırrı Lezzetinde Gizli...'
}) {
  return (
    <div
      className={`min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden transition-colors duration-500 select-none ${
        karanlikMod ? 'bg-zinc-950 text-white' : 'bg-stone-50 text-stone-900'
      }`}
    >
      {/* Arka Plan Yumuşak Altın Işık Halesi */}
      <div
        className="absolute w-96 h-96 rounded-full pointer-events-none blur-3xl opacity-20 -z-0"
        style={{
          background: 'radial-gradient(circle, rgba(245, 158, 11, 0.45) 0%, rgba(217, 119, 6, 0.1) 50%, transparent 75%)'
        }}
      />

      <div className="relative z-10 flex flex-col items-center max-w-xs text-center space-y-5">
        {/* Buhar Efekti (Steam) */}
        <div className="relative w-16 h-8 flex justify-center space-x-2 -mb-2 pointer-events-none">
          <svg className="w-3 h-8 text-amber-400/80 animate-steam-1" viewBox="0 0 10 30" fill="none">
            <path
              d="M5 25C2 20 8 15 5 10C2 5 8 0 5 0"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <svg className="w-3.5 h-8 text-amber-300 animate-steam-2" viewBox="0 0 10 30" fill="none">
            <path
              d="M5 25C8 20 2 15 5 10C8 5 2 0 5 0"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
          <svg className="w-3 h-8 text-amber-500/80 animate-steam-3" viewBox="0 0 10 30" fill="none">
            <path
              d="M5 25C3 20 7 15 5 10C3 5 7 0 5 0"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* Dönen Çift Altın Halka ve Merkez Logo */}
        <div className="relative w-28 h-28 flex items-center justify-center">
          {/* Dış Dönen İnce Halka (Saat Yönünde) */}
          <div className="absolute inset-0 rounded-full border-2 border-amber-500/20 border-t-amber-400 border-r-amber-500/60 animate-[spin_3s_linear_infinite]" />

          {/* İç Ters Dönen İnce Halka (Saat Yönünün Tersinde) */}
          <div className="absolute inset-2 rounded-full border border-amber-500/20 border-b-amber-300 border-l-amber-400/70 animate-[spin_2s_linear_infinite_reverse]" />

          {/* Merkez CAFE SIR Logo Rozeti */}
          <div className="relative w-20 h-20 rounded-full bg-stone-900 border-2 border-amber-500/80 p-2.5 shadow-[0_0_35px_rgba(245,158,11,0.35)] flex items-center justify-center transform transition-transform hover:scale-105">
            <img
              src="/logo.png"
              alt="CAFE SIR Logo"
              className="w-full h-full object-contain filter drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]"
              onError={(e) => {
                // Logo yüklenemezse kahve ikonu fallback'i
                e.target.style.display = 'none';
              }}
            />
          </div>
        </div>

        {/* Metin & Marka Başlığı */}
        <div className="space-y-1.5 pt-1">
          <h2 className="text-base font-black tracking-[0.25em] uppercase bg-gradient-to-r from-amber-200 via-amber-400 to-amber-600 bg-clip-text text-transparent">
            CAFE SIR
          </h2>

          <div className="flex items-center justify-center space-x-1 text-xs font-bold text-amber-500/90">
            <span>{mesaj}</span>
            <span className="inline-flex space-x-0.5 ml-1">
              <span className="w-1 h-1 rounded-full bg-amber-400 animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-1 h-1 rounded-full bg-amber-400 animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-1 h-1 rounded-full bg-amber-400 animate-bounce" style={{ animationDelay: '300ms' }} />
            </span>
          </div>

          {altMesaj && (
            <p className="text-[11px] font-medium text-stone-400 tracking-wider italic">
              {altMesaj}
            </p>
          )}
        </div>

        {/* İnce Altın Shimmer Yükleme Çubuğu */}
        <div className="w-40 h-1 bg-stone-800/80 border border-stone-700/60 rounded-full overflow-hidden relative">
          <div className="w-20 h-full bg-gradient-to-r from-transparent via-amber-400 to-transparent rounded-full animate-shimmer-slide" />
        </div>
      </div>
    </div>
  );
}

