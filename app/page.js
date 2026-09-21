'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Coffee, Search, QrCode, X, Printer, MapPin, Phone, Sun, Moon } from 'lucide-react';

export default function AnaSayfa() {
  const yonlendir = useRouter();
  const [menuVerisi, setMenuVerisi] = useState(null);
  const [seciliKategori, setSeciliKategori] = useState('all');
  const [aramaMetni, setAramaMetni] = useState('');
  const [qrAcik, setQrAcik] = useState(false);
  const [qrAdresi, setQrAdresi] = useState('');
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

  const qrAc = () => {
    if (typeof window !== 'undefined') {
      setQrAdresi(window.location.href);
      setQrAcik(true);
    }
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

  return (
    <div className={`min-h-screen pb-16 transition-colors duration-300 ${karanlikMod ? 'bg-zinc-950 text-white' : 'bg-zinc-50 text-zinc-900'}`}>
      
      {/* Üst Header - Siyah & Beyaz Tema */}
      <header className={`py-6 px-4 rounded-b-3xl shadow-xl border-b transition-colors duration-300 ${karanlikMod ? 'bg-black text-white border-zinc-800' : 'bg-white text-zinc-900 border-zinc-200'}`}>
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div 
            onClick={logoTikla}
            className="flex items-center space-x-3 cursor-pointer select-none group"
            title="CAFE SIR (Yönetim Paneli için 3 Kez Tıklayın)"
          >
            <div className="p-1.5 rounded-full group-hover:scale-105 transition-all duration-300 border-2 border-gold-500/80 bg-stone-950 shadow-md shadow-gold-500/10 overflow-hidden flex items-center justify-center">
              <img src="/logo.png" alt="CAFE SIR Logo" className="w-11 h-11 object-contain drop-shadow-md" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-wider uppercase font-sans">
                {menuVerisi.restaurant?.name || 'CAFE SIR'}
              </h1>
              <p className={`text-xs font-medium ${karanlikMod ? 'text-zinc-400' : 'text-zinc-500'}`}>
                {menuVerisi.restaurant?.slogan || 'Sırrı Lezzetinde Gizli...'}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {/* Tema Değiştirme Butonu (Siyah / Beyaz - Karanlık / Aydınlık) */}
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

      <main className="max-w-3xl mx-auto px-4">
        
        {/* Arama Çubuğu */}
        <section className="mb-6">
          <div className="relative">
            <Search className={`absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 ${karanlikMod ? 'text-zinc-500' : 'text-zinc-400'}`} />
            <input
              type="text"
              value={aramaMetni}
              onChange={(e) => setAramaMetni(e.target.value)}
              placeholder="Kahve, tatlı veya lezzet ara..."
              className={`w-full pl-11 pr-4 py-3.5 rounded-2xl text-sm font-medium focus:outline-none transition-all border shadow-sm ${
                karanlikMod
                  ? 'bg-zinc-900 border-zinc-800 text-white placeholder-zinc-500 focus:border-white focus:ring-1 focus:ring-white'
                  : 'bg-white border-zinc-200 text-zinc-900 placeholder-zinc-400 focus:border-black focus:ring-1 focus:ring-black'
              }`}
            />
          </div>
        </section>

        {/* Ürün Listeleri (Pure CSS Scroll Reveal ile Yüklenen Kategori Bölümleri) */}
        <section className="space-y-10">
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
                <div 
                  key={kat.id} 
                  id={`kategori-${kat.id}`} 
                  className="category-scroll-item scroll-mt-24"
                >
                  <div className={`flex items-center justify-between mb-4 pb-2.5 border-b ${
                    karanlikMod ? 'border-zinc-800' : 'border-zinc-200'
                  }`}>
                    <div className="flex items-center space-x-2.5">
                      {kat.icon?.includes('/') ? (
                        <img src={kat.icon} alt={kat.name} className="w-6 h-6 object-cover rounded-full" />
                      ) : (
                        <span className="text-xl">{kat.icon}</span>
                      )}
                      <h2 className={`text-lg font-black tracking-tight ${karanlikMod ? 'text-white' : 'text-zinc-900'}`}>
                        {kat.name}
                      </h2>
                    </div>
                    <span className={`text-[11px] font-bold px-3 py-1 rounded-full border ${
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
                        {/* Sol Taraf: Yiyecek / İçecek Adı, Etiketler ve Fiyat */}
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

                        {/* Sağ Taraf: Yuvarlak Daire Resim */}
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
      </footer>
    </div>
  );
}
