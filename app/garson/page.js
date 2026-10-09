'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Coffee, Users, Utensils, Send, Plus, Minus, Trash2, Clock,
  CheckCircle2, RefreshCw, ArrowLeftRight, ChevronRight, X,
  Search, Sparkles, Filter, ChevronDown, Receipt, Bell, ShieldAlert,
  Key, Mail, UserCheck, Lock, LogOut, Award, DollarSign,
  Printer, Edit3, Gift, Download
} from 'lucide-react';
import ThermalReceiptModal from '../../components/ThermalReceiptModal';
import ItemCancelModal from '../../components/ItemCancelModal';
import LoadingScreen from '../../components/LoadingScreen';
import { cerezAyarla, cerezOku, cerezSil } from '../../lib/cookies';

const HAZIR_NOTLAR = ['Az Şekerli', 'Şekersiz', 'Buzlu', 'Buzsuz', 'Sütlü', 'Acısız', 'Tuzsuz', 'Ekstra Sos', 'Paket Olsun'];

export default function GarsonSayfasi() {
  const yonlendir = useRouter();

  const [aktifSekme, setAktifSekme] = useState('masalar');
  const [garsonlarListesi, setGarsonlarListesi] = useState([]);
  const [aktifGarson, setAktifGarson] = useState(null);
  const [fisModal, setFisModal] = useState(null);
  const [duzenleItemModal, setDuzenleItemModal] = useState(null);
  const [pwaPrompt, setPwaPrompt] = useState(null);

  const [girisSeciliId, setGirisSeciliId] = useState('');
  const [girisPin, setGirisPin] = useState('');
  const [girisHata, setGirisHata] = useState('');

  const [profilModal, setProfilModal] = useState(false);
  const [eskiPin, setEskiPin] = useState('');
  const [yeniPin, setYeniPin] = useState('');
  const [profilEmail, setProfilEmail] = useState('');
  const [profilMesaj, setProfilMesaj] = useState('');

  const [masalar, setMasalar] = useState([]);
  const [orders, setOrders] = useState({});
  const [menuVerisi, setMenuVerisi] = useState(null);
  const [raporVerisi, setRaporVerisi] = useState(null);

  const [seciliMasa, setSeciliMasa] = useState(null);
  const [seciliKategori, setSeciliKategori] = useState('all');
  const [aramaMetni, setAramaMetni] = useState('');
  const [seciliBolum, setSeciliBolum] = useState('all');

  const [taslakKalemler, setTaslakKalemler] = useState([]);
  const [adisyonNotu, setAdisyonNotu] = useState('');
  const [gosterNotModal, setGosterNotModal] = useState(null);

  const [tasimaModal, setTasimaModal] = useState(false);
  const [hedefMasaId, setHedefMasaId] = useState('');

  const [bildirim, setBildirim] = useState('');
  const [yukleniyor, setYukleniyor] = useState(false);

  useEffect(() => {
    garsonlariYukle();
    menuYukle();
    posVerileriYukle();
    raporYukle();

    const kayitli = cerezOku('cafesir_aktif_garson') || sessionStorage.getItem('cafesir_aktif_garson');
    if (kayitli) {
      try {
        const parsed = typeof kayitli === 'object' ? kayitli : JSON.parse(kayitli);
        setAktifGarson(parsed);
        setProfilEmail(parsed.email || '');
        cerezAyarla('cafesir_aktif_garson', parsed, 30);
      } catch (e) {}
    }

    const pwaHandler = (e) => {
      e.preventDefault();
      setPwaPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', pwaHandler);

    const timer = setInterval(() => {
      posVerileriYukle();
      raporYukle();
    }, 4000);
    return () => {
      clearInterval(timer);
      window.removeEventListener('beforeinstallprompt', pwaHandler);
    };
  }, []);

  const trKucuk = (metin) => {
    if (!metin) return '';
    return metin.toLocaleLowerCase('tr-TR').trim();
  };

  const bildirimGoster = (mesaj) => {
    setBildirim(mesaj);
    setTimeout(() => setBildirim(''), 3000);
  };

  const garsonlariYukle = async () => {
    try {
      const cev = await fetch('/api/pos/waiters');
      const veri = await cev.json();
      if (veri.basarili && veri.waiters) {
        setGarsonlarListesi(veri.waiters);
        if (veri.waiters.length > 0 && !girisSeciliId) {
          setGirisSeciliId(veri.waiters[0].id);
        }
      }
    } catch (hata) {}
  };

  const garsonGirisYap = async (e) => {
    e.preventDefault();
    setGirisHata('');
    try {
      const cev = await fetch('/api/pos/waiters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          islem: 'garson_login',
          waiterId: girisSeciliId,
          pin: girisPin
        })
      });
      const veri = await cev.json();
      if (veri.basarili) {
        setAktifGarson(veri.waiter);
        setProfilEmail(veri.waiter.email || '');
        cerezAyarla('cafesir_aktif_garson', veri.waiter, 30);
        sessionStorage.setItem('cafesir_aktif_garson', JSON.stringify(veri.waiter));
        setGirisPin('');
        bildirimGoster(`Hoş geldiniz ${veri.waiter.name}!`);
      } else {
        setGirisHata(veri.mesaj || 'Hatalı PIN Şifresi');
      }
    } catch (hata) {
      setGirisHata('Giriş yapılırken hata oluştu');
    }
  };

  const garsonCikisYap = () => {
    setAktifGarson(null);
    cerezSil('cafesir_aktif_garson');
    sessionStorage.removeItem('cafesir_aktif_garson');
    bildirimGoster('Oturum kapatıldı');
  };

  const garsonProfilGuncelle = async (e) => {
    e.preventDefault();
    if (!aktifGarson) return;
    setProfilMesaj('');
    try {
      const cev = await fetch('/api/pos/waiters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          islem: 'garson_sifre_degistir',
          waiterId: aktifGarson.id,
          oldPin: eskiPin,
          newPin: yeniPin || aktifGarson.pin,
          email: profilEmail
        })
      });
      const veri = await cev.json();
      if (veri.basarili) {
        setAktifGarson(veri.waiter);
        cerezAyarla('cafesir_aktif_garson', veri.waiter, 30);
        sessionStorage.setItem('cafesir_aktif_garson', JSON.stringify(veri.waiter));
        setEskiPin('');
        setYeniPin('');
        setProfilModal(false);
        bildirimGoster('Profiliniz ve şifreniz güncellendi');
      } else {
        setProfilMesaj(veri.mesaj || 'Güncelleme başarısız');
      }
    } catch (hata) {
      setProfilMesaj('Bağlantı hatası');
    }
  };

  const menuYukle = async () => {
    try {
      const cev = await fetch('/api/menu');
      const veri = await cev.json();
      setMenuVerisi(veri);
    } catch (hata) {}
  };

  const posVerileriYukle = async () => {
    try {
      const cev = await fetch('/api/pos/tables');
      const veri = await cev.json();
      if (veri.basarili) {
        setMasalar(veri.tables || []);
        setOrders(veri.orders || {});
      }
    } catch (hata) {}
  };

  const veriYukle = async () => {
    setYukleniyor(true);
    await posVerileriYukle();
    setYukleniyor(false);
  };

  const raporYukle = async () => {
    try {
      const cev = await fetch('/api/pos/reports');
      const veri = await cev.json();
      if (veri.basarili) {
        setRaporVerisi(veri);
      }
    } catch (hata) {}
  };

  const masaSec = (masa) => {
    setSeciliMasa(masa);
    const mevcutOrder = orders[masa.id];
    if (mevcutOrder) {
      setTaslakKalemler([]);
      setAdisyonNotu(mevcutOrder.notes || '');
    } else {
      setTaslakKalemler([]);
      setAdisyonNotu('');
    }
    setAktifSekme('adisyon');
  };

  const urunSepeteEkle = (urun) => {
    setTaslakKalemler(onceki => {
      const varIdx = onceki.findIndex(i => i.id === urun.id && !i.note);
      if (varIdx > -1) {
        const kopya = [...onceki];
        kopya[varIdx].quantity += 1;
        return kopya;
      }
      return [
        ...onceki,
        {
          uniqueId: 'temp_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
          id: urun.id,
          name: urun.name,
          price: parseFloat(urun.price),
          category: urun.category,
          quantity: 1,
          note: ''
        }
      ];
    });
    bildirimGoster(`${urun.name} eklendi`);
  };

  const sepettedenMiktarDegistir = (uniqueId, fark) => {
    setTaslakKalemler(onceki => {
      return onceki
        .map(i => {
          if (i.uniqueId === uniqueId) {
            const yeniAdet = i.quantity + fark;
            return yeniAdet > 0 ? { ...i, quantity: yeniAdet } : null;
          }
          return i;
        })
        .filter(Boolean);
    });
  };

  const sepetKalemNotEkle = (uniqueId, notMetni) => {
    setTaslakKalemler(onceki =>
      onceki.map(i => (i.uniqueId === uniqueId ? { ...i, note: notMetni } : i))
    );
    setGosterNotModal(null);
  };

  const siparisMutfigaGonder = async () => {
    if (!seciliMasa) return;
    if (taslakKalemler.length === 0) {
      bildirimGoster('Sepette ürün yok!');
      return;
    }

    setYukleniyor(true);
    try {
      const cev = await fetch('/api/pos/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          islem: 'siparis_kaydet',
          tableId: seciliMasa.id,
          waiterName: aktifGarson?.name || 'Garson',
          items: taslakKalemler,
          notes: adisyonNotu
        })
      });
      const veri = await cev.json();
      if (veri.basarili) {
        setMasalar(veri.tables);
        setOrders(veri.orders);
        setTaslakKalemler([]);
        bildirimGoster('Sipariş mutfağa iletildi!');
      } else {
        alert(veri.mesaj);
      }
    } catch (hata) {
      alert('Sipariş iletilemedi');
    } finally {
      setYukleniyor(false);
    }
  };

  const hesapIste = async () => {
    if (!seciliMasa) return;
    setYukleniyor(true);
    try {
      const cev = await fetch('/api/pos/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          islem: 'hesap_istendi',
          tableId: seciliMasa.id
        })
      });
      const veri = await cev.json();
      if (veri.basarili) {
        setMasalar(veri.tables);
        bildirimGoster('Masa için hesap istendi!');
      }
    } catch (hata) {}
    finally {
      setYukleniyor(false);
    }
  };

  const masaTasiBirles = async () => {
    if (!seciliMasa || !hedefMasaId) return;
    try {
      const cev = await fetch('/api/pos/tables', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          islem: 'masa_tasi',
          kaynakMasaId: seciliMasa.id,
          hedefMasaId
        })
      });
      const veri = await cev.json();
      if (veri.basarili) {
        setMasalar(veri.tables);
        setOrders(veri.orders);
        setTasimaModal(false);
        const hedef = veri.tables.find(t => t.id === hedefMasaId);
        if (hedef) masaSec(hedef);
        bildirimGoster('Masa aktarıldı');
      } else {
        alert(veri.mesaj);
      }
    } catch (hata) {}
  };

  const aktifOrder = seciliMasa ? orders[seciliMasa.id] : null;
  const araToplam = (aktifOrder?.subtotal || 0) + taslakKalemler.reduce((acc, i) => acc + (i.price * i.quantity), 0);

  const garsonIslemleri = (raporVerisi?.islemler || []).filter(t => t.waiterName === aktifGarson?.name);
  const garsonCirosu = garsonIslemleri.reduce((acc, t) => acc + parseFloat(t.totalPaid || 0), 0);

  const garsonMasaSet = new Set();
  garsonIslemleri.forEach(t => garsonMasaSet.add(t.tableId));
  Object.values(orders).forEach(o => {
    if (o.waiterName === aktifGarson?.name) garsonMasaSet.add(o.tableId);
  });
  const garsonMasaSayisi = garsonMasaSet.size;

  const suzulenUrunler = (menuVerisi?.items || []).filter(u => {
    const katEsit = seciliKategori === 'all' || u.category === seciliKategori;
    if (!katEsit) return false;
    if (!aramaMetni) return true;
    const q = trKucuk(aramaMetni);
    const isimMatch = trKucuk(u.name).includes(q);
    const tagMatch = (u.tags || []).some(t => trKucuk(t).includes(q));
    return isimMatch || tagMatch;
  });

  const suzulenMasalar = masalar.filter(m => {
    if (seciliBolum === 'all') return true;
    return m.section === seciliBolum;
  });

  if (!menuVerisi) {
    return (
      <LoadingScreen
        karanlikMod={true}
        mesaj="Garson Terminali Yükleniyor"
        altMesaj="Mobil Sipariş Sistemi Hazırlanıyor..."
      />
    );
  }

  if (!aktifGarson) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center p-4">
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 sm:p-8 max-w-sm w-full space-y-6 shadow-2xl">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-full bg-stone-900 border-2 border-gold-500/80 mx-auto flex items-center justify-center p-2 shadow-lg shadow-gold-500/10">
              <img src="/logo.png" alt="CAFE SIR Logo" className="w-full h-full object-contain" />
            </div>
            <h1 className="text-xl font-black uppercase text-white tracking-wide">CAFE SIR GARSON</h1>
            <p className="text-xs font-bold text-gold-500">Mobil Sipariş Terminali Girişi</p>
          </div>

          {garsonlarListesi.length === 0 ? (
            <div className="bg-zinc-950/80 border border-zinc-800 p-5 rounded-2xl text-center space-y-2">
              <p className="text-xs font-bold text-amber-400">Sistemde henüz kayıtlı garson bulunamadı.</p>
              <p className="text-[11px] text-zinc-400">Yönetim panelinden (/admin) Garson Yönetimi kısmından garson ekleyebilirsiniz.</p>
            </div>
          ) : (
            <form onSubmit={garsonGirisYap} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-1">Garson Profiliniz:</label>
                <select
                  value={girisSeciliId}
                  onChange={(e) => setGirisSeciliId(e.target.value)}
                  className="w-full p-3 bg-black border border-zinc-800 rounded-2xl text-xs font-bold text-gold-400 focus:outline-none focus:border-gold-500"
                >
                  {garsonlarListesi.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-1">PIN / Şifreniz:</label>
                <input
                  type="password"
                  value={girisPin}
                  onChange={(e) => setGirisPin(e.target.value)}
                  placeholder="4 haneli PIN şifreniz (Örn: 0000)"
                  maxLength={8}
                  required
                  className="w-full p-3 bg-black border border-zinc-800 rounded-2xl text-xs font-bold text-white tracking-widest text-center focus:outline-none focus:border-gold-500"
                />
              </div>

              {girisHata && (
                <p className="text-xs text-rose-500 font-bold bg-rose-950/40 p-2.5 rounded-xl border border-rose-900/50 text-center">
                  {girisHata}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-3.5 bg-gold-500 hover:bg-gold-600 text-stone-950 font-black rounded-2xl text-xs transition-all shadow-lg active:scale-95"
              >
                Terminali Aç & Giriş Yap
              </button>
            </form>
          )}

          <p className="text-[10px] text-zinc-500 text-center">
            Sayın garsonlar. İlk şifrenizi alabilmek için lütfen müdürünüz ile iletişime geçin.
          </p>

          <div className="pt-2 text-center">
            <a
              href="https://yusufkaymaz.com.tr"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-1.5 text-[11px] font-semibold text-zinc-500 hover:text-gold-400 transition-colors"
            >
              <span>Made By</span>
              <span className="font-extrabold text-gold-500 underline decoration-gold-500/40 underline-offset-4 hover:decoration-gold-500">
                Yusuf Kaymaz
              </span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col font-sans select-none pb-12">
      {bildirim && (
        <div className="fixed bottom-6 right-6 z-50 bg-stone-900 text-gold-400 px-5 py-3 rounded-2xl text-xs font-bold shadow-2xl flex items-center space-x-2 border border-gold-500/50 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{bildirim}</span>
        </div>
      )}

      <header className="bg-black text-stone-100 py-3 px-4 shadow-md sticky top-0 z-40 border-b border-zinc-800">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <button
              onClick={() => setProfilModal(true)}
              className="p-1 bg-stone-900 rounded-xl border border-gold-500/50 overflow-hidden"
              title="Profil ve Şifre Ayarları"
            >
              <img src="/logo.png" alt="CAFE SIR Logo" className="w-7 h-7 object-contain" />
            </button>
            <div>
              <h1 className="text-sm sm:text-base font-black tracking-wider text-white uppercase">
                {aktifGarson.name}
              </h1>
              <p className="text-[10px] text-gold-500 font-bold">Garson Mobil Terminali</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setProfilModal(true)}
              className="px-2.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-gold-400 rounded-xl text-xs font-bold flex items-center space-x-1"
              title="Şifre & E-posta Güncelle"
            >
              <Key className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Profil & Şifre</span>
            </button>

            <button
              onClick={garsonCikisYap}
              className="p-2 bg-rose-950/60 hover:bg-rose-900 text-rose-300 rounded-xl border border-rose-800/80 transition-all"
              title="Oturumu Kapat"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="bg-stone-900/90 border-b border-zinc-800 py-2.5 px-4 shadow-inner">
        <div className="max-w-5xl mx-auto flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2">
            <Award className="w-4 h-4 text-gold-500" />
            <span className="text-zinc-400 font-medium">Bugünkü Performansınız:</span>
          </div>

          <div className="flex items-center space-x-3">
            <span className="bg-zinc-950 px-2.5 py-1 rounded-lg border border-zinc-800 text-[11px] font-extrabold text-emerald-400 flex items-center">
              <DollarSign className="w-3 h-3 mr-0.5" /> {garsonCirosu} TL
            </span>
            <span className="bg-zinc-950 px-2.5 py-1 rounded-lg border border-zinc-800 text-[11px] font-extrabold text-gold-400 flex items-center">
              <Utensils className="w-3 h-3 mr-1" /> {garsonMasaSayisi} Masa
            </span>
          </div>
        </div>
      </div>

      <nav className="bg-zinc-900 border-b border-zinc-800 sticky top-12 z-30 shadow-md">
        <div className="max-w-5xl mx-auto flex">
          <button
            onClick={() => setAktifSekme('masalar')}
            className={`flex-1 flex items-center justify-center space-x-2 py-3 text-xs font-extrabold border-b-2 transition-colors ${
              aktifSekme === 'masalar'
                ? 'border-gold-500 text-gold-400 bg-gold-500/10'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Masa Haritası ({masalar.filter(m => m.status !== 'empty').length}/{masalar.length})</span>
          </button>

          <button
            onClick={() => {
              if (!seciliMasa && masalar.length > 0) setSeciliMasa(masalar[0]);
              setAktifSekme('adisyon');
            }}
            className={`flex-1 flex items-center justify-center space-x-2 py-3 text-xs font-extrabold border-b-2 transition-colors ${
              aktifSekme === 'adisyon'
                ? 'border-gold-500 text-gold-400 bg-gold-500/10'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            <Utensils className="w-4 h-4" />
            <span>Sipariş {seciliMasa ? `(${seciliMasa.name})` : ''}</span>
          </button>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto w-full p-4 flex-1">
        {aktifSekme === 'masalar' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between px-1 pb-1">
              <span className="text-xs font-black uppercase tracking-wider text-gold-400">Salon Masaları ({masalar.length})</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {suzulenMasalar.map(m => {
                const isDolu = m.status === 'occupied';
                const isHesap = m.status === 'bill_requested';
                const ord = orders[m.id];

                return (
                  <div
                    key={m.id}
                    onClick={() => masaSec(m)}
                    className={`rounded-2xl p-4 border-2 transition-all cursor-pointer shadow-md active:scale-95 flex flex-col justify-between min-h-[125px] ${
                      isHesap
                        ? 'bg-amber-950/80 border-amber-500 text-amber-200 animate-pulse'
                        : isDolu
                        ? 'bg-rose-950/70 border-rose-500 text-rose-100'
                        : 'bg-zinc-900 border-zinc-800 hover:border-gold-500/50 text-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-black text-sm">{m.name}</span>
                      <span className={`w-3 h-3 rounded-full ${
                        isHesap ? 'bg-amber-400 animate-ping' : isDolu ? 'bg-rose-500' : 'bg-emerald-400'
                      }`} />
                    </div>

                    <div className="my-2">
                      {isDolu || isHesap ? (
                        <div>
                          <p className="text-lg font-black text-gold-400">
                            {m.total || ord?.total || 0} TL
                          </p>
                          <p className="text-[10px] opacity-80 font-bold">
                            {ord?.items?.filter(i => i.status !== 'cancelled').length || 0} Kalem Ürün
                          </p>
                        </div>
                      ) : (
                        <p className="text-xs font-bold text-zinc-500">Boş Masa</p>
                      )}
                    </div>

                    <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] font-bold opacity-75">
                      <span>{isHesap ? 'Hesap İstendi' : isDolu ? 'Açık Adisyon' : 'Sipariş Aç'}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-gold-500" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {aktifSekme === 'adisyon' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 space-y-3">
              <div className="bg-zinc-900 rounded-2xl p-3 border border-zinc-800 flex items-center justify-between shadow-sm">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-bold text-zinc-400">Masa:</span>
                  <select
                    value={seciliMasa?.id || ''}
                    onChange={(e) => {
                      const bul = masalar.find(m => m.id === e.target.value);
                      if (bul) masaSec(bul);
                    }}
                    className="bg-black border border-gold-500/50 font-black text-sm px-3 py-1.5 rounded-xl text-gold-400 focus:outline-none"
                  >
                    {masalar.map(m => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.total} TL) - {m.status === 'empty' ? 'Boş' : 'Dolu'}
                      </option>
                    ))}
                  </select>
                </div>

                {seciliMasa && orders[seciliMasa.id] && (
                  <button
                    onClick={() => setTasimaModal(true)}
                    className="flex items-center space-x-1.5 bg-stone-900 hover:bg-stone-800 text-gold-400 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors border border-gold-500/40"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                    <span>Masa Aktar</span>
                  </button>
                )}
              </div>

              <div className="bg-zinc-900 rounded-2xl p-3 border border-zinc-800 shadow-sm space-y-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input
                    type="text"
                    value={aramaMetni}
                    onChange={(e) => setAramaMetni(e.target.value)}
                    placeholder="Hızlı ürün ara..."
                    className="w-full pl-9 pr-3 py-2 bg-black border border-zinc-800 rounded-xl text-xs font-medium text-white focus:outline-none focus:ring-1 focus:ring-gold-500"
                  />
                </div>

                <div className="flex space-x-1.5 overflow-x-auto pb-1 no-scrollbar">
                  <button
                    onClick={() => setSeciliKategori('all')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                      seciliKategori === 'all'
                        ? 'bg-gold-500 text-stone-950 font-black'
                        : 'bg-zinc-950 text-zinc-400 border border-zinc-800 hover:bg-zinc-800'
                    }`}
                  >
                    Tüm Ürünler
                  </button>

                  {(menuVerisi?.categories || []).map(kat => (
                    <button
                      key={kat.id}
                      onClick={() => setSeciliKategori(kat.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                        seciliKategori === kat.id
                          ? 'bg-gold-500 text-stone-950 font-black'
                          : 'bg-zinc-950 text-zinc-400 border border-zinc-800 hover:bg-zinc-800'
                      }`}
                    >
                      {kat.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[520px] overflow-y-auto pr-1">
                {suzulenUrunler.map(u => (
                  <button
                    key={u.id}
                    onClick={() => urunSepeteEkle(u)}
                    className="bg-zinc-900 rounded-2xl p-3 border border-zinc-800 hover:border-gold-500/80 text-left transition-all shadow-sm active:scale-95 flex flex-col justify-between h-24 group"
                  >
                    <div>
                      <h4 className="font-bold text-white text-xs leading-snug group-hover:text-gold-400 truncate">
                        {u.name}
                      </h4>
                    </div>
                    <div className="flex items-center justify-between border-t border-zinc-800/80 pt-2 mt-auto">
                      <span className="font-black text-sm text-gold-500">{u.price} TL</span>
                      <span className="w-6 h-6 rounded-lg bg-gold-500/20 text-gold-400 flex items-center justify-center font-black text-xs border border-gold-500/30">
                        +
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 bg-zinc-900 rounded-2xl p-4 border border-zinc-800 shadow-md flex flex-col justify-between min-h-[580px]">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
                  <div>
                    <h3 className="font-black text-white text-base">
                      {seciliMasa?.name || 'Masa Seçilmedi'} Adisyonu
                    </h3>
                    <p className="text-[11px] text-gold-500 font-bold">Garson: {aktifGarson?.name}</p>
                  </div>
                  {seciliMasa && (
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
                      seciliMasa.status === 'occupied'
                        ? 'bg-rose-950 text-rose-300 border-rose-800'
                        : 'bg-emerald-950 text-emerald-300 border-emerald-800'
                    }`}>
                      {seciliMasa.status === 'occupied' ? 'Aktif Masa' : 'Yeni Masa'}
                    </span>
                  )}
                </div>

                {aktifOrder && (
                  <div className="mt-3 space-y-2 max-h-56 overflow-y-auto pr-1">
                    <div className="flex items-center justify-between border-b border-zinc-800 pb-1">
                      <p className="text-[10px] font-black tracking-wider uppercase text-zinc-500">
                        Kayıtlı Siparişler (Mutfağa Gidenler)
                      </p>
                      <button
                        onClick={() => setFisModal(aktifOrder)}
                        className="text-[10px] font-bold text-gold-400 hover:text-gold-300 flex items-center space-x-1"
                      >
                        <Printer className="w-3 h-3" />
                        <span>Fiş Yazdır</span>
                      </button>
                    </div>
                    {aktifOrder.items.map((item) => (
                      <div
                        key={item.uniqueId}
                        className={`p-2 rounded-xl text-xs flex items-center justify-between border ${
                          item.status === 'cancelled'
                            ? 'bg-rose-950/30 border-rose-900/50 text-rose-400 line-through'
                            : 'bg-zinc-950 border-zinc-800 text-zinc-200'
                        }`}
                      >
                        <div>
                          <p className="font-bold flex items-center space-x-1.5">
                            <span>{item.quantity}x {item.name}</span>
                            {item.isComplimentary && (
                              <span className="text-[9px] bg-purple-950 text-purple-300 border border-purple-800 px-1 py-0.5 rounded font-black">
                                İKRAM
                              </span>
                            )}
                          </p>
                          {item.note && <p className="text-[10px] text-gold-400 italic">Not: {item.note}</p>}
                          {item.cancelReason && <p className="text-[10px] text-rose-400 font-bold">İptal: {item.cancelReason}</p>}
                        </div>
                        <div className="flex items-center space-x-2 text-right">
                          <div>
                            <span className="font-black">
                              {item.isComplimentary ? '0 TL' : `${item.price * item.quantity} TL`}
                            </span>
                            <p className="text-[9px] text-zinc-500 uppercase font-bold">{item.status}</p>
                          </div>
                          {item.status !== 'cancelled' && (
                            <button
                              onClick={() => setDuzenleItemModal({ item, tableId: seciliMasa.id, tableName: seciliMasa.name })}
                              className="p-1 text-zinc-400 hover:text-rose-400 hover:bg-zinc-800 rounded-lg transition-colors"
                              title="İptal / İkram / Düzenle"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {taslakKalemler.length > 0 && (
                  <div className="mt-4 space-y-2 max-h-56 overflow-y-auto pr-1">
                    <p className="text-[10px] font-black tracking-wider uppercase text-gold-400 border-b border-zinc-800 pb-1 flex items-center justify-between">
                      <span>Yeni Eklenecek Kalemler</span>
                      <span className="text-[9px] bg-gold-500/20 text-gold-300 px-1.5 py-0.5 rounded">Henüz Gönderilmedi</span>
                    </p>
                    {taslakKalemler.map((item) => (
                      <div
                        key={item.uniqueId}
                        className="p-3 bg-stone-900 rounded-2xl text-xs border border-gold-500/40 space-y-2 shadow-sm"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-extrabold text-white text-sm leading-snug">{item.name}</span>
                          <span className="font-black text-gold-400 text-sm tracking-tight flex-shrink-0">{item.price * item.quantity} TL</span>
                        </div>

                        {item.note && (
                          <div className="text-[11px] text-gold-300 font-bold bg-black/60 px-2.5 py-1 rounded-xl border border-gold-500/30">
                            📝 Not: {item.note}
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-1 border-t border-zinc-800">
                          {/* Mobil Uyumlu Parmak Boyutunda Miktar Seçici */}
                          <div className="flex items-center space-x-1 bg-black rounded-xl p-1 border border-zinc-700 shadow-inner">
                            <button
                              type="button"
                              onClick={() => sepettedenMiktarDegistir(item.uniqueId, -1)}
                              className="w-7 h-7 flex items-center justify-center bg-zinc-800 active:bg-zinc-700 text-white rounded-lg font-black hover:bg-zinc-700 active:scale-90 transition-all text-sm select-none"
                              title="1 Azalt"
                            >
                              -
                            </button>
                            <span className="px-2.5 font-black text-white text-sm min-w-[28px] text-center select-none">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => sepettedenMiktarDegistir(item.uniqueId, 1)}
                              className="w-7 h-7 flex items-center justify-center bg-zinc-800 active:bg-zinc-700 text-white rounded-lg font-black hover:bg-zinc-700 active:scale-90 transition-all text-sm select-none"
                              title="1 Artır"
                            >
                              +
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => setGosterNotModal(item.uniqueId)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95 border ${
                              item.note
                                ? 'bg-gold-500 text-stone-950 border-gold-500 font-black'
                                : 'bg-zinc-800 hover:bg-zinc-700 text-gold-400 border-zinc-700'
                            }`}
                          >
                            {item.note ? 'Notu Düzenle' : '+ Not Ekle'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-zinc-800 space-y-3 mt-4">
                <div className="flex items-center justify-between text-sm font-bold text-zinc-400">
                  <span>Toplam Adisyon Tutarı:</span>
                  <span className="text-2xl font-black text-gold-400">{araToplam} TL</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={siparisMutfigaGonder}
                    disabled={taslakKalemler.length === 0 || yukleniyor}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-black rounded-xl text-xs transition-all shadow-md flex items-center justify-center space-x-1.5 active:scale-95"
                  >
                    <Send className="w-4 h-4" />
                    <span>Mutfağa Gönder</span>
                  </button>

                  <button
                    onClick={hesapIste}
                    disabled={!seciliMasa || yukleniyor}
                    className="w-full py-3 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-stone-950 font-black rounded-xl text-xs transition-all shadow-md flex items-center justify-center space-x-1.5 active:scale-95"
                  >
                    <Bell className="w-4 h-4" />
                    <span>Hesap İste</span>
                  </button>
                </div>

                {aktifOrder && (
                  <button
                    onClick={() => setFisModal(aktifOrder)}
                    className="w-full py-2.5 bg-zinc-800 hover:bg-zinc-700 text-gold-400 font-extrabold rounded-xl text-xs flex items-center justify-center space-x-2 transition-colors border border-zinc-700 shadow-sm"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Masa Fişini Önizle & Yazdır</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="text-center py-4 text-xs text-zinc-500">
        <a
          href="https://yusufkaymaz.com.tr"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center space-x-1.5 hover:text-gold-400 transition-colors"
        >
          <span>Made By</span>
          <span className="font-extrabold text-gold-500 underline decoration-gold-500/40 underline-offset-4 hover:decoration-gold-500">
            Yusuf Kaymaz
          </span>
        </a>
      </footer>

      {profilModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <div className="flex items-center space-x-2">
                <Key className="w-5 h-5 text-gold-500" />
                <h3 className="font-black text-white text-sm">Profil & Şifre Güncelle</h3>
              </div>
              <button onClick={() => setProfilModal(false)} className="text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={garsonProfilGuncelle} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-1">E-posta Adresiniz:</label>
                <input
                  type="email"
                  value={profilEmail}
                  onChange={(e) => setProfilEmail(e.target.value)}
                  placeholder="E-posta adresiniz..."
                  className="w-full p-2.5 bg-black border border-zinc-800 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-gold-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-1">Mevcut Şifre / PIN:</label>
                <input
                  type="password"
                  value={eskiPin}
                  onChange={(e) => setEskiPin(e.target.value)}
                  placeholder="Mevcut şifreniz..."
                  className="w-full p-2.5 bg-black border border-zinc-800 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-gold-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-1">Yeni Şifre / PIN:</label>
                <input
                  type="password"
                  value={yeniPin}
                  onChange={(e) => setYeniPin(e.target.value)}
                  placeholder="Yeni 4 haneli şifreniz..."
                  maxLength={8}
                  className="w-full p-2.5 bg-black border border-zinc-800 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-gold-500"
                />
              </div>

              {profilMesaj && (
                <p className="text-xs text-rose-500 font-bold bg-rose-950/40 p-2 rounded-lg border border-rose-900/50">
                  {profilMesaj}
                </p>
              )}

              <div className="flex space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setProfilModal(false)}
                  className="flex-1 py-2.5 bg-zinc-800 hover:bg-zinc-700 font-bold rounded-xl text-xs text-zinc-300"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-gold-500 hover:bg-gold-600 text-stone-950 font-black rounded-xl text-xs shadow-md"
                >
                  Güncelle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {gosterNotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 max-w-sm w-full space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-black text-white text-sm">Ürün Notu Ekle</h4>
              <button onClick={() => setGosterNotModal(null)} className="text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {HAZIR_NOTLAR.map((n, i) => (
                <button
                  key={i}
                  onClick={() => sepetKalemNotEkle(gosterNotModal, n)}
                  className="p-2 bg-stone-900 hover:bg-stone-800 text-gold-400 border border-gold-500/30 rounded-xl text-[11px] font-bold transition-colors"
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {tasimaModal && (
        <div
          onClick={() => setTasimaModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-zinc-900 border border-zinc-700 rounded-2xl p-5 max-w-sm w-full space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h4 className="font-black text-white text-base">Masa Taşı veya Birleştir</h4>
              <button
                onClick={() => setTasimaModal(false)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-zinc-300">
              <strong className="text-amber-400">{seciliMasa?.name}</strong> adisyonu aktarılacak hedef masayı seçin:
            </p>

            <select
              value={hedefMasaId}
              onChange={(e) => setHedefMasaId(e.target.value)}
              className="w-full p-2.5 bg-zinc-800 border border-zinc-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="">Hedef Masa Seçin...</option>
              {masalar.filter(m => m.id !== seciliMasa?.id).map(m => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.status === 'empty' ? 'Boş' : 'Dolu - Birleşir'})
                </option>
              ))}
            </select>

            <div className="flex space-x-2">
              <button
                onClick={() => setTasimaModal(false)}
                className="flex-1 py-2.5 bg-zinc-800 hover:bg-zinc-700 font-bold rounded-xl text-xs text-zinc-300"
              >
                İptal
              </button>
              <button
                onClick={masaTasiBirles}
                disabled={!hedefMasaId}
                className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-stone-950 font-black rounded-xl text-xs shadow-md transition-colors"
              >
                Aktar / Birleştir
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Termal Fiş Modalı */}
      <ThermalReceiptModal
        data={fisModal}
        tables={masalar}
        onClose={() => setFisModal(null)}
      />

      {/* Kalem İptal & Düzenleme Modalı */}
      {duzenleItemModal && (
        <ItemCancelModal
          item={duzenleItemModal.item}
          tableId={duzenleItemModal.tableId}
          tableName={duzenleItemModal.tableName}
          onClose={() => setDuzenleItemModal(null)}
          onCancelSuccess={() => {
            posVerileriYukle();
            setBildirim('İşlem kaydedildi');
          }}
          onIkramSuccess={() => {
            posVerileriYukle();
            setBildirim('İkram durumu güncellendi');
          }}
          onNoteUpdateSuccess={() => {
            posVerileriYukle();
            setBildirim('Sipariş notu güncellendi');
          }}
        />
      )}

      {/* PWA Kurulum Çubuğu */}
      {pwaPrompt && (
        <div className="fixed bottom-4 left-4 right-4 z-40 max-w-md mx-auto bg-stone-900 border border-gold-500/50 rounded-2xl p-3.5 shadow-2xl flex items-center justify-between space-x-3">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-gold-500/20 text-gold-400 flex items-center justify-center font-black">
              📲
            </div>
            <div>
              <p className="text-xs font-black text-white">Uygulama Olarak Yükle</p>
              <p className="text-[10px] text-stone-400">Ana ekrandan hızlıca sipariş alın</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                pwaPrompt.prompt();
                setPwaPrompt(null);
              }}
              className="px-3 py-1.5 bg-gold-500 hover:bg-gold-600 text-stone-950 font-black rounded-xl text-xs transition-colors"
            >
              Yükle
            </button>
            <button
              onClick={() => setPwaPrompt(null)}
              className="p-1 text-stone-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

