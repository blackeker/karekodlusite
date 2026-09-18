'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Coffee, Search, QrCode, X, Printer, MapPin, Phone, Sparkles } from 'lucide-react';

export default function AnaSayfa() {
  const yonlendir = useRouter();
  const [menuVerisi, setMenuVerisi] = useState(null);
  const [seciliKategori, setSeciliKategori] = useState('all');
  const [aramaMetni, setAramaMetni] = useState('');
  const [qrAcik, setQrAcik] = useState(false);
  const [qrAdresi, setQrAdresi] = useState('');
  const [tiklamaSayisi, setTiklamaSayisi] = useState(0);
  const zamanlayici = useRef(null);

  useEffect(() => {
    menuCek();
  }, []);

  const menuCek = async () => {
    try {
      const cev = await fetch('/api/menu');
      const veri = await cev.json();
      setMenuVerisi(veri);
    } catch (hata) {}
  };

  const logoTikla = () => {
    const sonraki = tiklamaSayisi + 1;
    if (sonraki >= 3) {
      setTiklamaSayisi(0);
      if (zamanlayici.current) clearTimeout(zamanlayici.current);
      yonlendir.push('/admin');
    } else {
      setTiklamaSayisi(sonraki);
      if (zamanlayici.current) clearTimeout(zamanlayici.current);
      zamanlayici.current = setTimeout(() => {
        setTiklamaSayisi(0);
      }, 1000);
    }
  };

  const qrAc = () => {
    if (typeof window !== 'undefined') {
      setQrAdresi(window.location.href);
      setQrAcik(true);
    }
  };

  if (!menuVerisi) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cafe-50">
        <div className="flex flex-col items-center space-y-3">
          <Coffee className="w-10 h-10 text-cafe-500 animate-bounce" />
          <p className="text-cafe-600 font-medium tracking-wide text-sm">CAFE SIR Yukleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-16 bg-stone-50">
      <header className="bg-cafe-900 text-stone-100 py-7 px-4 rounded-b-3xl shadow-xl border-b border-stone-800">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div 
            onClick={logoTikla}
            className="flex items-center space-x-3 cursor-pointer select-none group"
            title="CAFE SIR"
          >
            <div className="p-3 bg-stone-800/80 rounded-2xl group-hover:scale-105 transition-transform border border-stone-700/50">
              <Coffee className="w-7 h-7 text-cafe-400" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-wide text-white font-sans">
                {menuVerisi.restaurant?.name || 'CAFE SIR'}
              </h1>
              <p className="text-xs text-stone-400 font-normal">
                {menuVerisi.restaurant?.slogan || 'Sirri Lezzetinde Gizli...'}
              </p>
            </div>
          </div>

          <button
            onClick={qrAc}
            className="flex items-center space-x-2 bg-stone-800/90 hover:bg-stone-700 text-stone-200 px-4 py-2.5 rounded-full text-xs font-semibold border border-stone-700 transition-all shadow-sm active:scale-95"
          >
            <QrCode className="w-4 h-4 text-cafe-400" />
            <span>Masa QR</span>
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 mt-6">
        {/* Kategori Sekmeleri */}
        <section className="sticky top-0 z-30 bg-stone-50/95 backdrop-blur-md py-3 -mx-4 px-4 border-b border-stone-200/80 mb-6 shadow-sm">
          <div className="flex space-x-2 overflow-x-auto no-scrollbar max-w-3xl mx-auto">
            <button
              onClick={() => {
                setSeciliKategori('all');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`flex items-center space-x-1.5 whitespace-nowrap px-4 py-2 rounded-full text-xs font-bold transition-all ${
                seciliKategori === 'all'
                  ? 'bg-cafe-600 text-white shadow-md shadow-cafe-600/20 scale-105'
                  : 'bg-white text-stone-700 border border-stone-200/90 hover:bg-stone-100'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Tüm Ürünler</span>
            </button>

            {(menuVerisi.categories || []).map((kat) => (
              <button
                key={kat.id}
                onClick={() => {
                  setSeciliKategori(kat.id);
                  const eleman = document.getElementById(`kategori-${kat.id}`);
                  if (eleman) {
                    const y = eleman.getBoundingClientRect().top + window.scrollY - 130;
                    window.scrollTo({ top: y, behavior: 'smooth' });
                  }
                }}
                className={`flex items-center space-x-1.5 whitespace-nowrap px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  seciliKategori === kat.id
                    ? 'bg-cafe-600 text-white shadow-md shadow-cafe-600/20 scale-105'
                    : 'bg-white text-stone-700 border border-stone-200/90 hover:bg-stone-100'
                }`}
              >
                {kat.icon?.includes('/') ? (
                  <img src={kat.icon} alt={kat.name} className="w-4 h-4 object-cover rounded-full" />
                ) : (
                  <span className="text-sm">{kat.icon}</span>
                )}
                <span>{kat.name}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Arama Çubuğu */}
        <section className="mb-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
            <input
              type="text"
              value={aramaMetni}
              onChange={(e) => setAramaMetni(e.target.value)}
              placeholder="Kahve, tatlı veya atıştırmalık ara..."
              className="w-full pl-11 pr-4 py-3 bg-white border border-stone-200/90 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-cafe-500/30 focus:border-cafe-500 transition-all shadow-sm text-stone-800 placeholder-stone-400"
            />
          </div>
        </section>

        {/* Ürün Listeleri */}
        <section className="space-y-8">
          {(menuVerisi.categories || [])
            .filter((kat) => seciliKategori === 'all' || seciliKategori === kat.id)
            .map((kat) => {
              const katUrunleri = (menuVerisi.items || []).filter((u) => {
                const katMatch = u.category === kat.id;
                const aramaMatch = u.name.toLowerCase().includes(aramaMetni.toLowerCase());
                return katMatch && aramaMatch;
              });

              if (katUrunleri.length === 0) return null;

              return (
                <div key={kat.id} id={`kategori-${kat.id}`} className="scroll-mt-36">
                  <div className="flex items-center justify-between mb-3 pb-2 border-b border-stone-200/70">
                    <div className="flex items-center space-x-2">
                      {kat.icon?.includes('/') ? (
                        <img src={kat.icon} alt={kat.name} className="w-5 h-5 object-cover rounded-full" />
                      ) : (
                        <span className="text-lg">{kat.icon}</span>
                      )}
                      <h2 className="text-base font-extrabold text-stone-800">{kat.name}</h2>
                    </div>
                    <span className="text-[11px] font-semibold text-stone-400 bg-stone-100 px-2.5 py-0.5 rounded-full">
                      {katUrunleri.length} Çeşit
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {katUrunleri.map((urun) => (
                      <div
                        key={urun.id}
                        className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between group"
                      >
                        <div>
                          <div className="relative h-44 bg-stone-100 overflow-hidden">
                            <img
                              src={urun.image}
                              alt={urun.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              onError={(e) => {
                                e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80';
                              }}
                            />
                            <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1">
                              {(urun.tags || []).map((etiket, i) => (
                                <span
                                  key={i}
                                  className="bg-stone-900/80 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-sm"
                                >
                                  {etiket}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="p-4">
                            <h3 className="font-bold text-stone-900 text-base leading-snug">
                              {urun.name}
                            </h3>
                          </div>
                        </div>

                        <div className="px-4 pb-4 pt-1 flex items-center justify-between border-t border-stone-100 mt-auto">
                          <span className="text-lg font-black text-cafe-600">
                            {urun.price} TL
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
        </section>
      </main>

      <footer className="mt-12 text-center text-xs text-stone-400 space-y-1">
        <div className="flex items-center justify-center space-x-3 text-stone-500">
          <span className="flex items-center"><MapPin className="w-3.5 h-3.5 mr-1 text-cafe-500" /> {menuVerisi.restaurant?.address}</span>
          <span>•</span>
          <span className="flex items-center"><Phone className="w-3.5 h-3.5 mr-1 text-cafe-500" /> {menuVerisi.restaurant?.phone}</span>
        </div>
        <p 
          onClick={() => yonlendir.push('/admin')}
          className="cursor-pointer hover:text-stone-600 transition-colors pt-2"
        >
          CAFE SIR
        </p>
      </footer>

      {qrAcik && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 max-w-xs w-full text-center relative shadow-2xl">
            <button
              onClick={() => setQrAcik(false)}
              className="absolute top-4 right-4 text-stone-400 hover:text-stone-700"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-stone-900 mb-1">Masa QR Kodunuz</h3>
            <p className="text-xs text-stone-500 mb-4">Müşterileriniz bu QR kod ile menüye ulaşır.</p>

            <div className="bg-stone-50 p-4 rounded-2xl mb-4 border border-stone-100 flex justify-center">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrAdresi)}`}
                alt="QR Kodu"
                className="w-44 h-44 rounded-xl"
              />
            </div>

            <p className="text-[11px] text-stone-400 break-all mb-4 bg-stone-50 p-2 rounded-lg">{qrAdresi}</p>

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
