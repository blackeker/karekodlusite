'use client';

import { useState, useEffect } from 'react';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Coffee, Search, QrCode, X, Printer, MapPin, Phone, Sparkles } from 'lucide-react';

export default function Home() {
  const router = useRouter();
  const [menuData, setMenuData] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showQrModal, setShowQrModal] = useState(false);
  const [qrUrl, setQrUrl] = useState('');
  const [clickCount, setClickCount] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    try {
      const res = await fetch('/api/menu');
      const data = await res.json();
      setMenuData(data);
    } catch (err) {
      console.error('Menü verisi okunamadı:', err);
    }
  };

  const handleLogoClick = () => {
    setClickCount((prev) => {
      const newCount = prev + 1;
      if (newCount >= 3) {
        router.push('/admin');
        return 0;
      }
      setTimeout(() => setClickCount(0), 1000);
      return newCount;
    });
    const nextCount = clickCount + 1;
    if (nextCount >= 3) {
      setClickCount(0);
      if (timerRef.current) clearTimeout(timerRef.current);
      router.push('/admin');
    } else {
      setClickCount(nextCount);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setClickCount(0);
      }, 1000);
    }
  };

  const handleOpenQr = () => {
    if (typeof window !== 'undefined') {
      const current = window.location.href;
      setQrUrl(current);
      setShowQrModal(true);
    }
  };

  if (!menuData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cafe-50">
        <div className="flex flex-col items-center space-y-3">
          <Coffee className="w-10 h-10 text-cafe-500 animate-bounce" />
          <p className="text-cafe-600 font-medium tracking-wide text-sm">CAFE SIR Yükleniyor...</p>
        </div>
      </div>
    );
  }

  const filteredItems = (menuData.items || []).filter((item) => {
    const matchesCat = activeCategory === 'all' || item.category === activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="min-h-screen pb-16">
      {/* Header */}
      <header className="bg-cafe-900 text-stone-100 py-7 px-4 rounded-b-3xl shadow-xl border-b border-stone-800">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div 
            onClick={handleLogoClick}
            className="flex items-center space-x-3 cursor-pointer select-none group"
            title="CAFE SIR"
          >
            <div className="p-3 bg-stone-800/80 rounded-2xl group-hover:scale-105 transition-transform border border-stone-700/50">
              <Coffee className="w-7 h-7 text-cafe-400" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-wide text-white font-sans">
                {menuData.restaurant?.name || 'CAFE SIR'}
              </h1>
              <p className="text-xs text-stone-400 font-normal">
                {menuData.restaurant?.slogan || 'Sırrı Lezzetinde Gizli...'}
              </p>
            </div>
          </div>

          <button
            onClick={handleOpenQr}
            className="flex items-center space-x-2 bg-stone-800/90 hover:bg-stone-700 text-stone-200 px-4 py-2.5 rounded-full text-xs font-semibold border border-stone-700 transition-all shadow-sm active:scale-95"
          >
            <QrCode className="w-4 h-4 text-cafe-400" />
            <span>Masa QR</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-3xl mx-auto px-4 mt-6">
        
        {/* Categories Bar */}
        <section className="mb-6">
          <div className="flex space-x-2 overflow-x-auto no-scrollbar py-1">
            <button
              onClick={() => setActiveCategory('all')}
              className={`flex items-center space-x-1.5 whitespace-nowrap px-4 py-2.5 rounded-full text-xs font-bold transition-all shadow-sm ${
                activeCategory === 'all'
                  ? 'bg-cafe-500 text-white shadow-cafe-500/20'
                  : 'bg-white text-stone-700 border border-stone-200/80 hover:bg-stone-100'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Tümü</span>
            </button>

            {(menuData.categories || []).map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`whitespace-nowrap px-4 py-2.5 rounded-full text-xs font-bold transition-all shadow-sm ${
                  activeCategory === cat.id
                    ? 'bg-cafe-500 text-white shadow-cafe-500/20'
                    : 'bg-white text-stone-700 border border-stone-200/80 hover:bg-stone-100'
                }`}
              >
                <span>{cat.icon}</span>
                <span className="ml-1.5">{cat.name}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Search Bar */}
        <section className="mb-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Kahve, tatlı veya atıştırmalık ara..."
              className="w-full pl-11 pr-4 py-3 bg-white border border-stone-200/90 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-cafe-500/30 focus:border-cafe-500 transition-all shadow-sm text-stone-800 placeholder-stone-400"
            />
          </div>
        </section>

        {/* Menu Grid */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-stone-800">
              {activeCategory === 'all'
                ? 'Tüm Lezzetler'
                : (menuData.categories || []).find((c) => c.id === activeCategory)?.name || 'Kategori'}
            </h2>
            <span className="text-xs font-semibold text-stone-400 bg-stone-100 px-2.5 py-1 rounded-full">
              {filteredItems.length} Çeşit
            </span>
          </div>

          {filteredItems.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-stone-200">
              <Coffee className="w-10 h-10 text-stone-300 mx-auto mb-2" />
              <p className="text-sm font-medium text-stone-500">Aradığınız kriterlere uygun ürün bulunamadı.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between group"
                >
                  <div>
                    <div className="relative h-44 bg-stone-100 overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80';
                        }}
                      />
                      <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1">
                        {(item.tags || []).map((tag, idx) => (
                          <span
                            key={idx}
                            className="bg-stone-900/80 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-sm"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="p-4">
                      <h3 className="font-bold text-stone-900 text-base leading-snug">
                        {item.name}
                      </h3>
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-1 flex items-center justify-between border-t border-stone-100 mt-auto">
                    <span className="text-lg font-black text-cafe-600">
                      {item.price} TL
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-12 text-center text-xs text-stone-400 space-y-1">
        <div className="flex items-center justify-center space-x-3 text-stone-500">
          <span className="flex items-center"><MapPin className="w-3.5 h-3.5 mr-1 text-cafe-500" /> {menuData.restaurant?.address}</span>
          <span>•</span>
          <span className="flex items-center"><Phone className="w-3.5 h-3.5 mr-1 text-cafe-500" /> {menuData.restaurant?.phone}</span>
        </div>
        <p 
          onClick={() => router.push('/admin')}
          className="cursor-pointer hover:text-stone-600 transition-colors pt-2"
        >
          © 2026 CAFE SIR • Dijital Menü Sistemi
        </p>
      </footer>

      {/* QR Modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 max-w-xs w-full text-center relative shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowQrModal(false)}
              className="absolute top-4 right-4 text-stone-400 hover:text-stone-700"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-stone-900 mb-1">Masa QR Kodunuz</h3>
            <p className="text-xs text-stone-500 mb-4">Müşterileriniz bu QR kod ile anında menüye ulaşır.</p>

            <div className="bg-stone-50 p-4 rounded-2xl mb-4 border border-stone-100 flex justify-center">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrUrl)}`}
                alt="QR Kodu"
                className="w-44 h-44 rounded-xl"
              />
            </div>

            <p className="text-[11px] text-stone-400 break-all mb-4 bg-stone-50 p-2 rounded-lg">{qrUrl}</p>

            <button
              onClick={() => window.print()}
              className="w-full flex items-center justify-center space-x-2 bg-cafe-500 hover:bg-cafe-600 text-white py-2.5 rounded-xl text-xs font-bold transition-all shadow-md active:scale-95"
            >
              <Printer className="w-4 h-4" />
              <span>Kodu Yazdır</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

