'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Coffee, Search, QrCode, X, MapPin, Phone, 
  Sun, Moon, Filter, ChevronUp, Layers, Eye, 
  Sparkles, Check
} from 'lucide-react';
import LoadingScreen from '../components/LoadingScreen';

export default function AnaSayfa() {
  const yonlendir = useRouter();
  const [menuVerisi, setMenuVerisi] = useState(null);
  const [seciliKategori, setSeciliKategori] = useState('all');
  const [seciliAltKategori, setSeciliAltKategori] = useState('all');
  const [aramaMetni, setAramaMetni] = useState('');
  const [tiklamaSayisi, setTiklamaSayisi] = useState(0);
  const [karanlikMod, setKaranlikMod] = useState(true);
  const [seciliUrunModal, setSeciliUrunModal] = useState(null);
  const [kategoriModalAcik, setKategoriModalAcik] = useState(false);
  const [yukariCikGoster, setYukariCikGoster] = useState(false);

  const searchInputRef = useRef(null);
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

    const handleScroll = () => {
      if (window.scrollY > 300) {
        setYukariCikGoster(true);
      } else {
        setYukariCikGoster(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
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

  const yukariKaydir = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const aramayaOdaklan = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      if (searchInputRef.current) {
        searchInputRef.current.focus();
      }
    }, 300);
  };

  const kategoriyeAtla = (katId) => {
    setSeciliKategori(katId);
    setSeciliAltKategori('all');
    setKategoriModalAcik(false);

    if (katId === 'all') {
      yukariKaydir();
      return;
    }

    setTimeout(() => {
      const el = document.getElementById(`kategori-${katId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  if (!menuVerisi) {
    return (
      <LoadingScreen
        karanlikMod={karanlikMod}
        mesaj="Menü ve Lezzetler Yükleniyor"
        altMesaj="Sırrı..."
      />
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
    <div className={`min-h-screen pb-28 transition-colors duration-300 ${
      karanlikMod ? 'bg-zinc-950 text-white' : 'bg-zinc-50 text-zinc-900'
    }`}>
      
      {/* Üst Logo ve Başlık Alanı */}
      <header className={`py-4 px-4 shadow-md border-b transition-colors duration-300 ${
        karanlikMod ? 'bg-black text-white border-zinc-800/80' : 'bg-white text-zinc-900 border-zinc-200'
      }`}>
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div 
            onClick={logoTikla}
            className="flex items-center space-x-3 cursor-pointer select-none group active:scale-95 transition-transform"
            title="CAFE SIR (Yönetim Paneli için 3 Kez Tıklayın)"
          >
            <div className="p-1 rounded-2xl group-hover:scale-105 transition-all duration-300 border-2 border-gold-500/80 bg-stone-950 shadow-md shadow-gold-500/10 overflow-hidden flex items-center justify-center w-11 h-11 flex-shrink-0">
              <img src="/logo.png" alt="CAFE SIR Logo" className="w-full h-full object-contain drop-shadow-md" />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-2xl font-black tracking-wider uppercase font-sans truncate">
                {menuVerisi.restaurant?.name || 'CAFE SIR'}
              </h1>
              <p className={`text-[11px] font-medium truncate ${karanlikMod ? 'text-zinc-400' : 'text-zinc-500'}`}>
                {menuVerisi.restaurant?.slogan || 'Sırrı Lezzetinde Gizli...'}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={temaDegistir}
              className={`p-2.5 rounded-2xl border transition-all active:scale-90 flex items-center justify-center min-w-[42px] min-h-[42px] ${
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

      {/* Yapışkan Filtre ve Arama Çubuğu (Mobilde optimize edilmiş) */}
      <div className={`sticky top-0 z-30 border-b backdrop-blur-md transition-colors duration-300 ${
        karanlikMod ? 'bg-zinc-950/95 border-zinc-800/80' : 'bg-white/95 border-zinc-200/90'
      }`}>
        <div className="max-w-3xl mx-auto px-3.5 py-2.5 space-y-2">
          {/* Arama Kutusu */}
          <div className="relative">
            <Search className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${
              karanlikMod ? 'text-zinc-400' : 'text-zinc-500'
            }`} />
            <input
              ref={searchInputRef}
              type="text"
              value={aramaMetni}
              onChange={(e) => setAramaMetni(e.target.value)}
              placeholder="Kahve, tatlı, yemek veya içecek ara..."
              className={`w-full pl-10 pr-9 py-2.5 rounded-2xl text-xs sm:text-sm font-medium focus:outline-none transition-all border ${
                karanlikMod
                  ? 'bg-zinc-900/90 border-zinc-800 text-white placeholder-zinc-500 focus:border-gold-500'
                  : 'bg-zinc-50 border-zinc-200 text-zinc-900 placeholder-zinc-400 focus:border-gold-500 shadow-sm'
              }`}
            />
            {aramaMetni && (
              <button
                onClick={() => setAramaMetni('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Kategori Yatay Kaydırma Çipleri */}
          <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar py-0.5 -mx-1 px-1">
            <button
              onClick={() => {
                setSeciliKategori('all');
                setSeciliAltKategori('all');
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border flex items-center space-x-1.5 min-h-[38px] active:scale-95 ${
                seciliKategori === 'all'
                  ? 'bg-gold-500 text-stone-950 border-gold-500 shadow-md font-black ring-2 ring-gold-500/20'
                  : karanlikMod
                  ? 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:bg-zinc-800'
                  : 'bg-zinc-100 text-zinc-700 border-zinc-200 hover:bg-zinc-200'
              }`}
            >
              <span>Tüm Menü</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                seciliKategori === 'all' ? 'bg-stone-950/20 text-stone-950' : 'bg-zinc-800/60 text-zinc-400'
              }`}>
                {tumUrunler.length}
              </span>
            </button>

            {kategoriler.map((kat) => {
              const isSecili = seciliKategori === kat.id;
              const katUrunSayisi = tumUrunler.filter(u => u.category === kat.id).length;
              return (
                <button
                  key={kat.id}
                  onClick={() => {
                    setSeciliKategori(kat.id);
                    setSeciliAltKategori('all');
                  }}
                  className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border min-h-[38px] active:scale-95 ${
                    isSecili
                      ? 'bg-gold-500 text-stone-950 border-gold-500 shadow-md font-black ring-2 ring-gold-500/20'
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
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    isSecili ? 'bg-stone-950/20 text-stone-950' : 'bg-zinc-800/60 text-zinc-400'
                  }`}>
                    {katUrunSayisi}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Alt Kategori Filtresi */}
          {altKategoriler.length > 0 && (
            <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar pt-1 border-t border-dashed border-zinc-800/40 -mx-1 px-1">
              <span className="text-[10px] font-black uppercase tracking-wider text-gold-500/90 mr-1 flex items-center flex-shrink-0">
                <Filter className="w-3 h-3 mr-0.5" /> Çeşit:
              </span>
              <button
                onClick={() => setSeciliAltKategori('all')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all border active:scale-95 ${
                  seciliAltKategori === 'all'
                    ? 'bg-stone-800 text-gold-400 border-gold-500/60 font-black'
                    : karanlikMod
                    ? 'bg-zinc-900/60 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                    : 'bg-zinc-100 text-zinc-500 border-zinc-200 hover:text-zinc-800'
                }`}
              >
                Hepsi
              </button>
              {altKategoriler.map((alt, idx) => {
                const isAltSecili = seciliAltKategori === alt;
                return (
                  <button
                    key={idx}
                    onClick={() => setSeciliAltKategori(alt)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all border active:scale-95 ${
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

      {/* Ana Menü Ürün Listesi */}
      <main className="max-w-3xl mx-auto px-3.5 pt-5">
        <section className="space-y-7">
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
                {/* Kategori Başlığı */}
                <div className={`flex items-center justify-between pb-2 border-b ${
                  karanlikMod ? 'border-zinc-800' : 'border-zinc-200'
                }`}>
                  <div className="flex items-center space-x-2">
                    {kat.icon?.includes('/') ? (
                      <img src={kat.icon} alt={kat.name} className="w-5 h-5 object-cover rounded-full" />
                    ) : (
                      <span className="text-lg">{kat.icon}</span>
                    )}
                    <h2 className={`text-base sm:text-lg font-black tracking-tight ${
                      karanlikMod ? 'text-white' : 'text-zinc-900'
                    }`}>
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

                {/* Ürün Kartları Izgarası (Mobilde tam dokunmatik uyumlu) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {katUrunleri.map((urun) => (
                    <div
                      key={urun.id}
                      onClick={() => setSeciliUrunModal(urun)}
                      className={`rounded-2xl p-3 border overflow-hidden transition-all duration-200 flex items-center justify-between gap-3 group cursor-pointer active:scale-[0.98] select-none ${
                        karanlikMod
                          ? 'bg-zinc-900/90 border-zinc-800/80 text-white hover:border-gold-500/50 shadow-sm'
                          : 'bg-white border-zinc-200/90 text-zinc-900 hover:border-gold-500/50 shadow-sm'
                      }`}
                    >
                      <div className="flex-1 min-w-0 flex flex-col justify-between h-full space-y-1.5">
                        <div>
                          <h3 className={`font-bold text-sm sm:text-base leading-snug line-clamp-2 ${
                            karanlikMod ? 'text-white' : 'text-zinc-900'
                          }`}>
                            {urun.name}
                          </h3>

                          {(urun.tags || []).length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1">
                              {(urun.tags || []).slice(0, 3).map((etiket, i) => (
                                <span
                                  key={i}
                                  className="bg-gold-500/10 text-gold-500 border border-gold-500/30 text-[9px] font-bold px-1.5 py-0.5 rounded-md"
                                >
                                  {etiket}
                                </span>
                              ))}
                            </div>
                          )}

                          {urun.subcategory && (
                            <p className="text-[10px] text-zinc-400 mt-1 truncate">
                              {urun.subcategory}
                            </p>
                          )}
                        </div>

                        <div className="pt-1 flex items-center justify-between">
                          <span className="text-base sm:text-lg font-black text-gold-500 tracking-tight">
                            {urun.price} TL
                          </span>
                          <span className="text-[10px] font-semibold text-zinc-500 flex items-center space-x-0.5 group-hover:text-gold-400">
                            <Eye className="w-3 h-3" />
                            <span className="hidden xs:inline">İncele</span>
                          </span>
                        </div>
                      </div>

                      {/* Ürün Görseli */}
                      <div className="relative w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0 rounded-2xl overflow-hidden border border-gold-500/40 shadow-sm bg-stone-900">
                        <img
                          src={urun.image}
                          alt={urun.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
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
            <div className={`text-center py-14 px-4 rounded-3xl border space-y-3 ${
              karanlikMod ? 'bg-zinc-900/50 border-zinc-800 text-zinc-400' : 'bg-white border-zinc-200 text-zinc-500'
            }`}>
              <Search className="w-10 h-10 mx-auto text-gold-500 opacity-60 animate-pulse" />
              <p className="font-bold text-sm">Aradığınız kriterlere uygun lezzet bulunamadı.</p>
              <p className="text-xs text-zinc-500">Lütfen arama terimini değiştirin veya filtreleri temizleyin.</p>
              <button
                onClick={() => {
                  setAramaMetni('');
                  setSeciliKategori('all');
                  setSeciliAltKategori('all');
                }}
                className="mt-2 px-5 py-2.5 bg-gold-500 hover:bg-gold-600 text-stone-950 font-black text-xs rounded-xl shadow-md active:scale-95 transition-all"
              >
                Filtreleri Temizle
              </button>
            </div>
          )}
        </section>
      </main>

      {/* Alt Bilgi */}
      <footer className={`mt-14 text-center text-xs space-y-2.5 py-8 border-t transition-colors duration-300 ${
        karanlikMod ? 'border-zinc-800 text-zinc-500' : 'border-zinc-200 text-zinc-400'
      }`}>
        <div className="flex flex-wrap items-center justify-center gap-2 px-4">
          <span className="flex items-center text-[11px]"><MapPin className="w-3.5 h-3.5 mr-1 text-gold-500" /> {menuVerisi.restaurant?.address}</span>
          <span>•</span>
          <a href={`tel:${menuVerisi.restaurant?.phone}`} className="flex items-center text-[11px] hover:text-gold-400">
            <Phone className="w-3.5 h-3.5 mr-1 text-gold-500" /> {menuVerisi.restaurant?.phone}
          </a>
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

      {/* MOBİL YÜZEN HIZLI EYLEM ÇUBUĞU (Bottom Floating Bar) */}
      <div className="fixed bottom-safe left-1/2 -translate-x-1/2 z-40 w-[92%] max-w-sm">
        <div className={`p-2 rounded-2xl shadow-2xl border backdrop-blur-xl flex items-center justify-between transition-all duration-300 ${
          karanlikMod
            ? 'bg-zinc-900/90 border-zinc-700/80 text-white shadow-black/80'
            : 'bg-white/95 border-zinc-300/80 text-zinc-900 shadow-stone-500/20'
        }`}>
          {/* Kategoriler Aç */}
          <button
            onClick={() => setKategoriModalAcik(true)}
            className="flex-1 flex items-center justify-center space-x-1.5 py-2 px-3 rounded-xl bg-gold-500 hover:bg-gold-600 text-stone-950 font-black text-xs shadow-md active:scale-95 transition-all"
          >
            <Layers className="w-4 h-4" />
            <span>Kategoriler</span>
          </button>

          {/* Arama Odaklan */}
          <button
            onClick={aramayaOdaklan}
            className={`p-2.5 mx-1 rounded-xl transition-all active:scale-90 ${
              karanlikMod ? 'hover:bg-zinc-800 text-zinc-300' : 'hover:bg-zinc-100 text-zinc-700'
            }`}
            title="Ürün Ara"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Tema Değiştir */}
          <button
            onClick={temaDegistir}
            className={`p-2.5 mx-1 rounded-xl transition-all active:scale-90 ${
              karanlikMod ? 'hover:bg-zinc-800 text-amber-300' : 'hover:bg-zinc-100 text-zinc-700'
            }`}
            title="Tema Değiştir"
          >
            {karanlikMod ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Yukarı Çık (Sayfa kaydırılınca aktifleşir) */}
          {yukariCikGoster && (
            <button
              onClick={yukariKaydir}
              className={`p-2.5 ml-1 rounded-xl transition-all active:scale-90 ${
                karanlikMod ? 'bg-zinc-800 hover:bg-zinc-700 text-gold-400' : 'bg-zinc-200 hover:bg-zinc-300 text-zinc-800'
              }`}
              title="En Başa Dön"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* MOBİL KATEGORİ SEÇİM ÇEKMECESİ (Category Sheet) */}
      {kategoriModalAcik && (
        <div 
          onClick={() => setKategoriModalAcik(false)}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl border max-h-[85vh] flex flex-col animate-in slide-in-from-bottom duration-300 ${
              karanlikMod 
                ? 'bg-zinc-900 border-zinc-800 text-white' 
                : 'bg-white border-zinc-200 text-zinc-900'
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800 mb-3">
              <div className="flex items-center space-x-2">
                <Layers className="w-5 h-5 text-gold-500" />
                <h3 className="font-black text-base">Tüm Menü Kategorileri</h3>
              </div>
              <button 
                onClick={() => setKategoriModalAcik(false)}
                className="p-1 rounded-full text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-2 pr-1 py-1 flex-1">
              <button
                onClick={() => kategoriyeAtla('all')}
                className={`w-full flex items-center justify-between p-3.5 rounded-2xl text-xs font-bold transition-all border ${
                  seciliKategori === 'all'
                    ? 'bg-gold-500 text-stone-950 border-gold-500 font-black shadow-md'
                    : karanlikMod
                    ? 'bg-zinc-950/80 border-zinc-800 text-zinc-200 hover:bg-zinc-800'
                    : 'bg-zinc-50 border-zinc-200 text-zinc-800 hover:bg-zinc-100'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <span className="text-base">✨</span>
                  <span>Tüm Menü</span>
                </div>
                <span className="text-[11px] opacity-80">{tumUrunler.length} Çeşit</span>
              </button>

              {kategoriler.map((kat) => {
                const isSecili = seciliKategori === kat.id;
                const adet = tumUrunler.filter(u => u.category === kat.id).length;
                return (
                  <button
                    key={kat.id}
                    onClick={() => kategoriyeAtla(kat.id)}
                    className={`w-full flex items-center justify-between p-3.5 rounded-2xl text-xs font-bold transition-all border ${
                      isSecili
                        ? 'bg-gold-500 text-stone-950 border-gold-500 font-black shadow-md'
                        : karanlikMod
                        ? 'bg-zinc-950/80 border-zinc-800 text-zinc-200 hover:bg-zinc-800'
                        : 'bg-zinc-50 border-zinc-200 text-zinc-800 hover:bg-zinc-100'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      {kat.icon?.includes('/') ? (
                        <img src={kat.icon} alt={kat.name} className="w-5 h-5 object-cover rounded-full" />
                      ) : (
                        <span className="text-base">{kat.icon}</span>
                      )}
                      <span>{kat.name}</span>
                    </div>
                    <span className="text-[11px] opacity-80">{adet} Çeşit</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* MOBİL ÜRÜN DETAY MODALI (Food/Drink Detail Sheet) */}
      {seciliUrunModal && (
        <div
          onClick={() => setSeciliUrunModal(null)}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl border max-h-[90vh] flex flex-col animate-in slide-in-from-bottom duration-300 ${
              karanlikMod 
                ? 'bg-zinc-900 border-zinc-800 text-white' 
                : 'bg-white border-zinc-200 text-zinc-900'
            }`}
          >
            {/* Büyük Ürün Görseli */}
            <div className="relative h-64 sm:h-72 w-full bg-stone-950 overflow-hidden flex-shrink-0">
              <img
                src={seciliUrunModal.image}
                alt={seciliUrunModal.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40" />

              <button
                onClick={() => setSeciliUrunModal(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-black/60 text-white hover:bg-black/80 backdrop-blur-md transition-all active:scale-90"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="absolute bottom-3 left-4 right-4">
                <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-gold-500 text-stone-950 shadow-md">
                  {kategoriler.find(k => k.id === seciliUrunModal.category)?.name || 'CAFE SIR'}
                </span>
              </div>
            </div>

            {/* Ürün Detay İçeriği */}
            <div className="p-5 space-y-4 overflow-y-auto flex-1">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <h3 className="text-xl font-black leading-snug">{seciliUrunModal.name}</h3>
                  {seciliUrunModal.subcategory && (
                    <p className="text-xs font-semibold text-zinc-400">
                      {seciliUrunModal.subcategory}
                    </p>
                  )}
                </div>

                <div className="text-right flex-shrink-0">
                  <span className="text-2xl font-black text-gold-500 tracking-tight">
                    {seciliUrunModal.price} TL
                  </span>
                </div>
              </div>

              {(seciliUrunModal.tags || []).length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-zinc-800/80">
                  <p className="text-[11px] font-bold text-zinc-400">Özellikler & Etiketler:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {(seciliUrunModal.tags || []).map((etiket, i) => (
                      <span
                        key={i}
                        className="bg-gold-500/15 text-gold-400 border border-gold-500/30 text-xs font-bold px-2.5 py-1 rounded-xl flex items-center space-x-1"
                      >
                        <Sparkles className="w-3 h-3 text-gold-500 mr-1" />
                        <span>{etiket}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-3.5 rounded-2xl bg-gold-500/10 border border-gold-500/20 text-xs space-y-1">
                <p className="font-bold text-gold-400">Sipariş Bilgilendirmesi</p>
                <p className="text-zinc-400 text-[11px] leading-relaxed">
                  Lezzetinizi sipariş etmek için lütfen masanıza gelen garsonumuza bildiriniz.
                </p>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => setSeciliUrunModal(null)}
                  className="w-full py-3 rounded-2xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs border border-zinc-700 active:scale-95 transition-all"
                >
                  Kapat
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
