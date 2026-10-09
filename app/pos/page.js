'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Coffee, Users, Utensils, CreditCard, DollarSign, Receipt,
  Clock, CheckCircle2, AlertCircle, RefreshCw, ArrowLeftRight,
  Plus, Minus, Trash2, Send, ChevronRight, X, Printer,
  FileText, Search, Sparkles, Filter, ShieldAlert, Award, ChevronDown, Calendar, Lock,
  Gift, Edit3, ArrowLeft, LogOut, BookOpen
} from 'lucide-react';
import ThermalReceiptModal from '../../components/ThermalReceiptModal';
import ItemCancelModal from '../../components/ItemCancelModal';
import LoadingScreen from '../../components/LoadingScreen';
import { cerezAyarla, cerezOku, cerezSil } from '../../lib/cookies';

const HAZIR_NOTLAR = ['Az Şekerli', 'Şekersiz', 'Buzlu', 'Buzsuz', 'Sütlü', 'Acısız', 'Tuzsuz', 'Ekstra Sos', 'Paket Olsun'];

export default function PosSayfasi() {
  const yonlendir = useRouter();

  const [aktifSekme, setAktifSekme] = useState('masalar'); 
  const [garsonlarListesi, setGarsonlarListesi] = useState([]);
  const [seciliGarson, setSeciliGarson] = useState('');
  const [duzenleItemModal, setDuzenleItemModal] = useState(null);
  const [pwaPrompt, setPwaPrompt] = useState(null);

  const [masalar, setMasalar] = useState([]);
  const [orders, setOrders] = useState({});
  const [menuVerisi, setMenuVerisi] = useState(null);

  const [seciliMasa, setSeciliMasa] = useState(null);
  const [seciliKategori, setSeciliKategori] = useState('all');
  const [aramaMetni, setAramaMetni] = useState('');
  const [seciliBolum, setSeciliBolum] = useState('all'); 

  
  const [taslakKalemler, setTaslakKalemler] = useState([]);
  const [adisyonNotu, setAdisyonNotu] = useState('');
  const [gosterNotModal, setGosterNotModal] = useState(null); 

  
  const [tasimaModal, setTasimaModal] = useState(false);
  const [hedefMasaId, setHedefMasaId] = useState('');

  
  const [odemeModal, setOdemeModal] = useState(false);
  const [odemeTuru, setOdemeTuru] = useState('nakit'); 
  const [verilenNakit, setVerilenNakit] = useState('');
  const [indirimTutar, setIndirimTutar] = useState(0);
  const [indirimYuzde, setIndirimYuzde] = useState('');
  const [indirimNot, setIndirimNot] = useState('');
  const [musteriAdi, setMusteriAdi] = useState('');
  const [parcaliTutar, setParcaliTutar] = useState('');
  const [isParcali, setIsParcali] = useState(false);

  
  const [fisModal, setFisModal] = useState(null);

  
  
  const [raporVerisi, setRaporVerisi] = useState(null);
  const [seciliZRaporuModal, setSeciliZRaporuModal] = useState(null);
  const [seciliTarihRapor, setSeciliTarihRapor] = useState('');
  const [raporAltSekme, setRaporAltSekme] = useState('bugun'); 

  
  const [bildirim, setBildirim] = useState('');
  const [yukleniyor, setYukleniyor] = useState(false);

  const [adminOnayli, setAdminOnayli] = useState(false);
  const [adminModalAcik, setAdminModalAcik] = useState(false);
  const [adminSifre, setAdminSifre] = useState('');
  const [adminHata, setAdminHata] = useState('');
  const [adminHedef, setAdminHedef] = useState('');

  const adminIstekKontrol = (hedef) => {
    if (adminOnayli) {
      if (hedef === 'raporlar') {
        raporYukle();
        setAktifSekme('raporlar');
      } else if (hedef === 'odeme') {
        odemeAl();
      } else if (hedef === 'z_kapat') {
        zRaporuKapat();
      }
      return;
    }
    setAdminHedef(hedef);
    setAdminSifre('');
    setAdminHata('');
    setAdminModalAcik(true);
  };

  const adminGirisDogrula = async (e) => {
    if (e) e.preventDefault();
    setAdminHata('');
    try {
      const cev = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sifre: adminSifre })
      });
      const veri = await cev.json();
      if (veri.basarili) {
        setAdminOnayli(true);
        setAdminModalAcik(false);
        const hedef = adminHedef;
        setAdminHedef('');
        bildirimGoster('Admin yetkisi doğrulandı!');
        if (hedef === 'raporlar') {
          raporYukle();
          setAktifSekme('raporlar');
        } else if (hedef === 'odeme') {
          odemeAl();
        } else if (hedef === 'z_kapat') {
          zRaporuKapat();
        }
      } else {
        setAdminHata(veri.mesaj || 'Hatalı yönetici şifresi');
      }
    } catch (hata) {
      setAdminHata('Bağlantı hatası');
    }
  };

  
  const [sifre, setSifre] = useState('');
  const [girisYapildi, setGirisYapildi] = useState(false);
  const [girisHatasi, setGirisHatasi] = useState('');
  const [girisYukleniyor, setGirisYukleniyor] = useState(false);
  const [oturumKontrolEdildi, setOturumKontrolEdildi] = useState(false);

  useEffect(() => {
    try {
      const kayitliOturum = cerezOku('cafesir_pos_oturum') || sessionStorage.getItem('cafesir_pos_oturum');
      if (kayitliOturum === '1') {
        setGirisYapildi(true);
        setAdminOnayli(true);
        cerezAyarla('cafesir_pos_oturum', '1', 30);
      }
    } catch (e) {}
    setOturumKontrolEdildi(true);

    if (typeof window !== 'undefined') {
      window.sifreGoster = async () => {
        try {
          const res = await fetch('/api/admin/sifre-oku');
          const data = await res.json();
          console.log('%c🔑 GÜNCEL ADMİN ŞİFRESİ:', 'color: #f59e0b; font-size: 16px; font-weight: bold;');
          console.log('%c' + (data.adminSifre || 'sir1234'), 'color: #22c55e; font-size: 20px; font-weight: bold; background: #000; padding: 6px 12px; border-radius: 8px;');
          if (data.garsonlar?.length > 0) {
            console.log('%c👤 GARSON PIN LİSTESİ:', 'color: #3b82f6; font-size: 14px; font-weight: bold;');
            console.table(data.garsonlar);
          }
          return data.adminSifre;
        } catch (e) {
          console.error('Şifre okunamadı:', e);
        }
      };
      window.getSifre = window.sifreGoster;
    }
  }, []);

  const posGirisYap = async (e) => {
    if (e) e.preventDefault();
    if (!sifre) return;
    setGirisHatasi('');
    setGirisYukleniyor(true);
    try {
      const cev = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sifre, tip: 'pos' })
      });
      const veri = await cev.json();
      if (veri.basarili) {
        setGirisYapildi(true);
        setAdminOnayli(true);
        try {
          cerezAyarla('cafesir_pos_oturum', '1', 30);
          sessionStorage.setItem('cafesir_pos_oturum', '1');
        } catch (err) {}
        bildirimGoster('POS Sistemine hoş geldiniz!');
      } else {
        setGirisHatasi(veri.mesaj || 'Hatalı şifre');
      }
    } catch (hata) {
      setGirisHatasi('Bağlantı hatası');
    } finally {
      setGirisYukleniyor(false);
    }
  };

  const posCikisYap = () => {
    try {
      cerezSil('cafesir_pos_oturum');
      sessionStorage.removeItem('cafesir_pos_oturum');
      fetch('/api/logout', { method: 'POST' }).catch(() => {});
    } catch (e) {}
    setGirisYapildi(false);
    setAdminOnayli(false);
    setSifre('');
  };

  useEffect(() => {
    if (!girisYapildi) return;

    veriYukle();
    menuYukle();
    garsonlarıYukle();

    const pwaHandler = (e) => {
      e.preventDefault();
      setPwaPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', pwaHandler);

    const timer = setInterval(() => {
      posVerileriYukle();
    }, 4000); 
    return () => {
      clearInterval(timer);
      window.removeEventListener('beforeinstallprompt', pwaHandler);
    };
  }, [girisYapildi]);

  const garsonlarıYukle = async () => {
    try {
      const cev = await fetch('/api/pos/waiters');
      const veri = await cev.json();
      if (veri.basarili && Array.isArray(veri.waiters)) {
        setGarsonlarListesi(veri.waiters);
        if (veri.waiters.length > 0) {
          if (!seciliGarson || !veri.waiters.some(w => w.name === seciliGarson)) {
            setSeciliGarson(veri.waiters[0].name);
          }
        } else {
          setSeciliGarson('');
        }
      }
    } catch (hata) {}
  };

  const bildirimGoster = (mesaj) => {
    setBildirim(mesaj);
    setTimeout(() => setBildirim(''), 3000);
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
    await raporYukle();
    setYukleniyor(false);
  };

  const raporYukle = async (tarih = '') => {
    try {
      const url = tarih ? `/api/pos/reports?tarih=${tarih}` : '/api/pos/reports';
      const cev = await fetch(url);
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
          waiterName: seciliGarson,
          items: taslakKalemler,
          notes: adisyonNotu
        })
      });
      const veri = await cev.json();
      if (veri.basarili) {
        setOrders(veri.orders);
        setMasalar(veri.tables);
        setTaslakKalemler([]);
        bildirimGoster('Sipariş mutfağa aktarıldı!');
      } else {
        alert(veri.mesaj || 'Hata oluştu');
      }
    } catch (hata) {
      alert('Sunucuya erişilemedi');
    } finally {
      setYukleniyor(false);
    }
  };

  
  const masaIptalEt = async (tableId) => {
    if (!confirm('Bu masanın siparişini tamamen iptal edip masayı boşaltmak istediğinize emin misiniz?')) return;
    try {
      const cev = await fetch('/api/pos/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ islem: 'masa_iptal', tableId })
      });
      const veri = await cev.json();
      if (veri.basarili) {
        setOrders(veri.orders);
        setMasalar(veri.tables);
        bildirimGoster('Masa siparişi tamamen iptal edildi');
      }
    } catch (hata) {
      alert('Bağlantı hatası');
    }
  };

  
  const masaTasiBirles = async () => {
    if (!seciliMasa || !hedefMasaId) return;
    try {
      const cev = await fetch('/api/pos/tables', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          islem: 'tasima',
          kaynakMasaId: seciliMasa.id,
          hedefMasaId
        })
      });
      const veri = await cev.json();
      if (veri.basarili) {
        setMasalar(veri.tables);
        setOrders(veri.orders);
        setTasimaModal(false);
        setAktifSekme('masalar');
        bildirimGoster(veri.mesaj);
      } else {
        alert(veri.mesaj);
      }
    } catch (hata) {}
  };

  
  const mutfakDurumGuncelle = async (tableId, itemId, yeniDurum) => {
    try {
      const cev = await fetch('/api/pos/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          islem: 'durum_guncelle',
          tableId,
          itemId,
          status: yeniDurum
        })
      });
      const veri = await cev.json();
      if (veri.basarili) {
        setOrders(veri.orders);
        bildirimGoster('Sipariş durumu güncellendi');
      }
    } catch (hata) {}
  };

  
  const odemeAl = async () => {
    if (!seciliMasa) return;
    const mevcutOrder = orders[seciliMasa.id];
    if (!mevcutOrder) return;

    setYukleniyor(true);
    try {
      const islemTipi = isParcali ? 'parcali_odeme' : 'odeme_al';
      const cev = await fetch('/api/pos/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          islem: islemTipi,
          tableId: seciliMasa.id,
          paymentType: odemeTuru,
          amountPaid: isParcali ? parcaliTutar : verilenNakit,
          discountAmount: indirimTutar,
          discountNote: indirimNot,
          customerName: musteriAdi
        })
      });
      const veri = await cev.json();
      if (veri.basarili) {
        setMasalar(veri.tables);
        setOrders(veri.orders);
        setOdemeModal(false);
        setFisModal(veri.transaction);
        raporYukle();
        bildirimGoster(veri.mesaj);
      } else {
        alert(veri.mesaj);
      }
    } catch (hata) {
      alert('İşlem başarısız');
    } finally {
      setYukleniyor(false);
    }
  };

  
  const zRaporuKapat = async () => {
    if (!confirm('Gün sonu yapılıp Z-Raporu kapatılsın mı? Bu işlem bugünkü kasa devrini arşivler.')) return;
    try {
      const cev = await fetch('/api/pos/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ islem: 'z_kapat' })
      });
      const veri = await cev.json();
      if (veri.basarili) {
        bildirimGoster('Z Raporu başarıyla kapatıldı!');
        if (veri.zRaporu) {
          setSeciliZRaporuModal(veri.zRaporu);
        }
        raporYukle();
      } else {
        bildirimGoster(veri.mesaj || 'Z-Raporu kapatılamadı');
      }
    } catch (hata) {
      bildirimGoster('Bağlantı hatası oluştu');
    }
  };

  
  const aktifOrder = seciliMasa ? orders[seciliMasa.id] : null;
  const araToplam = (aktifOrder?.subtotal || 0) + taslakKalemler.reduce((acc, i) => acc + (i.price * i.quantity), 0);
  const geneltoplam = Math.max(0, araToplam - (parseFloat(indirimTutar) || 0));

  const handleYuzdeChange = (val) => {
    setIndirimYuzde(val);
    const yuzde = parseFloat(val);
    if (!isNaN(yuzde) && yuzde >= 0 && araToplam > 0) {
      const tutar = parseFloat(((araToplam * yuzde) / 100).toFixed(2));
      setIndirimTutar(tutar);
    } else if (val === '' || val === 0 || isNaN(yuzde)) {
      setIndirimTutar(0);
    }
  };

  const handleTLChange = (val) => {
    setIndirimTutar(val);
    const tutar = parseFloat(val);
    if (!isNaN(tutar) && tutar >= 0 && araToplam > 0) {
      const yuzde = ((tutar / araToplam) * 100).toFixed(1);
      setIndirimYuzde(yuzde);
    } else if (val === '' || val === 0 || isNaN(tutar)) {
      setIndirimYuzde('');
    }
  };

  
  const suzulenUrunler = (menuVerisi?.items || []).filter(u => {
    const katEsit = seciliKategori === 'all' || u.category === seciliKategori;
    if (!katEsit) return false;
    if (!aramaMetni) return true;
    const q = aramaMetni.toLocaleLowerCase('tr-TR').trim();
    const isimMatch = (u.name || '').toLocaleLowerCase('tr-TR').includes(q);
    const tagMatch = (u.tags || []).some(t => t.toLocaleLowerCase('tr-TR').includes(q));
    return isimMatch || tagMatch;
  });

  
  const suzulenMasalar = masalar.filter(m => {
    if (seciliBolum === 'all') return true;
    return m.section === seciliBolum;
  });

  if (!oturumKontrolEdildi) {
    return null;
  }

  if (!girisYapildi) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-950 p-4">
        <div className="bg-stone-900 rounded-3xl p-8 max-w-sm w-full shadow-2xl border border-stone-800 text-center">
          <div className="w-16 h-16 bg-stone-950 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-stone-800 p-1.5 overflow-hidden shadow-inner">
            <img src="/logo.png" alt="CAFE SIR Logo" className="w-full h-full object-contain rounded-xl" />
          </div>
          <h2 className="text-xl font-bold text-white mb-1">CAFE SIR Kasa & POS</h2>
          <p className="text-xs text-stone-400 mb-6">Adisyon ve kasa sistemine erişmek için şifrenizi girin.</p>

          <form onSubmit={posGirisYap} className="space-y-4">
            <div>
              <input
                type="password"
                value={sifre}
                onChange={(e) => setSifre(e.target.value)}
                placeholder="POS & Kasa Şifresi"
                required
                autoFocus
                className="w-full px-4 py-3 bg-stone-800/80 border border-stone-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30 text-center text-white placeholder-stone-500 font-bold tracking-wider"
              />
            </div>

            {girisHatasi && (
              <p className="text-xs font-semibold text-rose-400 bg-rose-950/40 border border-rose-800/60 p-2.5 rounded-xl">
                {girisHatasi}
              </p>
            )}

            <button
              type="submit"
              disabled={girisYukleniyor}
              className="w-full bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-bold py-3.5 rounded-xl text-sm transition-all shadow-md active:scale-95 disabled:opacity-50 flex items-center justify-center space-x-2"
            >
              <Lock className="w-4 h-4" />
              <span>{girisYukleniyor ? 'Giriş Yapılıyor...' : 'Giriş Yap'}</span>
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-stone-800/80 flex items-center justify-between text-xs text-stone-400">
            <button
              onClick={() => yonlendir.push('/')}
              className="inline-flex items-center text-stone-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 mr-1" />
              Menüye Dön
            </button>
            <button
              onClick={() => yonlendir.push('/admin')}
              className="inline-flex items-center text-stone-400 hover:text-amber-400 transition-colors"
            >
              <span>Yönetici Paneli</span>
              <ChevronRight className="w-3.5 h-3.5 ml-1" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!menuVerisi) {
    return (
      <LoadingScreen
        karanlikMod={false}
        mesaj="POS Terminali Başlatılıyor"
        altMesaj="Masa ve Kasa Verileri Hazırlanıyor..."
      />
    );
  }

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col font-sans select-none pb-12">
      {}
      {bildirim && (
        <div className="fixed bottom-6 right-6 z-50 bg-stone-900 text-white px-5 py-3 rounded-2xl text-xs font-bold shadow-2xl flex items-center space-x-2 border border-stone-800 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{bildirim}</span>
        </div>
      )}

      {}
      <header className="bg-stone-900 text-stone-100 py-3 px-4 shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => yonlendir.push('/admin')}
              className="p-1 bg-stone-800 hover:bg-stone-700 rounded-xl transition-colors overflow-hidden border border-stone-700"
              title="Yönetime Dön"
            >
              <img src="/logo.png" alt="CAFE SIR Logo" className="w-7 h-7 object-contain rounded-lg" />
            </button>
            <div>
              <h1 className="text-base font-extrabold tracking-wide text-white leading-tight">
                CAFE SIR POS & Adisyon
              </h1>
              <p className="text-[10px] text-stone-400">Garson & Kasa Terminali</p>
            </div>
          </div>

          {}
          <div className="flex items-center space-x-2">
            <div className="relative">
              <select
                value={seciliGarson}
                onChange={(e) => setSeciliGarson(e.target.value)}
                className="bg-stone-800 border border-stone-700 text-stone-200 text-xs font-bold px-3 py-1.5 rounded-xl appearance-none pr-7 focus:outline-none cursor-pointer"
              >
                {garsonlarListesi.length === 0 ? (
                  <option value="">Garson Tanımlanmadı</option>
                ) : (
                  garsonlarListesi.map((g, i) => (
                    <option key={g.id || i} value={g.name}>{g.name}</option>
                  ))
                )}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-stone-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <button
              onClick={() => yonlendir.push('/rehber')}
              className="p-1.5 bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors text-white"
              title="Kullanım Kılavuzu"
            >
              <BookOpen className="w-4 h-4" />
            </button>

            <button
              onClick={() => {
                if (adminOnayli) {
                  setAdminOnayli(false);
                  if (aktifSekme === 'raporlar') setAktifSekme('masalar');
                  bildirimGoster('Admin yetkisi kilitlendi');
                } else {
                  adminIstekKontrol('kilidi_ac');
                }
              }}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                adminOnayli
                  ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300'
                  : 'bg-stone-800 border-stone-700 text-stone-400 hover:text-white'
              }`}
              title={adminOnayli ? 'Admin Yetkisi Aktif (Kilitlemek için Tıklayın)' : 'Admin Girişi Yap'}
            >
              <Lock className={`w-3.5 h-3.5 ${adminOnayli ? 'text-emerald-400' : 'text-amber-400'}`} />
              <span className="hidden sm:inline">{adminOnayli ? 'Admin Yetkili' : 'Kasa Kilitli'}</span>
            </button>

            <button
              onClick={veriYukle}
              className={`p-2 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-xl transition-all ${yukleniyor ? 'animate-spin' : ''}`}
              title="Verileri Yenile"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <button
              onClick={posCikisYap}
              className="flex items-center space-x-1 bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 px-3 py-1.5 rounded-xl text-xs font-bold border border-rose-800/60 transition-all shadow-sm active:scale-95"
              title="POS Oturumunu Kapat"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Çıkış</span>
            </button>
          </div>
        </div>
      </header>

      {}
      <nav className="bg-white border-b border-stone-200 sticky top-12 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto flex overflow-x-auto no-scrollbar">
          <button
            onClick={() => setAktifSekme('masalar')}
            className={`flex items-center space-x-2 px-5 py-3 text-xs font-bold border-b-2 whitespace-nowrap transition-colors ${
              aktifSekme === 'masalar'
                ? 'border-amber-600 text-amber-900 bg-amber-50 font-black'
                : 'border-transparent text-stone-600 hover:text-stone-900'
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
            className={`flex items-center space-x-2 px-5 py-3 text-xs font-bold border-b-2 whitespace-nowrap transition-colors ${
              aktifSekme === 'adisyon'
                ? 'border-amber-600 text-amber-900 bg-amber-50 font-black'
                : 'border-transparent text-stone-600 hover:text-stone-900'
            }`}
          >
            <Utensils className="w-4 h-4" />
            <span>Sipariş Terminali {seciliMasa ? `(${seciliMasa.name})` : ''}</span>
          </button>

          <button
            onClick={() => setAktifSekme('kasa')}
            className={`flex items-center space-x-2 px-5 py-3 text-xs font-bold border-b-2 whitespace-nowrap transition-colors ${
              aktifSekme === 'kasa'
                ? 'border-amber-600 text-amber-900 bg-amber-50 font-black'
                : 'border-transparent text-stone-600 hover:text-stone-900'
            }`}
          >
            <Receipt className="w-4 h-4" />
            <span>Kasa & Ödemeler</span>
          </button>

          <button
            onClick={() => setAktifSekme('mutfak')}
            className={`flex items-center space-x-2 px-5 py-3 text-xs font-bold border-b-2 whitespace-nowrap transition-colors ${
              aktifSekme === 'mutfak'
                ? 'border-amber-600 text-amber-900 bg-amber-50 font-black'
                : 'border-transparent text-stone-600 hover:text-stone-900'
            }`}
          >
            <Clock className="w-4 h-4 text-amber-500" />
            <span>Mutfak Ekranı</span>
          </button>

          <button
            onClick={() => adminIstekKontrol('raporlar')}
            className={`flex items-center space-x-2 px-5 py-3 text-xs font-bold border-b-2 whitespace-nowrap transition-colors ${
              aktifSekme === 'raporlar'
                ? 'border-amber-600 text-amber-900 bg-amber-50 font-black'
                : 'border-transparent text-stone-600 hover:text-stone-900'
            }`}
          >
            <Lock className={`w-3.5 h-3.5 ${adminOnayli ? 'text-emerald-500' : 'text-amber-500'}`} />
            <span>Gün Sonu & Z-Raporu</span>
          </button>
        </div>
      </nav>

      {}
      <main className="max-w-7xl mx-auto w-full p-4 flex-1">

        {}
        {aktifSekme === 'masalar' && (
          <div className="space-y-4">

            {}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {suzulenMasalar.map(m => {
                const isDolu = m.status === 'occupied';
                const isHesap = m.status === 'bill_requested';
                const ord = orders[m.id];

                return (
                  <div
                    key={m.id}
                    onClick={() => masaSec(m)}
                    className={`rounded-2xl p-4 border-2 transition-all cursor-pointer shadow-sm active:scale-95 flex flex-col justify-between min-h-[125px] ${
                      isHesap
                        ? 'bg-amber-50 border-amber-400 text-amber-900 animate-pulse'
                        : isDolu
                        ? 'bg-rose-50/90 border-rose-400 text-rose-950'
                        : 'bg-white border-stone-200/90 hover:border-stone-400 text-stone-800'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-sm">{m.name}</span>
                      <span className={`w-3 h-3 rounded-full ${
                        isHesap ? 'bg-amber-500' : isDolu ? 'bg-rose-500' : 'bg-emerald-400'
                      }`} />
                    </div>

                    <div className="my-2">
                      {isDolu || isHesap ? (
                        <div>
                          <p className="text-lg font-black text-stone-900">
                            {m.total || ord?.total || 0} TL
                          </p>
                          <p className="text-[10px] text-stone-500 flex items-center space-x-1">
                            <span>{ord?.items?.filter(i => i.status !== 'cancelled').length || 0} Kalem</span>
                            <span>•</span>
                            <span>{ord?.waiterName || 'Garson'}</span>
                          </p>
                        </div>
                      ) : (
                        <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/60 inline-block">
                          Boş Masa
                        </span>
                      )}
                    </div>

                    <div className="text-[10px] text-stone-400 flex items-center justify-between border-t border-stone-200/60 pt-1.5 mt-1">
                      <span className="capitalize">{m.section}</span>
                      {isHesap && <span className="font-bold text-amber-700">Hesap İstendi</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {}
        {aktifSekme === 'adisyon' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            
            {}
            <div className="lg:col-span-7 space-y-3">
              {}
              <div className="bg-white rounded-2xl p-3 border border-stone-200 flex items-center justify-between shadow-sm">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-bold text-stone-500">Masa:</span>
                  <select
                    value={seciliMasa?.id || ''}
                    onChange={(e) => {
                      const bul = masalar.find(m => m.id === e.target.value);
                      if (bul) masaSec(bul);
                    }}
                    className="bg-stone-100 border border-stone-300 font-black text-sm px-3 py-1.5 rounded-xl text-stone-800 focus:outline-none"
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
                    className="flex items-center space-x-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors border border-stone-200"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5 text-cafe-600" />
                    <span>Masa Taşı/Birleştir</span>
                  </button>
                )}
              </div>

              {}
              <div className="bg-white rounded-2xl p-3 border border-stone-200 shadow-sm space-y-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                  <input
                    type="text"
                    value={aramaMetni}
                    onChange={(e) => setAramaMetni(e.target.value)}
                    placeholder="Hızlı ürün ara..."
                    className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-200 text-stone-900 placeholder:text-stone-400 placeholder:font-normal rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-cafe-500/30"
                  />
                </div>

                <div className="flex space-x-1.5 overflow-x-auto pb-1 no-scrollbar">
                  <button
                    onClick={() => setSeciliKategori('all')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                      seciliKategori === 'all'
                        ? 'bg-cafe-600 text-white shadow-sm'
                        : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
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
                          ? 'bg-cafe-600 text-white shadow-sm'
                          : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                      }`}
                    >
                      {kat.name}
                    </button>
                  ))}
                </div>
              </div>

              {}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[520px] overflow-y-auto pr-1">
                {suzulenUrunler.map(u => (
                  <button
                    key={u.id}
                    onClick={() => urunSepeteEkle(u)}
                    className="bg-white rounded-2xl p-3 border border-stone-200/80 hover:border-cafe-500 text-left transition-all shadow-sm active:scale-95 flex flex-col justify-between h-24 group"
                  >
                    <div>
                      <h4 className="font-extrabold text-stone-900 text-xs leading-snug group-hover:text-cafe-600">
                        {u.name}
                      </h4>
                    </div>
                    <div className="flex items-center justify-between border-t border-stone-100 pt-2 mt-auto">
                      <span className="font-black text-sm text-cafe-600">{u.price} TL</span>
                      <span className="w-6 h-6 rounded-lg bg-amber-100 text-amber-900 group-hover:bg-amber-500 group-hover:text-stone-950 flex items-center justify-center font-black text-xs transition-colors">
                        +
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {}
            <div className="lg:col-span-5 bg-white rounded-2xl p-4 border border-stone-200 shadow-sm flex flex-col justify-between min-h-[580px]">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-stone-200">
                  <div>
                    <h3 className="font-black text-stone-900 text-base">
                      {seciliMasa?.name || 'Masa Seçilmedi'} Adisyonu
                    </h3>
                    <p className="text-[11px] text-stone-500">Garson: {seciliGarson}</p>
                  </div>
                  {seciliMasa && (
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                      seciliMasa.status === 'occupied'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {seciliMasa.status === 'occupied' ? 'Aktif Masa' : 'Yeni Masa'}
                    </span>
                  )}
                </div>

                {}
                {aktifOrder && (
                  <div className="mt-3 space-y-2">
                    <h4 className="text-[11px] font-extrabold text-stone-400 uppercase tracking-wider">
                      Mutfağa Gönderilen Kalemler
                    </h4>

                    <div className="space-y-1.5 max-h-48 overflow-y-auto">
                      {aktifOrder.items.map(item => (
                        <div
                          key={item.uniqueId}
                          className={`flex items-center justify-between p-2 rounded-xl text-xs border ${
                            item.status === 'cancelled'
                              ? 'bg-rose-50/60 border-rose-200 text-rose-500 line-through'
                              : 'bg-stone-50 border-stone-200 text-stone-800'
                          }`}
                        >
                          <div className="flex-1">
                            <span className="font-bold flex items-center space-x-1">
                              <span>{item.quantity}x {item.name}</span>
                              {item.isComplimentary && (
                                <span className="text-[9px] bg-purple-100 text-purple-700 font-black px-1.5 py-0.5 rounded border border-purple-200">
                                  İKRAM
                                </span>
                              )}
                            </span>
                            {item.note && (
                              <span className="block text-[10px] text-amber-700 font-semibold">Not: {item.note}</span>
                            )}
                            {item.cancelReason && (
                              <span className="block text-[10px] text-rose-600 font-bold">İptal: {item.cancelReason}</span>
                            )}
                          </div>

                          <div className="flex items-center space-x-2">
                            <span className="font-extrabold text-stone-900">
                              {item.isComplimentary ? '0 TL' : `${item.price * item.quantity} TL`}
                            </span>
                            {item.status !== 'cancelled' && (
                              <button
                                onClick={() => setDuzenleItemModal({ item, tableId: seciliMasa.id, tableName: seciliMasa.name })}
                                className="p-1 text-stone-500 hover:text-rose-600 hover:bg-stone-200 rounded-lg transition-colors"
                                title="Düzenle / İptal / İkram"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-4">
                  <h4 className="text-xs font-black text-amber-900 uppercase tracking-wider mb-2.5 flex items-center justify-between bg-amber-100/70 border border-amber-200/80 px-3 py-1.5 rounded-xl">
                    <span>Yeni Eklenecek Kalemler ({taslakKalemler.length})</span>
                    <span className="text-[10px] font-bold text-amber-800 bg-amber-200/80 px-2 py-0.5 rounded-lg">
                      Henüz Gönderilmedi
                    </span>
                  </h4>

                  {taslakKalemler.length === 0 ? (
                    <p className="text-xs text-stone-400 text-center py-4 border border-dashed border-stone-200 rounded-xl">
                      Soldaki menüden ürün seçiniz.
                    </p>
                  ) : (
                    <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                      {taslakKalemler.map(item => (
                        <div 
                          key={item.uniqueId} 
                          className="bg-stone-50 hover:bg-stone-100/90 border-2 border-amber-300/80 p-3 rounded-2xl text-xs space-y-2 shadow-xs transition-all"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-extrabold text-stone-900 text-sm leading-snug">{item.name}</span>
                            <span className="font-black text-amber-700 text-sm tracking-tight flex-shrink-0">
                              {item.price * item.quantity} TL
                            </span>
                          </div>

                          {item.note && (
                            <div className="text-[11px] font-bold text-amber-900 bg-amber-100/90 border border-amber-300 px-2.5 py-1 rounded-lg">
                              📝 Not: {item.note}
                            </div>
                          )}

                          <div className="flex items-center justify-between pt-1 border-t border-stone-200/70">
                            {/* Miktar Arttır / Azalt (Dokunmatik ve Yüksek Kontrastlı) */}
                            <div className="flex items-center space-x-1 bg-white rounded-xl border border-stone-300 shadow-xs p-0.5">
                              <button
                                type="button"
                                onClick={() => sepettedenMiktarDegistir(item.uniqueId, -1)}
                                className="w-7 h-7 flex items-center justify-center text-stone-800 hover:text-black font-black hover:bg-stone-100 active:bg-stone-200 rounded-lg active:scale-90 transition-all text-sm select-none"
                                title="1 Azalt"
                              >
                                -
                              </button>
                              <span className="font-black text-stone-900 px-2.5 text-sm min-w-[28px] text-center select-none">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => sepettedenMiktarDegistir(item.uniqueId, 1)}
                                className="w-7 h-7 flex items-center justify-center text-stone-800 hover:text-black font-black hover:bg-stone-100 active:bg-stone-200 rounded-lg active:scale-90 transition-all text-sm select-none"
                                title="1 Artır"
                              >
                                +
                              </button>
                            </div>

                            {/* Hızlı Not Ekle Butonu */}
                            <button
                              type="button"
                              onClick={() => setGosterNotModal(item.uniqueId)}
                              className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-all active:scale-95 flex items-center space-x-1 shadow-xs ${
                                item.note
                                  ? 'bg-amber-500 hover:bg-amber-600 text-stone-950 border-amber-600 font-extrabold'
                                  : 'bg-white hover:bg-amber-50 text-amber-800 border-amber-300'
                              }`}
                            >
                              <span>{item.note ? 'Notu Düzenle' : '+ Hızlı Not'}</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {}
              <div className="pt-4 border-t border-stone-200 space-y-3 mt-4">
                <div className="flex items-center justify-between text-base font-black text-stone-900">
                  <span>Toplam Adisyon Tutarı:</span>
                  <span className="text-xl text-cafe-600">{araToplam} TL</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={siparisMutfigaGonder}
                    disabled={taslakKalemler.length === 0}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-extrabold rounded-xl text-xs transition-all shadow-md flex items-center justify-center space-x-2 active:scale-95"
                  >
                    <Send className="w-4 h-4" />
                    <span>Mutfağa Gönder</span>
                  </button>

                  <button
                    onClick={() => {
                      if (seciliMasa) setAktifSekme('kasa');
                    }}
                    disabled={!aktifOrder && taslakKalemler.length === 0}
                    className="w-full py-3 bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-white font-extrabold rounded-xl text-xs transition-all shadow-md flex items-center justify-center space-x-2 active:scale-95"
                  >
                    <CreditCard className="w-4 h-4 text-cafe-400" />
                    <span>Hesap Kapat</span>
                  </button>
                </div>

                {aktifOrder && (
                  <div className="flex space-x-2 pt-1">
                    <button
                      onClick={() => setFisModal(aktifOrder)}
                      className="flex-1 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold rounded-xl text-xs flex items-center justify-center space-x-1.5 transition-colors border border-stone-200"
                    >
                      <Printer className="w-3.5 h-3.5 text-stone-600" />
                      <span>Fiş / Adisyon Yazdır</span>
                    </button>
                    <button
                      onClick={() => masaIptalEt(seciliMasa.id)}
                      className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold rounded-xl text-xs flex items-center justify-center space-x-1 transition-colors border border-rose-200"
                      title="Masayı Sıfırla / İptal Et"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Masayı Sıfırla</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {}
        {aktifSekme === 'kasa' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            
            {}
            <div className="lg:col-span-5 bg-white rounded-2xl p-4 border border-stone-200 shadow-sm space-y-3">
              <h3 className="font-black text-stone-900 text-sm flex items-center space-x-2">
                <Receipt className="w-4 h-4 text-cafe-600" />
                <span>Ödeme Bekleyen Adisyonlar ({Object.keys(orders).length})</span>
              </h3>

              <div className="space-y-2 max-h-[500px] overflow-y-auto">
                {Object.keys(orders).length === 0 ? (
                  <p className="text-xs text-stone-400 text-center py-8">Açık adisyon bulunmuyor.</p>
                ) : (
                  Object.entries(orders).map(([mId, ord]) => {
                    const masa = masalar.find(m => m.id === mId);
                    const isSecili = seciliMasa?.id === mId;

                    return (
                      <div
                        key={mId}
                        onClick={() => {
                          if (masa) setSeciliMasa(masa);
                        }}
                        className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${
                          isSecili
                            ? 'bg-amber-500 border-amber-600 shadow-md ring-2 ring-amber-300/60'
                            : 'bg-stone-50 hover:bg-stone-100 border-stone-200 hover:border-amber-300'
                        }`}
                      >
                        <div>
                          <h4 className={`font-black text-xs ${isSecili ? 'text-stone-950 font-black' : 'text-stone-900 font-extrabold'}`}>
                            {masa?.name || mId}
                          </h4>
                          <p className={`text-[10px] font-bold ${isSecili ? 'text-stone-900/80' : 'text-stone-500'}`}>
                            {ord.waiterName || 'Garson'} • {ord.items?.length || 0} Kalem
                          </p>
                        </div>

                        <div className="text-right">
                          <span className={`font-black text-sm block ${isSecili ? 'text-stone-950' : 'text-stone-900'}`}>
                            {ord.total} TL
                          </span>
                          <span className={`block text-[10px] font-black ${isSecili ? 'text-stone-950 underline' : 'text-amber-700'}`}>
                            Ödeme Al →
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {}
            <div className="lg:col-span-7 bg-white rounded-2xl p-5 border border-stone-200 shadow-sm flex flex-col justify-between min-h-[520px]">
              {seciliMasa && orders[seciliMasa.id] ? (
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-stone-200 mb-4">
                    <div>
                      <h3 className="font-black text-stone-900 text-lg">{seciliMasa.name} Hesabı</h3>
                      <p className="text-xs text-stone-500">Adisyon ID: {orders[seciliMasa.id].id}</p>
                    </div>

                    <button
                      onClick={() => setFisModal(orders[seciliMasa.id])}
                      className="flex items-center space-x-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors border border-stone-200"
                    >
                      <Printer className="w-3.5 h-3.5 text-stone-600" />
                      <span>Fiş Önizleme / Yazdır</span>
                    </button>
                  </div>

                  {}
                  <div className="space-y-2 max-h-60 overflow-y-auto mb-4">
                    {orders[seciliMasa.id].items.map(item => (
                      <div key={item.uniqueId} className="flex items-center justify-between p-2 bg-stone-50 rounded-xl text-xs border border-stone-100">
                        <span className="font-bold text-stone-800">{item.quantity}x {item.name}</span>
                        <span className="font-black text-stone-900">{item.price * item.quantity} TL</span>
                      </div>
                    ))}
                  </div>

                  {/* İndirim & İkram Bölümü */}
                  <div className="bg-stone-100 p-3.5 rounded-2xl border border-stone-200 space-y-3 mb-4 shadow-inner">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-stone-900 flex items-center space-x-1">
                        <Gift className="w-3.5 h-3.5 text-amber-600" />
                        <span>İndirim / İkram Uygula:</span>
                      </span>
                      {(indirimTutar > 0 || indirimYuzde !== '') && (
                        <button
                          type="button"
                          onClick={() => { setIndirimTutar(0); setIndirimYuzde(''); }}
                          className="text-[11px] font-extrabold text-rose-600 hover:text-rose-800 hover:underline"
                        >
                          Sıfırla
                        </button>
                      )}
                    </div>

                    {/* Hızlı Yüzde Butonları */}
                    <div className="flex items-center space-x-1.5 overflow-x-auto pb-0.5">
                      {[
                        { label: '%5', val: 5 },
                        { label: '%10', val: 10 },
                        { label: '%15', val: 15 },
                        { label: '%20', val: 20 },
                        { label: '%50', val: 50 },
                        { label: 'İkram (%100)', val: 100 }
                      ].map(b => (
                        <button
                          key={b.label}
                          type="button"
                          onClick={() => handleYuzdeChange(b.val)}
                          className={`px-2.5 py-1 text-[11px] font-black rounded-lg transition-all border ${
                            parseFloat(indirimYuzde) === b.val
                              ? 'bg-stone-900 text-white border-stone-900 shadow-sm'
                              : 'bg-white text-stone-900 border-stone-300 hover:bg-stone-200'
                          }`}
                        >
                          {b.label}
                        </button>
                      ))}
                    </div>

                    {/* Çift Girdi (Yüzde % ve TL Tutar) */}
                    <div className="grid grid-cols-2 gap-2 pt-1.5 border-t border-stone-200/80">
                      <div className="flex items-center space-x-1 bg-white p-1.5 rounded-xl border border-stone-300 shadow-sm focus-within:ring-2 focus-within:ring-stone-900">
                        <span className="text-[11px] font-black text-stone-900 pl-1">%</span>
                        <input
                          type="number"
                          step="0.1"
                          min="0"
                          max="100"
                          value={indirimYuzde}
                          onChange={(e) => handleYuzdeChange(e.target.value)}
                          placeholder="0"
                          className="w-full text-right bg-transparent text-xs font-black text-stone-900 placeholder:text-stone-400 focus:outline-none"
                        />
                        <span className="text-[10px] font-extrabold text-stone-600 pr-1">Yüzde</span>
                      </div>

                      <div className="flex items-center space-x-1 bg-white p-1.5 rounded-xl border border-stone-300 shadow-sm focus-within:ring-2 focus-within:ring-stone-900">
                        <span className="text-[11px] font-black text-stone-900 pl-1">₺</span>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={indirimTutar}
                          onChange={(e) => handleTLChange(e.target.value)}
                          placeholder="0.00"
                          className="w-full text-right bg-transparent text-xs font-black text-stone-900 placeholder:text-stone-400 focus:outline-none"
                        />
                        <span className="text-[10px] font-extrabold text-stone-600 pr-1">TL</span>
                      </div>
                    </div>
                  </div>

                  {}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-stone-700">Ödeme Yöntemi Seçin:</label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { id: 'nakit', label: '💵 Nakit' },
                        { id: 'kredi_karti', label: '💳 Kredi Kartı' }
                      ].map(t => (
                        <button
                          key={t.id}
                          onClick={() => setOdemeTuru(t.id)}
                          className={`py-3 rounded-xl text-xs font-extrabold transition-all border ${
                            odemeTuru === t.id
                              ? 'bg-stone-900 text-white border-stone-900 shadow-md'
                              : 'bg-stone-50 text-stone-800 border-stone-200 hover:bg-stone-100'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {}
                  {/* Nakit Ödeme & Para Üstü Hesabı */}
                  {odemeTuru === 'nakit' && (
                    <div className="mt-3 p-3.5 bg-stone-100 border border-stone-300 rounded-2xl space-y-2.5 shadow-inner">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-stone-900">Müşteriden Alınan Nakit:</span>
                        <div className="flex items-center space-x-1">
                          <input
                            type="number"
                            step="0.01"
                            value={verilenNakit}
                            onChange={(e) => setVerilenNakit(e.target.value)}
                            placeholder={`${geneltoplam} TL`}
                            className="w-28 px-3 py-1.5 bg-white border border-stone-400 rounded-xl font-black text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-900 shadow-sm text-right"
                          />
                          <span className="text-xs font-black text-stone-900">TL</span>
                        </div>
                      </div>

                      {/* Hızlı Nakit Butonları */}
                      <div className="flex items-center space-x-1 overflow-x-auto pt-0.5 pb-0.5">
                        {[
                          { label: 'Tam Tutar', val: geneltoplam },
                          { label: '50 ₺', val: 50 },
                          { label: '100 ₺', val: 100 },
                          { label: '200 ₺', val: 200 },
                          { label: '500 ₺', val: 500 }
                        ].map(b => (
                          <button
                            key={b.label}
                            type="button"
                            onClick={() => setVerilenNakit(b.val)}
                            className="px-2 py-1 text-[11px] font-black bg-white hover:bg-stone-200 text-stone-900 border border-stone-300 rounded-lg transition-colors shadow-sm"
                          >
                            {b.label}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-stone-200">
                        <span className="text-xs font-black text-stone-900">Para Üstü:</span>
                        <span className="font-black text-base text-emerald-800 bg-emerald-100 px-3 py-1 rounded-xl border border-emerald-300 shadow-sm">
                          {verilenNakit && parseFloat(verilenNakit) >= geneltoplam
                            ? (parseFloat(verilenNakit) - geneltoplam).toFixed(2) + ' TL'
                            : '0.00 TL'}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center text-stone-400 py-12">
                  <Receipt className="w-12 h-12 mb-2 text-stone-300" />
                  <p className="text-xs font-semibold">Ödeme almak için sol listeden bir masa seçiniz.</p>
                </div>
              )}

              {}
              {seciliMasa && orders[seciliMasa.id] && (
                <div className="pt-4 border-t border-stone-200 space-y-3 mt-4">
                  <div className="flex items-center justify-between text-base font-black text-stone-900">
                    <span>Ödenecek Tutar:</span>
                    <span className="text-2xl text-emerald-600">{geneltoplam} TL</span>
                  </div>

                  <button
                    onClick={() => adminIstekKontrol('odeme')}
                    disabled={yukleniyor}
                    className="w-full py-3.5 bg-stone-900 hover:bg-black text-white font-black rounded-xl text-sm transition-all shadow-md flex items-center justify-center space-x-2 active:scale-95 border border-stone-800"
                  >
                    <Lock className={`w-4 h-4 ${adminOnayli ? 'text-emerald-400' : 'text-amber-400'}`} />
                    <span>{adminOnayli ? 'Hesabı Kapat & Ödemeyi Onayla' : 'Hesabı Kapat (Admin Onayı Gerekli)'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {}
        {aktifSekme === 'mutfak' && (
          <div className="space-y-4">
            <h3 className="font-black text-stone-900 text-base">Mutfak & Bar Sipariş Takip Ekranı</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.entries(orders).length === 0 ? (
                <p className="text-xs text-stone-400 col-span-full text-center py-12">Hazırlanacak aktif sipariş yok.</p>
              ) : (
                Object.entries(orders).map(([tableId, ord]) => {
                  const mutfakKalemleri = (ord.items || []).filter(i => i.status !== 'cancelled');
                  if (mutfakKalemleri.length === 0) return null;

                  return (
                    <div key={tableId} className="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm space-y-3">
                      <div className="flex items-center justify-between border-b border-stone-100 pb-2">
                        <div>
                          <h4 className="font-black text-stone-900 text-sm">
                            {masalar.find(m => m.id === tableId)?.name || tableId}
                          </h4>
                          <span className="text-[10px] text-stone-400">Garson: {ord.waiterName}</span>
                        </div>
                        <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                          {mutfakKalemleri.length} Sipariş
                        </span>
                      </div>

                      <div className="space-y-2">
                        {mutfakKalemleri.map(item => (
                          <div key={item.uniqueId} className="p-2.5 bg-stone-50 rounded-xl text-xs space-y-1 border border-stone-100">
                            <div className="flex items-center justify-between font-extrabold text-stone-900">
                              <span>{item.quantity}x {item.name}</span>
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                                item.status === 'ready'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}>
                                {item.status === 'ready' ? 'Hazır' : 'Hazırlanıyor'}
                              </span>
                            </div>

                            {item.note && (
                              <p className="text-[10px] text-rose-600 font-bold">Not: {item.note}</p>
                            )}

                            <div className="flex space-x-1 pt-1">
                              <button
                                onClick={() => mutfakDurumGuncelle(tableId, item.uniqueId, 'ready')}
                                className="flex-1 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold"
                              >
                                Hazır Yap
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {}
        {aktifSekme === 'raporlar' && (
          <div className="space-y-6">
            {}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-stone-200 shadow-sm">
              <div>
                <h3 className="font-black text-stone-900 text-lg flex items-center gap-2">
                  <Receipt className="w-5 h-5 text-cafe-600" />
                  Gün Sonu Z-Raporu & Finansal Arşiv
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  Tarih: <strong>{raporVerisi?.rapor?.tarih || 'Bugün'}</strong> | Aktif Masa: {raporVerisi?.rapor?.aktifMasaSayisi || 0}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {}
                <div className="flex items-center space-x-1.5 bg-stone-100 p-1.5 rounded-xl border border-stone-200">
                  <Calendar className="w-4 h-4 text-stone-500 ml-1" />
                  <input
                    type="date"
                    value={seciliTarihRapor}
                    onChange={(e) => {
                      setSeciliTarihRapor(e.target.value);
                      raporYukle(e.target.value);
                    }}
                    className="bg-transparent text-xs font-bold text-stone-800 focus:outline-none cursor-pointer"
                  />
                  {seciliTarihRapor && (
                    <button
                      onClick={() => {
                        setSeciliTarihRapor('');
                        raporYukle('');
                      }}
                      className="text-[10px] bg-stone-200 hover:bg-stone-300 text-stone-700 px-1.5 py-0.5 rounded"
                      title="Bugüne Dön"
                    >
                      Bugün
                    </button>
                  )}
                </div>

                {}
                <button
                  onClick={zRaporuKapat}
                  className="flex items-center space-x-1.5 bg-rose-600 hover:bg-rose-700 text-white px-4 py-2.5 rounded-xl text-xs font-black shadow-md transition-all active:scale-95"
                >
                  <ShieldAlert className="w-4 h-4" />
                  <span>Günü Kapat & Z-Raporu Al</span>
                </button>
              </div>
            </div>

            {}
            <div className="flex border-b border-stone-200 space-x-2">
              <button
                onClick={() => setRaporAltSekme('bugun')}
                className={`pb-2.5 px-4 text-xs font-black transition-colors border-b-2 ${
                  raporAltSekme === 'bugun'
                    ? 'border-cafe-600 text-cafe-700'
                    : 'border-transparent text-stone-400 hover:text-stone-700'
                }`}
              >
                📊 Günlük Finans Özet
              </button>
              <button
                onClick={() => setRaporAltSekme('urun_detay')}
                className={`pb-2.5 px-4 text-xs font-black transition-colors border-b-2 ${
                  raporAltSekme === 'urun_detay'
                    ? 'border-cafe-600 text-cafe-700'
                    : 'border-transparent text-stone-400 hover:text-stone-700'
                }`}
              >
                ☕ Satılan Ürün Detayları
              </button>
              <button
                onClick={() => setRaporAltSekme('gecmis_z')}
                className={`pb-2.5 px-4 text-xs font-black transition-colors border-b-2 ${
                  raporAltSekme === 'gecmis_z'
                    ? 'border-cafe-600 text-cafe-700'
                    : 'border-transparent text-stone-400 hover:text-stone-700'
                }`}
              >
                🗂️ Geçmiş Z-Raporları ({raporVerisi?.zReports?.length || 0})
              </button>
            </div>

            {}
            {raporAltSekme === 'bugun' && (
              <div className="space-y-6">
                {}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-sm">
                    <span className="text-xs font-black text-stone-600">Toplam Ciro</span>
                    <p className="text-2xl font-black text-emerald-600 mt-1">
                      {raporVerisi?.rapor?.toplamCiro || 0} TL
                    </p>
                  </div>
                  <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-sm">
                    <span className="text-xs font-black text-stone-600">Nakit Tahsilat</span>
                    <p className="text-2xl font-black text-stone-900 mt-1">
                      {raporVerisi?.rapor?.nakitToplam || 0} TL
                    </p>
                  </div>
                  <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-sm">
                    <span className="text-xs font-black text-stone-600">Kredi Kartı</span>
                    <p className="text-2xl font-black text-blue-600 mt-1">
                      {(raporVerisi?.rapor?.kartToplam || 0) + (raporVerisi?.rapor?.yemekKartiToplam || 0) + (raporVerisi?.rapor?.veresiyeToplam || 0)} TL
                    </p>
                  </div>
                </div>

                {}
                <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm space-y-3">
                  <h4 className="font-extrabold text-stone-900 text-sm">
                    Ödeme İşlemleri ({raporVerisi?.islemler?.length || 0})
                  </h4>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="bg-stone-50 border-b border-stone-200 text-stone-500">
                          <th className="p-2.5">Saat</th>
                          <th className="p-2.5">Masa</th>
                          <th className="p-2.5">Garson</th>
                          <th className="p-2.5">Ödeme Yöntemi</th>
                          <th className="p-2.5 text-right">Tutar</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100">
                        {(raporVerisi?.islemler || []).map(t => (
                          <tr key={t.id} className="hover:bg-stone-50">
                            <td className="p-2.5 font-semibold text-stone-600">
                              {t.timestamp ? new Date(t.timestamp).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : '-'}
                            </td>
                            <td className="p-2.5 font-bold text-stone-900">{t.tableName}</td>
                            <td className="p-2.5 text-stone-600">{t.waiterName}</td>
                            <td className="p-2.5 capitalize font-semibold text-cafe-700">{t.paymentType?.replace('_', ' ')}</td>
                            <td className="p-2.5 font-black text-right text-emerald-600">{t.totalPaid} TL</td>
                          </tr>
                        ))}
                        {(!raporVerisi?.islemler || raporVerisi.islemler.length === 0) && (
                          <tr>
                            <td colSpan={5} className="p-6 text-center text-stone-400">Bu tarihe ait henüz bir işlem kaydı yok.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {}
            {raporAltSekme === 'urun_detay' && (
              <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-sm space-y-4">
                <h4 className="font-extrabold text-stone-900 text-sm">Seçilen Tarihte Satılan Ürün Miktarları</h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-stone-50 border-b border-stone-200 text-stone-500">
                        <th className="p-2.5">Ürün Adı</th>
                        <th className="p-2.5 text-center">Satış Adedi</th>
                        <th className="p-2.5 text-right">Elde Edilen Tutar</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {(raporVerisi?.rapor?.urunDetaylari || []).map((u, i) => (
                        <tr key={i} className="hover:bg-stone-50">
                          <td className="p-2.5 font-bold text-stone-900">{u.name}</td>
                          <td className="p-2.5 text-center font-black text-stone-700">{u.count} Adet</td>
                          <td className="p-2.5 text-right font-black text-emerald-600">{u.amount} TL</td>
                        </tr>
                      ))}
                      {(!raporVerisi?.rapor?.urunDetaylari || raporVerisi.rapor.urunDetaylari.length === 0) && (
                        <tr>
                          <td colSpan={3} className="p-6 text-center text-stone-400">Ürün satış verisi bulunamadı.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {}
            {raporAltSekme === 'gecmis_z' && (
              <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-extrabold text-stone-900 text-sm">Arşivlenmiş Tüm Z-Raporları</h4>
                  <span className="text-xs text-stone-400">Toplam {raporVerisi?.zReports?.length || 0} Gün Kapanışı</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-stone-50 border-b border-stone-200 text-stone-500">
                        <th className="p-2.5">Z-No</th>
                        <th className="p-2.5">Kapanış Tarihi</th>
                        <th className="p-2.5">Toplam Ciro</th>
                        <th className="p-2.5">Nakit</th>
                        <th className="p-2.5">Kredi Kartı</th>
                        <th className="p-2.5">İşlem Adedi</th>
                        <th className="p-2.5 text-right">İşlem</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {(raporVerisi?.zReports || []).map((z) => (
                        <tr key={z.id} className="hover:bg-stone-50">
                          <td className="p-2.5 font-mono font-bold text-rose-600">{z.zNo || z.id}</td>
                          <td className="p-2.5 text-stone-700 font-semibold">
                            {z.date} ({new Date(z.closedAt || z.id).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })})
                          </td>
                          <td className="p-2.5 font-black text-emerald-600">{z.totalSales || 0} TL</td>
                          <td className="p-2.5 font-medium text-stone-700">{z.nakit || 0} TL</td>
                          <td className="p-2.5 font-medium text-blue-600">{z.kart || 0} TL</td>
                          <td className="p-2.5 font-bold text-stone-600">{z.transactionCount || 0} Fiş</td>
                          <td className="p-2.5 text-right">
                            <button
                              onClick={() => setSeciliZRaporuModal(z)}
                              className="flex items-center space-x-1 ml-auto bg-stone-900 hover:bg-black text-white px-3 py-1.5 rounded-lg font-bold text-[11px] transition-all"
                            >
                              <Printer className="w-3.5 h-3.5 text-amber-400" />
                              <span>Fiş Gör / Yazdır</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                      {(!raporVerisi?.zReports || raporVerisi.zReports.length === 0) && (
                        <tr>
                          <td colSpan={7} className="p-8 text-center text-stone-400">Henüz arşivlenmiş bir Z-Raporu yok. "Günü Kapat & Z-Raporu Al" butonuyla ilk gün sonunuzu yapabilirsiniz.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="text-center py-4 text-xs text-stone-400 no-print">
        <a
          href="https://yusufkaymaz.com.tr"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center space-x-1.5 hover:text-stone-700 transition-colors"
        >
          <span>Made By</span>
          <span className="font-extrabold text-stone-700 underline decoration-stone-400 underline-offset-4 hover:decoration-stone-700">
            Yusuf Kaymaz
          </span>
        </a>
      </footer>

      {}

      {}
      {gosterNotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl p-5 max-w-sm w-full space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-black text-stone-900 text-sm">Ürün Notu Ekle</h4>
              <button onClick={() => setGosterNotModal(null)} className="text-stone-400 hover:text-stone-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {HAZIR_NOTLAR.map((n, i) => (
                <button
                  key={i}
                  onClick={() => sepetKalemNotEkle(gosterNotModal, n)}
                  className="p-2 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl text-[11px] font-bold transition-colors"
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {}
      {/* Masa Taşı / Birleştir Modalı */}
      {tasimaModal && (
        <div
          onClick={() => setTasimaModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/70 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl border border-stone-200"
          >
            {/* Üst Başlık ve Çarpı (Kapat) Butonu */}
            <div className="flex items-center justify-between pb-2 border-b border-stone-100">
              <h4 className="font-black text-stone-950 text-base flex items-center space-x-2">
                <ArrowLeftRight className="w-4 h-4 text-cafe-600" />
                <span>Masa Taşı veya Birleştir</span>
              </h4>
              <button
                onClick={() => setTasimaModal(false)}
                className="p-1.5 text-stone-500 hover:text-stone-950 hover:bg-stone-100 rounded-xl transition-colors"
                title="Kapat"
              >
                <X className="w-5 h-5 font-bold" />
              </button>
            </div>

            <p className="text-xs text-stone-800 font-semibold leading-relaxed">
              <span className="font-black text-stone-950 underline">{seciliMasa?.name}</span> adisyonu aktarılacak hedef masayı seçin:
            </p>

            <select
              value={hedefMasaId}
              onChange={(e) => setHedefMasaId(e.target.value)}
              className="w-full p-3 bg-stone-100 border-2 border-stone-300 rounded-xl text-xs font-black text-stone-950 focus:outline-none focus:ring-2 focus:ring-stone-900 focus:border-stone-900 shadow-sm"
            >
              <option value="" className="text-stone-500 font-normal">-- Hedef Masa Seçin --</option>
              {masalar.filter(m => m.id !== seciliMasa?.id).map(m => (
                <option key={m.id} value={m.id} className="text-stone-950 font-bold">
                  {m.name} ({m.status === 'empty' ? 'Boş' : 'Dolu - Birleşir'})
                </option>
              ))}
            </select>

            <div className="flex space-x-2 pt-2">
              <button
                onClick={() => setTasimaModal(false)}
                className="flex-1 py-3 bg-stone-200 hover:bg-stone-300 text-stone-950 font-black rounded-xl text-xs transition-all active:scale-95"
              >
                İptal
              </button>
              <button
                onClick={masaTasiBirles}
                disabled={!hedefMasaId}
                className="flex-1 py-3 bg-stone-900 hover:bg-black disabled:opacity-40 text-white font-black rounded-xl text-xs transition-all shadow-md active:scale-95 border border-stone-800"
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
          onCancelSuccess={(veri) => {
            setOrders(veri.orders);
            setMasalar(veri.tables);
            bildirimGoster('İşlem kaydedildi');
          }}
          onIkramSuccess={(veri) => {
            setOrders(veri.orders);
            setMasalar(veri.tables);
            bildirimGoster('İkram durumu güncellendi');
          }}
          onNoteUpdateSuccess={(veri) => {
            setOrders(veri.orders);
            bildirimGoster('Sipariş notu güncellendi');
          }}
        />
      )}

      {}
      {seciliZRaporuModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full text-stone-900 font-mono text-xs shadow-2xl space-y-3">
            <div className="text-center pb-2 border-b border-dashed border-stone-400 space-y-1">
              <h3 className="font-black text-base tracking-widest uppercase">CAFE SIR</h3>
              <p className="text-[11px] font-bold text-rose-600 uppercase tracking-wide">GÜN SONU Z-RAPORU</p>
              <p className="text-[10px] text-stone-500 font-bold">{seciliZRaporuModal.zNo || seciliZRaporuModal.id}</p>
              <p className="text-[9px] text-stone-400">Tarih: {seciliZRaporuModal.date} | {new Date(seciliZRaporuModal.closedAt || Date.now()).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</p>
            </div>

            <div className="space-y-1.5 py-2 border-b border-dashed border-stone-300">
              <div className="flex justify-between font-black text-sm">
                <span>TOPLAM CİRO:</span>
                <span className="text-emerald-600">{seciliZRaporuModal.totalSales || 0} TL</span>
              </div>
              <div className="flex justify-between pt-1">
                <span>Nakit Tahsilat:</span>
                <span className="font-bold">{seciliZRaporuModal.nakit || 0} TL</span>
              </div>
              <div className="flex justify-between">
                <span>Kredi Kartı:</span>
                <span className="font-bold text-blue-600">{(seciliZRaporuModal.kart || 0) + (seciliZRaporuModal.yemek || 0) + (seciliZRaporuModal.veresiye || 0)} TL</span>
              </div>
              {seciliZRaporuModal.indirim > 0 && (
                <div className="flex justify-between text-rose-600 font-bold">
                  <span>Toplam İndirim:</span>
                  <span>-{seciliZRaporuModal.indirim} TL</span>
                </div>
              )}
              <div className="flex justify-between text-stone-500 pt-1">
                <span>Toplam Fiş Sayısı:</span>
                <span className="font-bold">{seciliZRaporuModal.transactionCount || 0} İşlem</span>
              </div>
            </div>

            {}
            {seciliZRaporuModal.itemsBreakdown && seciliZRaporuModal.itemsBreakdown.length > 0 && (
              <div className="py-2 border-b border-dashed border-stone-300 space-y-1">
                <p className="font-bold text-[10px] text-stone-700 uppercase">SATILAN ÜRÜNLER:</p>
                {seciliZRaporuModal.itemsBreakdown.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-[11px]">
                    <span>{item.count}x {item.name}</span>
                    <span>{item.amount || 0} TL</span>
                  </div>
                ))}
              </div>
            )}

            {seciliZRaporuModal.note && (
              <p className="text-[10px] text-stone-500 italic text-center pt-1">{seciliZRaporuModal.note}</p>
            )}

            <div className="pt-2 flex space-x-2 no-print">
              <button
                onClick={() => setSeciliZRaporuModal(null)}
                className="flex-1 py-2.5 bg-stone-200 hover:bg-stone-300 font-bold rounded-xl text-stone-800 text-xs"
              >
                Kapat
              </button>
              <button
                onClick={() => window.print()}
                className="flex-1 py-2.5 bg-cafe-600 hover:bg-cafe-700 text-white font-black rounded-xl text-xs flex items-center justify-center space-x-1"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Yazdır</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {adminModalAcik && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/80 backdrop-blur-md p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full text-stone-900 space-y-4 shadow-2xl border border-stone-200">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center space-x-2 text-stone-900">
                <div className="p-2 rounded-xl bg-amber-100 text-amber-900 border border-amber-300">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-sm">Admin Onayı Gerekli</h3>
                  <p className="text-[11px] text-stone-500">Kasa kapatma ve Z-Raporu için admin şifresini girin</p>
                </div>
              </div>
              <button
                onClick={() => setAdminModalAcik(false)}
                className="text-stone-400 hover:text-stone-700 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={adminGirisDogrula} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Yönetici Şifresi:</label>
                <input
                  type="password"
                  value={adminSifre}
                  onChange={(e) => setAdminSifre(e.target.value)}
                  placeholder="Admin şifrenizi girin..."
                  autoFocus
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                />
              </div>

              {adminHata && (
                <p className="text-xs text-rose-600 font-bold bg-rose-50 p-2 rounded-lg border border-rose-200">
                  {adminHata}
                </p>
              )}

              <div className="flex space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAdminModalAcik(false)}
                  className="flex-1 py-2.5 bg-stone-100 hover:bg-stone-200 font-bold rounded-xl text-xs text-stone-700"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-stone-900 hover:bg-black text-white font-black rounded-xl text-xs shadow-md"
                >
                  Onayla ve Aç
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PWA Kurulum Çubuğu */}
      {pwaPrompt && (
        <div className="fixed bottom-4 left-4 right-4 z-40 max-w-md mx-auto bg-stone-900 border border-amber-500/50 rounded-2xl p-3.5 shadow-2xl flex items-center justify-between space-x-3 no-print">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-black">
              💼
            </div>
            <div>
              <p className="text-xs font-black text-white">POS Terminalini Yükle</p>
              <p className="text-[10px] text-stone-400">Ana ekrandan tam ekran POS terminali olarak kullanın</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                pwaPrompt.prompt();
                setPwaPrompt(null);
              }}
              className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-stone-950 font-black rounded-xl text-xs transition-colors"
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
