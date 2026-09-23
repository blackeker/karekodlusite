'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Coffee, Search, QrCode, X, Printer, MapPin, Phone, Sun, Moon, Filter } from 'lucide-react';

export default function AnaSayfa() {
  const yonlendir = useRouter();
  const [menuVerisi, setMenuVerisi] = useState(null);
  const [seciliKategori, setSeciliKategori] = useState('all');
  const [seciliAltKategori, setSeciliAltKategori] = useState('all');
  const [aramaMetni, setAramaMetni] = useState('');
  const [tiklamaSayisi, setTiklamaSayisi] = useState(0);
  const [karanlikMod, setKaranlikMod] = useState(true);
  const zamanlayici = useRef(null);

  useEffect(() => {
    menuCek();
    const kayitliTema = localStorage.getItem('cafesir_theme');
    if (kayitliTema === 'light') {
      setKaranlikMod(false);
      document.documentElement.classList.remove('dark');
    } else {
      setKaranlikMod(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  const temaDegistir = () => {
    const yeniMod = !karanlikMod;
    setKaranlikMod(yeniMod);
    if (yeniMod) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('cafesir_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('cafesir_theme', 'light');
    }
  };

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

  const trKucuk = (metin) => {
    if (!metin) return '';
    return metin.toLocaleLowerCase('tr-TR').trim();
  };

  if (!menuVerisi) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${karanlikMod ? 'bg-zinc-950 text-white' : 'bg-zinc-50 text-zinc-900'}`}>
        <div className="flex flex-col items-center space-y-3">
          <Coffee className="w-10 h-10 animate-bounce text-zinc-400" />
          <p className="font-medium tracking-wide text-sm text-zinc-400">Bekleyin...</p>
        </div>
      </div>
    );
  }

  const kategoriler = menuVerisi.categories || [];
  const tumUrunler = menuVerisi.items || [];

  const aktifUrunler = tumUrunler.filter(u => {
    if (seciliKategori !== 'all' && u.category !== seciliKategori) return false;
    return true;
  });

  const altKategoriSet = new Set();
  aktifUrunler.forEach(u => {
    if (u.subcategory) altKategoriSet.add(u.subcategory);
    if (u.tags && Array.isArray(u.tags)) {
      u.tags.forEach(t => altKategoriSet.add(t));
    }
  });
  const altKategoriler = Array.from(altKategoriSet);

  const süzülenKategoriler = kategoriler.filter(kat => {
    if (seciliKategori !== 'all' && kat.id !== seciliKategori) return false;
    return true;
  });

  let toplamBulunanUrun = 0;

  return (
    <div className={`min-h-screen pb-16 transition-colors duration-300 ${karanlikMod ? 'bg-zinc-950 text-white' : 'bg-zinc-50 text-zinc-900'}`}>
      
      <header className={`py-5 px-4 shadow-xl border-b transition-colors duration-300 ${karanlikMod ? 'bg-black text-white border-zinc-800' : 'bg-white text-zinc-900 border-zinc-200'}`}>
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div 
            onClick={logoTikla}
            className="flex items-center space-x-3 cursor-pointer select-none group"
            title="CAFE SIR (Yönetim Paneli için 3 Kez Tıklayın)"
          >
            <div className="p-1 rounded-full group-hover:scale-105 transition-all duration-300 border-2 border-gold-500/80 bg-stone-950 shadow-md shadow-gold-500/10 overflow-hidden flex items-center justify-center">
              <img src="/logo.png" alt="CAFE SIR Logo" className="w-10 h-10 object-contain drop-shadow-md" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black tracking-wider uppercase font-sans">
                {menuVerisi.restaurant?.name || 'CAFE SIR'}
              </h1>
              <p className={`text-[11px] font-medium ${karanlikMod ? 'text-zinc-400' : 'text-zinc-500'}`}>
                {menuVerisi.restaurant?.slogan || 'Sırrı Lezzetinde Gizli...'}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={temaDegistir}
              className={`p-2.5 rounded-full border transition-all active:scale-95 flex items-center justify-center ${
                karanlikMod 
                  ? 'bg-zinc-900 hover:bg-zinc-800 text-amber-300 border-zinc-700' 
                  : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-900 border-zinc-300'
              }`}
              title={karanlikMod ? "Aydınlık Mod" : "Karanlık Mod"}
            >
              {karanlikMod ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      <div className={`sticky top-0 z-40 border-b backdrop-blur-md transition-colors duration-300 ${
        karanlikMod ? 'bg-zinc-950/95 border-zinc-800/80' : 'bg-white/95 border-zinc-200'
      }`}>
        <div className="max-w-3xl mx-auto px-4 py-3 space-y-2.5">
          <div className="relative">
            <Search className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${karanlikMod ? 'text-zinc-400' : 'text-zinc-500'}`} />
            <input
              type="text"
              value={aramaMetni}
              onChange={(e) => setAramaMetni(e.target.value)}
              placeholder="Kahve, tatlı veya lezzet ara..."
              className={`w-full pl-10 pr-9 py-2.5 rounded-xl text-xs sm:text-sm font-medium focus:outline-none transition-all border ${
                karanlikMod
                  ? 'bg-zinc-900 border-zinc-800 text-white placeholder-zinc-500 focus:border-gold-500'
                  : 'bg-zinc-50 border-zinc-200 text-zinc-900 placeholder-zinc-400 focus:border-gold-500'
              }`}
            />
            {aramaMetni && (
              <button
                onClick={() => setAramaMetni('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar py-0.5">
            <button
              onClick={() => {
                setSeciliKategori('all');
                setSeciliAltKategori('all');
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                seciliKategori === 'all'
                  ? 'bg-gold-500 text-stone-950 border-gold-500 shadow-md font-black'
                  : karanlikMod
                  ? 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:bg-zinc-800'
                  : 'bg-zinc-100 text-zinc-700 border-zinc-200 hover:bg-zinc-200'
              }`}
            >
              Tüm Menü
            </button>

            {kategoriler.map((kat) => {
              const isSecili = seciliKategori === kat.id;
              return (
                <button
                  key={kat.id}
                  onClick={() => {
                    setSeciliKategori(kat.id);
                    setSeciliAltKategori('all');
                  }}
                  className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                    isSecili
                      ? 'bg-gold-500 text-stone-950 border-gold-500 shadow-md font-black'
                      : karanlikMod
                      ? 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:bg-zinc-800'
                      : 'bg-zinc-100 text-zinc-700 border-zinc-200 hover:bg-zinc-200'
                  }`}
                >
                  {kat.icon?.includes('/') ? (
                    <img src={kat.icon} alt={kat.name} className="w-4 h-4 object-cover rounded-full" />
                  ) : (
                    <span>{kat.icon}</span>
                  )}
                  <span>{kat.name}</span>
                </button>
              );
            })}
          </div>

          {altKategoriler.length > 0 && (
            <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar pt-1 border-t border-dashed border-zinc-800/50">
              <span className="text-[10px] font-black uppercase tracking-wider text-gold-500/80 mr-1 flex items-center">
                <Filter className="w-3 h-3 mr-0.5" /> Alt Filtre:
              </span>
              <button
                onClick={() => setSeciliAltKategori('all')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all border ${
                  seciliAltKategori === 'all'
                    ? 'bg-stone-800 text-gold-400 border-gold-500/60 font-black'
                    : karanlikMod
                    ? 'bg-zinc-900/60 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                    : 'bg-zinc-100 text-zinc-500 border-zinc-200 hover:text-zinc-800'
                }`}
              >
                Tüm Çeşitler
              </button>
              {altKategoriler.map((alt, idx) => {
                const isAltSecili = seciliAltKategori === alt;
                return (
                  <button
                    key={idx}
                    onClick={() => setSeciliAltKategori(alt)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all border ${
                      isAltSecili
                        ? 'bg-stone-800 text-gold-400 border-gold-500/60 font-black'
                        : karanlikMod
                        ? 'bg-zinc-900/60 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                        : 'bg-zinc-100 text-zinc-500 border-zinc-200 hover:text-zinc-800'
                    }`}
                  >
                    {alt}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <main className="max-w-3xl mx-auto px-4 pt-6">
        <section className="space-y-8">
          {süzülenKategoriler.map((kat) => {
            const katUrunleri = tumUrunler.filter((u) => {
              if (u.category !== kat.id) return false;

              if (seciliAltKategori !== 'all') {
                const subMatch = u.subcategory === seciliAltKategori;
                const tagMatch = u.tags && u.tags.includes(seciliAltKategori);
                if (!subMatch && !tagMatch) return false;
              }

              if (aramaMetni) {
                const sorgu = trKucuk(aramaMetni);
                const isimMatch = trKucuk(u.name).includes(sorgu);
                const tagMatch = (u.tags || []).some(t => trKucuk(t).includes(sorgu));
                const katMatch = trKucuk(kat.name).includes(sorgu);
                if (!isimMatch && !tagMatch && !katMatch) return false;
              }

              return true;
            });

            if (katUrunleri.length === 0) return null;

            toplamBulunanUrun += katUrunleri.length;

            return (
              <div key={kat.id} id={`kategori-${kat.id}`} className="scroll-mt-36 space-y-3">
                <div className={`flex items-center justify-between pb-2 border-b ${
                  karanlikMod ? 'border-zinc-800' : 'border-zinc-200'
                }`}>
                  <div className="flex items-center space-x-2">
                    {kat.icon?.includes('/') ? (
                      <img src={kat.icon} alt={kat.name} className="w-5 h-5 object-cover rounded-full" />
                    ) : (
                      <span className="text-lg">{kat.icon}</span>
                    )}
                    <h2 className={`text-base sm:text-lg font-black tracking-tight ${karanlikMod ? 'text-white' : 'text-zinc-900'}`}>
                      {kat.name}
                    </h2>
                  </div>
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                    karanlikMod 
                      ? 'bg-zinc-900 text-zinc-400 border-zinc-800' 
                      : 'bg-zinc-100 text-zinc-600 border-zinc-200'
                  }`}>
                    {katUrunleri.length} Çeşit
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {katUrunleri.map((urun) => (
                    <div
                      key={urun.id}
                      className={`rounded-2xl p-3 border overflow-hidden transition-all duration-300 flex items-center justify-between gap-3 group hover:scale-[1.01] ${
                        karanlikMod
                          ? 'bg-zinc-900/90 border-zinc-800 text-white hover:border-gold-500/50'
                          : 'bg-white border-zinc-200 text-zinc-900 hover:border-gold-500/50 shadow-sm'
                      }`}
                    >
                      <div className="flex-1 min-w-0 flex flex-col justify-between h-full space-y-1.5">
                        <div>
                          <h3 className={`font-bold text-sm sm:text-base leading-snug truncate ${
                            karanlikMod ? 'text-white' : 'text-zinc-900'
                          }`}>
                            {urun.name}
                          </h3>

                          {(urun.tags || []).length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1">
                              {(urun.tags || []).map((etiket, i) => (
                                <span
                                  key={i}
                                  className="bg-gold-500/10 text-gold-500 border border-gold-500/30 text-[9px] font-bold px-1.5 py-0.5 rounded-md"
                                >
                                  {etiket}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="pt-1">
                          <span className="text-base sm:text-lg font-black text-gold-500">
                            {urun.price} TL
                          </span>
                        </div>
                      </div>

                      <div className="relative w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0 rounded-full overflow-hidden border-2 border-gold-500/60 shadow-md bg-stone-800">
                        <img
                          src={urun.image}
                          alt={urun.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          onError={(e) => {
                            e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80';
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {toplamBulunanUrun === 0 && (
            <div className={`text-center py-16 px-4 rounded-3xl border space-y-3 ${
              karanlikMod ? 'bg-zinc-900/50 border-zinc-800 text-zinc-400' : 'bg-white border-zinc-200 text-zinc-500'
            }`}>
              <Search className="w-10 h-10 mx-auto text-gold-500 opacity-60 animate-pulse" />
              <p className="font-bold text-sm">Aradığınız kriterlere uygun ürün bulunamadı.</p>
              <p className="text-xs text-zinc-500">Lütfen farklı bir arama terimi deneyin veya filtreleri temizleyin.</p>
              <button
                onClick={() => {
                  setAramaMetni('');
                  setSeciliKategori('all');
                  setSeciliAltKategori('all');
                }}
                className="mt-2 px-4 py-2 bg-gold-500 text-stone-950 font-black text-xs rounded-xl shadow-md"
              >
                Filtreleri Temizle
              </button>
            </div>
          )}
        </section>
      </main>

      <footer className={`mt-16 text-center text-xs space-y-2 py-8 border-t transition-colors duration-300 ${
        karanlikMod ? 'border-zinc-800 text-zinc-500' : 'border-zinc-200 text-zinc-400'
      }`}>
        <div className="flex items-center justify-center space-x-3">
          <span className="flex items-center"><MapPin className="w-3.5 h-3.5 mr-1" /> {menuVerisi.restaurant?.address}</span>
          <span>•</span>
          <span className="flex items-center"><Phone className="w-3.5 h-3.5 mr-1" /> {menuVerisi.restaurant?.phone}</span>
        </div>
        <p 
          onClick={() => yonlendir.push('/admin')}
          className={`cursor-pointer font-bold tracking-widest uppercase transition-colors pt-1 ${
            karanlikMod ? 'hover:text-white' : 'hover:text-black'
          }`}
        >
          CAFE SIR
        </p>
        <div className="pt-2">
          <a
            href="https://yusufkaymaz.com.tr"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wide transition-all text-stone-400 hover:text-gold-400 hover:bg-gold-500/5 border border-transparent hover:border-gold-500/20"
          >
            <span>Made By</span>
            <span className="font-extrabold text-gold-500 underline decoration-gold-500/40 underline-offset-4 hover:decoration-gold-500">
              Yusuf Kaymaz
            </span>
          </a>
        </div>
      </footer>
    </div>
  );
}
