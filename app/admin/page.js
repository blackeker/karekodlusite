'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Coffee, Plus, Trash2, Edit3, ArrowLeft, Key, Save, FolderPlus, CheckCircle2, Upload, Image as ImageIcon, X, Copy, Check, Receipt, Users, Utensils, BookOpen, QrCode, Smartphone, Radio, Send, RefreshCw, MessageSquare, Menu, Filter, Search, ChevronDown, LogOut, Layers, ArrowUp, ArrowDown, Sparkles } from 'lucide-react';
import { zRaporuWhatsappMetni, whatsappMesajGonder, VARSAYILAN_WHATSAPP_NUMARA } from '../../lib/whatsapp';
import { cerezAyarla, cerezOku, cerezSil } from '../../lib/cookies';

export default function YonetimSayfasi() {
  const yonlendir = useRouter();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedPass = cerezOku('cafesir_admin_pass') || sessionStorage.getItem('cafesir_admin_pass');
      if (storedPass) {
        setSifre(storedPass);
        setGirisYapildi(true);
        cerezAyarla('cafesir_admin_pass', storedPass, 30);
        cerezAyarla('cafesir_pos_oturum', '1', 30);
        menuYukle();
        gorselYukle();
        garsonYukle();
        masaYukle();
      }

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
  const [sifre, setSifre] = useState('');
  const [girisYapildi, setGirisYapildi] = useState(false);
  const [girisHatasi, setGirisHatasi] = useState('');

  const [menuVerisi, setMenuVerisi] = useState(null);
  const [bildirim, setBildirim] = useState('');

  const [kafeAd, setKafeAd] = useState('');
  const [kafeSlogan, setKafeSlogan] = useState('');
  const [kafeTel, setKafeTel] = useState('');
  const [kafeAdres, setKafeAdres] = useState('');
  const [gmailAdresi, setGmailAdresi] = useState('');
  const [gmailSifre, setGmailSifre] = useState('');
  const [aliciEmail, setAliciEmail] = useState('');

  const [duzenlenenKatId, setDuzenlenenKatId] = useState(null);
  const [yeniKatId, setYeniKatId] = useState('');
  const [yeniKatAd, setYeniKatAd] = useState('');
  const [yeniKatIkon, setYeniKatIkon] = useState('☕');

  const [duzenlenenUrunId, setDuzenlenenUrunId] = useState(null);
  const [urunAd, setUrunAd] = useState('');
  const [urunKat, setUrunKat] = useState('');
  const [urunFiyat, setUrunFiyat] = useState('');
  const [urunGorsel, setUrunGorsel] = useState('');
  const [urunEtiketler, setUrunEtiketler] = useState('');
  const [urunAltKat, setUrunAltKat] = useState('');

  const [yukleniyor, setYukleniyor] = useState(false);
  const [islemDurumu, setIslemDurumu] = useState('');
  const [galeriAcik, setGaleriAcik] = useState(false);
  const [gorseller, setGorseller] = useState([]);
  const [galeriHedefi, setGaleriHedefi] = useState('urun');
  const [kopyalandiUrl, setKopyalandiUrl] = useState('');

  const [yeniSifre, setYeniSifre] = useState('');
  const [sifreModalAcik, setSifreModalAcik] = useState(false);
  const [sifreGosterAcik, setSifreGosterAcik] = useState(false);

  
  const [garsonlar, setGarsonlar] = useState([]);
  const [garsonAd, setGarsonAd] = useState('');
  const [garsonPin, setGarsonPin] = useState('');
  const [garsonEmail, setGarsonEmail] = useState('');
  const [garsonTel, setGarsonTel] = useState('');
  const [duzenlenenGarsonId, setDuzenlenenGarsonId] = useState(null);

  
  const [masalar, setMasalar] = useState([]);
  const [yeniMasaAd, setYeniMasaAd] = useState('');
  const [yeniMasaBolum, setYeniMasaBolum] = useState('salon');

  const [mobilMenuAcik, setMobilMenuAcik] = useState(false);
  const [aktifAdminBolum, setAktifAdminBolum] = useState('tumu');
  const [adminUrunArama, setAdminUrunArama] = useState('');
  const [adminUrunKategoriFiltre, setAdminUrunKategoriFiltre] = useState('all');

  const bildirimGoster = (mesaj) => {
    setBildirim(mesaj);
    setTimeout(() => setBildirim(''), 3000);
  };

  const garsonFormSifirla = () => {
    setGarsonAd('');
    setGarsonPin('');
    setGarsonEmail('');
    setGarsonTel('');
    setDuzenlenenGarsonId(null);
  };

  const garsonYukle = async () => {
    try {
      const cev = await fetch('/api/pos/waiters');
      const veri = await cev.json();
      if (veri.basarili) setGarsonlar(veri.waiters || []);
    } catch (hata) {}
  };

  const garsonKaydet = async (e) => {
    e.preventDefault();
    if (!garsonAd) return;
    try {
      const islem = duzenlenenGarsonId ? 'garson_duzenle' : 'garson_ekle';
      const waiterData = {
        id: duzenlenenGarsonId,
        name: garsonAd,
        pin: garsonPin || '0000',
        email: garsonEmail,
        phone: garsonTel
      };

      const cev = await fetch('/api/pos/waiters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          islem,
          waiter: waiterData
        })
      });
      const veri = await cev.json();
      if (veri.basarili) {
        setGarsonlar(veri.waiters);
        garsonFormSifirla();
        bildirimGoster(duzenlenenGarsonId ? 'Garson güncellendi' : 'Garson eklendi');
      } else {
        alert(veri.mesaj);
      }
    } catch (hata) {}
  };

  const garsonDuzenle = (g) => {
    setDuzenlenenGarsonId(g.id);
    setGarsonAd(g.name || '');
    setGarsonPin(g.pin || '');
    setGarsonEmail(g.email || '');
    setGarsonTel(g.phone || '');
    const formEl = document.getElementById('garson-form-section');
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const garsonSil = async (id) => {
    if (!confirm('Garson silinsin mi?')) return;
    try {
      const cev = await fetch('/api/pos/waiters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          islem: 'garson_sil',
          waiter: { id }
        })
      });
      const veri = await cev.json();
      if (veri.basarili) {
        setGarsonlar(veri.waiters);
        bildirimGoster('Garson silindi');
      }
    } catch (hata) {}
  };

  const masaYukle = async () => {
    try {
      const cev = await fetch('/api/pos/tables');
      const veri = await cev.json();
      if (veri.basarili) setMasalar(veri.tables || []);
    } catch (hata) {}
  };

  const masaEkle = async (e) => {
    e.preventDefault();
    if (!yeniMasaAd) return;
    try {
      const cev = await fetch('/api/pos/tables', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          islem: 'yeni_masa',
          yeniMasa: { name: yeniMasaAd, section: yeniMasaBolum }
        })
      });
      const veri = await cev.json();
      if (veri.basarili) {
        setMasalar(veri.tables);
        setYeniMasaAd('');
        bildirimGoster('Masa eklendi');
      } else {
        alert(veri.mesaj);
      }
    } catch (hata) {}
  };

  const masaSil = async (masaId) => {
    if (!confirm('Masa silinsin mi?')) return;
    try {
      const cev = await fetch('/api/pos/tables', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          islem: 'masa_sil',
          masaId
        })
      });
      const veri = await cev.json();
      if (veri.basarili) {
        setMasalar(veri.tables);
        bildirimGoster('Masa silindi');
      } else {
        alert(veri.mesaj);
      }
    } catch (hata) {}
  };

  const girisYap = async (e) => {
    e.preventDefault();
    setGirisHatasi('');
    const temiz = String(sifre || '').trim();
    if (!temiz) {
      setGirisHatasi('Lütfen şifre giriniz');
      return;
    }
    try {
      const cev = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sifre: temiz }),
      });
      const veri = await cev.json();
      if (veri.basarili) {
        setSifre(temiz);
        setGirisYapildi(true);
        try {
          cerezAyarla('cafesir_pos_oturum', '1', 30);
          cerezAyarla('cafesir_admin_pass', temiz, 30);
          sessionStorage.setItem('cafesir_pos_oturum', '1');
          sessionStorage.setItem('cafesir_admin_pass', temiz);
        } catch (e) {}
        menuYukle();
        gorselYukle();
        garsonYukle();
        masaYukle();
        bildirimGoster('Hoş geldiniz!');
      } else {
        setGirisHatasi(veri.mesaj || 'Hatalı şifre');
      }
    } catch (hata) {
      setGirisHatasi('Sunucu hatası');
    }
  };

  const menuYukle = async () => {
    try {
      const cev = await fetch('/api/menu');
      const veri = await cev.json();
      setMenuVerisi(veri);
      if (veri.restaurant) {
        setKafeAd(veri.restaurant.name || '');
        setKafeSlogan(veri.restaurant.slogan || '');
        setKafeTel(veri.restaurant.phone || '');
        setKafeAdres(veri.restaurant.address || '');
        setGmailAdresi(veri.restaurant.gmailAdresi || '');
        setGmailSifre(veri.restaurant.gmailSifre || '');
        setAliciEmail(veri.restaurant.aliciEmail || '');
      }
      if (veri.categories?.length > 0) {
        setUrunKat(veri.categories[0].id);
      }
    } catch (hata) {}
  };

  const gorselYukle = async () => {
    try {
      const cev = await fetch('/api/images');
      const veri = await cev.json();
      if (veri.basarili) setGorseller(veri.gorseller || []);
    } catch (hata) {}
  };

  const sunucuyaKaydet = async (guncelVeri, mesaj = 'Kaydedildi') => {
    setIslemDurumu('Değişiklikler kaydediliyor...');
    try {
      const cev = await fetch('/api/menu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sifre, yeniVeri: guncelVeri }),
      });
      const veri = await cev.json();
      if (veri.basarili) {
        setMenuVerisi(guncelVeri);
        bildirimGoster(mesaj);
      } else {
        alert(veri.mesaj || 'Hata');
      }
    } catch (hata) {
      alert('Sunucu hatasi');
    } finally {
      setIslemDurumu('');
    }
  };

  const dosyaYukle = async (e, hedef = 'urun') => {
    const dosya = e.target.files?.[0];
    if (!dosya) return;

    setYukleniyor(true);
    setIslemDurumu('Görsel Yükleniyor...');
    const form = new FormData();
    form.append('file', dosya);

    try {
      const cev = await fetch('/api/upload', { method: 'POST', body: form });
      const veri = await cev.json();
      if (veri.basarili) {
        if (hedef === 'urun') {
          setUrunGorsel(veri.url);
        } else if (hedef === 'kategori') {
          setYeniKatIkon(veri.url);
        }
        setGorseller((onceki) => Array.from(new Set([veri.url, ...onceki])));
        bildirimGoster('Gorsel yuklendi');
      } else {
        alert(veri.mesaj || 'Hata');
      }
    } catch (hata) {
      alert('Hata olustu');
    } finally {
      setYukleniyor(false);
      setIslemDurumu('');
    }
  };

  const gorselSil = async (url) => {
    if (!confirm('Gorsel silinsin mi?')) return;
    try {
      const cev = await fetch('/api/images', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      const veri = await cev.json();
      if (veri.basarili) {
        bildirimGoster('Silindi');
        gorselYukle();
      }
    } catch (hata) {}
  };

  const urlKopyala = (url) => {
    navigator.clipboard.writeText(url);
    setKopyalandiUrl(url);
    bildirimGoster('Kopyalandi');
    setTimeout(() => setKopyalandiUrl(''), 2000);
  };

  const galeridenSec = (url) => {
    if (galeriHedefi === 'urun') setUrunGorsel(url);
    else setYeniKatIkon(url);
    setGaleriAcik(false);
    bildirimGoster('Secildi');
  };

  const kafeKaydet = (e) => {
    e.preventDefault();
    const guncel = {
      ...menuVerisi,
      restaurant: {
        name: kafeAd,
        slogan: kafeSlogan,
        phone: kafeTel,
        address: kafeAdres,
        gmailAdresi,
        gmailSifre,
        aliciEmail
      },
    };
    sunucuyaKaydet(guncel, 'Kafe ve Gmail bilgileri güncellendi');
  };

  const turkceSlugify = (metin) => {
    const trMap = { 'ç': 'c', 'Ç': 'c', 'ğ': 'g', 'Ğ': 'g', 'ş': 's', 'Ş': 's', 'ü': 'u', 'Ü': 'u', 'ı': 'i', 'İ': 'i', 'ö': 'o', 'Ö': 'o' };
    return String(metin || '')
      .split('')
      .map(char => trMap[char] || char)
      .join('')
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-');
  };

  const katKaydet = (e) => {
    e.preventDefault();
    if (!yeniKatAd) return;
    const katId = (yeniKatId || turkceSlugify(yeniKatAd)).trim().toLowerCase().replace(/\s+/g, '-');
    if (!katId) return alert('Lütfen geçerli bir Kategori ID veya adı giriniz');

    let liste = [...(menuVerisi?.categories || [])];

    if (duzenlenenKatId) {
      liste = liste.map((c) => (c.id === duzenlenenKatId ? { id: katId, name: yeniKatAd, icon: yeniKatIkon } : c));
    } else {
      if (liste.some((c) => c.id === katId)) return alert('Bu ID zaten mevcut, lütfen farklı bir ad veya ID belirleyin');
      liste.push({ id: katId, name: yeniKatAd, icon: yeniKatIkon || '☕' });
    }

    const guncel = { ...menuVerisi, categories: liste };
    katFormSifirla();
    sunucuyaKaydet(guncel, duzenlenenKatId ? 'Kategori güncellendi' : 'Kategori eklendi');
  };

  const katDuzenle = (kat) => {
    setDuzenlenenKatId(kat.id);
    setYeniKatId(kat.id);
    setYeniKatAd(kat.name);
    setYeniKatIkon(kat.icon);
    const formEl = document.getElementById('kat-form-section');
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const katFormSifirla = () => {
    setDuzenlenenKatId(null);
    setYeniKatId('');
    setYeniKatAd('');
    setYeniKatIkon('☕');
  };

  const katSirala = (index, yon) => {
    const categories = [...(menuVerisi?.categories || [])];
    const hedefIndex = index + yon;
    if (hedefIndex < 0 || hedefIndex >= categories.length) return;
    const temp = categories[index];
    categories[index] = categories[hedefIndex];
    categories[hedefIndex] = temp;
    const guncel = { ...menuVerisi, categories };
    sunucuyaKaydet(guncel, 'Kategori sıralaması güncellendi');
  };

  const katSil = (id) => {
    const urunSayisi = (menuVerisi?.items || []).filter((u) => u.category === id).length;
    let uyari = 'Kategori silinsin mi?';
    if (urunSayisi > 0) {
      uyari = `DİKKAT: Bu kategoride ${urunSayisi} adet ürün bulunmaktadır!\n\nKategoriyi silmek istediğinizden emin misiniz?`;
    }
    if (!confirm(uyari)) return;
    const guncel = { ...menuVerisi, categories: menuVerisi.categories.filter((c) => c.id !== id) };
    sunucuyaKaydet(guncel, 'Kategori silindi');
  };

  const urunKaydet = (e) => {
    e.preventDefault();
    const etiketler = urunEtiketler ? urunEtiketler.split(',').map((t) => t.trim()).filter(Boolean) : [];
    const fiyat = parseFloat(urunFiyat);

    let liste = [...(menuVerisi?.items || [])];

    if (duzenlenenUrunId) {
      liste = liste.map((u) =>
        u.id === duzenlenenUrunId ? { ...u, name: urunAd, category: urunKat, subcategory: urunAltKat, price: fiyat, image: urunGorsel, tags: etiketler } : u
      );
    } else {
      const yeniId = liste.length ? Math.max(...liste.map((i) => i.id)) + 1 : 1;
      liste.push({ id: yeniId, name: urunAd, category: urunKat, subcategory: urunAltKat, price: fiyat, image: urunGorsel, tags: etiketler });
    }

    const guncel = { ...menuVerisi, items: liste };
    urunFormSifirla();
    sunucuyaKaydet(guncel, duzenlenenUrunId ? 'Urun guncellendi' : 'Urun eklendi');
  };

  const urunDuzenle = (u) => {
    setDuzenlenenUrunId(u.id);
    setUrunAd(u.name);
    setUrunKat(u.category);
    setUrunAltKat(u.subcategory || '');
    setUrunFiyat(u.price);
    setUrunGorsel(u.image);
    setUrunEtiketler((u.tags || []).join(', '));
    const formEl = document.getElementById('urun-form-section');
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const urunSil = (id) => {
    if (!confirm('Urun silinsin mi?')) return;
    const guncel = { ...menuVerisi, items: menuVerisi.items.filter((i) => i.id !== id) };
    sunucuyaKaydet(guncel, 'Urun silindi');
  };

  const urunKategoriTasima = (id, yeniKat) => {
    const liste = menuVerisi.items.map((i) => (i.id === id ? { ...i, category: yeniKat } : i));
    sunucuyaKaydet({ ...menuVerisi, items: liste }, 'Urun tasindi');
  };

  const urunFormSifirla = () => {
    setDuzenlenenUrunId(null);
    setUrunAd('');
    setUrunFiyat('');
    setUrunGorsel('');
    setUrunAltKat('');
    setUrunEtiketler('');
  };

  const sifreDegistir = async (e) => {
    e.preventDefault();
    const temizYeniSifre = String(yeniSifre || '').trim();
    if (!temizYeniSifre || temizYeniSifre.length < 4) {
      alert('Yeni şifre en az 4 karakter olmalıdır.');
      return;
    }

    try {
      setIslemDurumu('Şifre güncelleniyor...');
      const cev = await fetch('/api/admin/sifre-degistir', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ yeniSifre: temizYeniSifre }),
      });
      const veri = await cev.json();
      if (veri.basarili) {
        setSifre(temizYeniSifre);
        try {
          cerezAyarla('cafesir_admin_pass', temizYeniSifre, 30);
          sessionStorage.setItem('cafesir_admin_pass', temizYeniSifre);
        } catch (e) {}
        setYeniSifre('');
        setSifreModalAcik(false);
        bildirimGoster('Şifre başarıyla değiştirildi: ' + temizYeniSifre);
        alert('✅ Yönetici şifreniz başarıyla değiştirildi!\nYeni Şifreniz: ' + temizYeniSifre);
        menuYukle();
      } else {
        alert('❌ Hata: ' + (veri.mesaj || 'Şifre değiştirilemedi'));
      }
    } catch (hata) {
      alert('Sunucu hatası: Şifre güncellenemedi');
    } finally {
      setIslemDurumu('');
    }
  };

  if (!girisYapildi) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cafe-50 p-4">
        <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-xl border border-stone-200/80 text-center">
          <div className="w-16 h-16 bg-stone-900 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-stone-800 p-1.5 overflow-hidden">
            <img src="/logo.png" alt="CAFE SIR Logo" className="w-full h-full object-contain rounded-xl" />
          </div>
          <h2 className="text-xl font-bold text-stone-900 mb-1">CAFE SIR Yonetici Girisi</h2>
          <p className="text-xs text-stone-500 mb-6">Menuyu duzenlemek icin sifrenizi girin.</p>

          <form onSubmit={girisYap} className="space-y-4">
            <div>
              <input
                type="password"
                value={sifre}
                onChange={(e) => setSifre(e.target.value)}
                placeholder="Yonetici Sifresi"
                required
                autoFocus
                className="w-full px-4 py-3 bg-stone-50 border border-stone-200 text-stone-900 placeholder:text-stone-400 placeholder:font-normal rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-cafe-500/30 text-center text-stone-800"
              />
            </div>

            {girisHatasi && <p className="text-xs font-semibold text-rose-600">{girisHatasi}</p>}

            <button
              type="submit"
              className="w-full bg-cafe-500 hover:bg-cafe-600 text-white font-bold py-3 rounded-xl text-sm transition-all shadow-md active:scale-95"
            >
              Giris Yap
            </button>
          </form>
          <div className="mt-4 pt-4 border-t border-stone-100">
            <button
              onClick={() => yonlendir.push('/')}
              className="inline-flex items-center text-xs font-semibold text-stone-500 hover:text-stone-800 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 mr-1" />
              Menuye Geri Don
            </button>
          </div>

          {/* Şifre Değiştirme Modalı (Giriş Ekranı İçin) */}
          {sifreModalAcik && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-sm p-4 text-left">
              <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-stone-200 animate-in fade-in zoom-in duration-200">
                <div className="flex items-center justify-between border-b border-stone-100 pb-3 mb-4">
                  <div className="flex items-center space-x-2">
                    <div className="p-2 bg-amber-100 text-amber-700 rounded-xl">
                      <Key className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-base text-stone-900">Yönetici Şifresini Değiştir</h3>
                  </div>
                  <button
                    onClick={() => setSifreModalAcik(false)}
                    className="p-1 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-xl transition-all"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <p className="text-xs text-stone-500 mb-4">
                  Yeni yönetici şifrenizi girip kaydedin. Şifreniz anında değiştirilip VDS veritabanınıza işlenecektir.
                </p>

                <form onSubmit={sifreDegistir} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">Yeni Şifreniz (En Az 4 Karakter)</label>
                    <div className="relative">
                      <input
                        type={sifreGosterAcik ? "text" : "password"}
                        value={yeniSifre}
                        onChange={(e) => setYeniSifre(e.target.value)}
                        placeholder="Örn: cafesir2026"
                        minLength={4}
                        required
                        autoFocus
                        className="w-full px-4 py-3 bg-stone-50 border border-stone-200 text-stone-900 placeholder:text-stone-400 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500/30 pr-14"
                      />
                      <button
                        type="button"
                        onClick={() => setSifreGosterAcik(!sifreGosterAcik)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-800 text-xs font-bold px-1 py-1"
                      >
                        {sifreGosterAcik ? 'Gizle' : 'Göster'}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setSifreModalAcik(false)}
                      className="w-1/2 px-4 py-3 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-xl text-xs transition-all"
                    >
                      Vazgeç
                    </button>
                    <button
                      type="submit"
                      className="w-1/2 px-4 py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-xs transition-all shadow-md active:scale-95"
                    >
                      💾 Şifreyi Kaydet
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  const mevcutAltKategoriler = Array.from(new Set((menuVerisi?.items || []).map(u => u.subcategory).filter(Boolean)));
  const mevcutEtiketler = Array.from(new Set((menuVerisi?.items || []).flatMap(u => u.tags || []).filter(Boolean)));

  const filtrelenmisAdminUrunler = (menuVerisi?.items || []).filter((u) => {
    if (adminUrunKategoriFiltre !== 'all' && u.category !== adminUrunKategoriFiltre) return false;
    if (adminUrunArama) {
      const q = adminUrunArama.toLocaleLowerCase('tr-TR').trim();
      const isimMatch = (u.name || '').toLocaleLowerCase('tr-TR').includes(q);
      const tagMatch = (u.tags || []).some(t => t.toLocaleLowerCase('tr-TR').includes(q));
      const subMatch = (u.subcategory || '').toLocaleLowerCase('tr-TR').includes(q);
      return isimMatch || tagMatch || subMatch;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-stone-100 pb-16">
      {islemDurumu && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 backdrop-blur-sm transition-all duration-300">
          <div className="bg-white px-6 py-4 rounded-2xl shadow-2xl flex items-center space-x-3 transform scale-100 animate-in fade-in zoom-in duration-200">
            <div className="w-6 h-6 border-2 border-stone-200 border-t-cafe-600 rounded-full animate-spin"></div>
            <span className="text-sm font-bold text-stone-800 tracking-tight">{islemDurumu}</span>
          </div>
        </div>
      )}
      
      {bildirim && (
        <div className="fixed bottom-6 right-6 z-50 bg-stone-900 text-white px-5 py-3 rounded-2xl text-xs font-bold shadow-2xl flex items-center space-x-2 border border-stone-800">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{bildirim}</span>
        </div>
      )}

      <header className="bg-stone-900 text-white py-3 sm:py-4 px-4 shadow-lg border-b border-stone-800 sticky top-0 z-40 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-1 bg-stone-950 rounded-xl border border-gold-500/80 overflow-hidden shadow-sm flex items-center justify-center w-8 h-8 flex-shrink-0">
              <img src="/logo.png" alt="CAFE SIR Logo" className="w-full h-full object-contain" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-black tracking-wide">CAFE SIR</h1>
              <p className="text-[10px] text-stone-400 font-bold hidden xs:block">Yönetim Paneli</p>
            </div>
          </div>

          {/* Mobil Butonlar (sm:hidden) */}
          <div className="flex items-center space-x-1.5 sm:hidden">
            <button
              onClick={() => yonlendir.push('/pos')}
              className="flex items-center space-x-1 bg-cafe-600 hover:bg-cafe-700 text-white px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all shadow-sm active:scale-95"
              title="Adisyon & Kasa"
            >
              <Receipt className="w-3.5 h-3.5" />
              <span>Kasa</span>
            </button>

            <button
              onClick={() => setMobilMenuAcik(!mobilMenuAcik)}
              className="p-2 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded-xl transition-all border border-stone-700 active:scale-95"
              title="Menü"
            >
              {mobilMenuAcik ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>

          {/* Masaüstü Butonlar (hidden sm:flex) */}
          <div className="hidden sm:flex items-center space-x-2">
            <button
              onClick={() => yonlendir.push('/rehber')}
              className="flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-md active:scale-95"
            >
              <BookOpen className="w-4 h-4" />
              <span className="hidden sm:inline">Kılavuz</span>
            </button>
            <button
              onClick={() => yonlendir.push('/pos')}
              className="flex items-center space-x-1.5 bg-cafe-600 hover:bg-cafe-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-md active:scale-95"
            >
              <Receipt className="w-4 h-4" />
              <span>Adisyon & Kasa</span>
            </button>
            <button
              onClick={() => yonlendir.push('/')}
              className="flex items-center space-x-1.5 bg-stone-800 hover:bg-stone-700 text-stone-200 px-3.5 py-2 rounded-xl text-xs font-semibold border border-stone-700 transition-all"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Menüye Dön</span>
            </button>
            <button
              onClick={() => {
                setGirisYapildi(false);
                setSifre('');
                try {
                  cerezSil('cafesir_pos_oturum');
                  cerezSil('cafesir_admin_pass');
                  sessionStorage.removeItem('cafesir_pos_oturum');
                  sessionStorage.removeItem('cafesir_admin_pass');
                  fetch('/api/logout', { method: 'POST' }).catch(() => {});
                } catch (e) {}
                bildirimGoster('Çıkış yapıldı');
              }}
              className="bg-rose-900/40 hover:bg-rose-900/70 text-rose-300 px-3.5 py-2 rounded-xl text-xs font-semibold border border-rose-800/50 transition-all"
            >
              Çıkış Yap
            </button>
          </div>
        </div>

        {/* Mobil Açılır Menü */}
        {mobilMenuAcik && (
          <div className="sm:hidden mt-3 pt-3 border-t border-stone-800 space-y-2 animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  setMobilMenuAcik(false);
                  yonlendir.push('/');
                }}
                className="flex items-center justify-center space-x-2 bg-stone-800 hover:bg-stone-700 text-stone-200 py-2.5 px-3 rounded-xl text-xs font-bold border border-stone-700"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Menüye Dön</span>
              </button>

              <button
                onClick={() => {
                  setMobilMenuAcik(false);
                  yonlendir.push('/rehber');
                }}
                className="flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white py-2.5 px-3 rounded-xl text-xs font-bold"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Kılavuz</span>
              </button>
            </div>

            <button
              onClick={() => {
                setMobilMenuAcik(false);
                setGirisYapildi(false);
                setSifre('');
                try {
                  cerezSil('cafesir_pos_oturum');
                  cerezSil('cafesir_admin_pass');
                  sessionStorage.removeItem('cafesir_pos_oturum');
                  sessionStorage.removeItem('cafesir_admin_pass');
                  fetch('/api/logout', { method: 'POST' }).catch(() => {});
                } catch (e) {}
                bildirimGoster('Çıkış yapıldı');
              }}
              className="w-full flex items-center justify-center space-x-1.5 bg-rose-950/60 hover:bg-rose-900 text-rose-300 py-2.5 px-3 rounded-xl text-xs font-bold border border-rose-800/80"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Yönetimden Çıkış Yap</span>
            </button>
          </div>
        )}
      </header>

      {/* Mobil ve Masaüstü Bölüm Seçim Sekmeleri */}
      <div className="bg-white border-b border-stone-200 sticky top-14 sm:top-16 z-30 shadow-xs backdrop-blur-md bg-white/95">
        <div className="max-w-4xl mx-auto px-3 py-2 flex items-center space-x-1.5 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setAktifAdminBolum('tumu')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              aktifAdminBolum === 'tumu'
                ? 'bg-stone-900 text-white shadow-sm font-black'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            Tüm Paneller
          </button>
          <button
            onClick={() => setAktifAdminBolum('urunler')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center space-x-1.5 ${
              aktifAdminBolum === 'urunler'
                ? 'bg-cafe-600 text-white font-black shadow-sm'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            <Utensils className="w-3.5 h-3.5" />
            <span>Ürünler ({menuVerisi?.items?.length || 0})</span>
          </button>
          <button
            onClick={() => setAktifAdminBolum('kategoriler')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center space-x-1.5 ${
              aktifAdminBolum === 'kategoriler'
                ? 'bg-cafe-600 text-white font-black shadow-sm'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            <FolderPlus className="w-3.5 h-3.5" />
            <span>Kategoriler ({menuVerisi?.categories?.length || 0})</span>
          </button>
          <button
            onClick={() => setAktifAdminBolum('personel_masa')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center space-x-1.5 ${
              aktifAdminBolum === 'personel_masa'
                ? 'bg-cafe-600 text-white font-black shadow-sm'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Garson & Masa</span>
          </button>
          <button
            onClick={() => setAktifAdminBolum('galeri')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center space-x-1.5 ${
              aktifAdminBolum === 'galeri'
                ? 'bg-cafe-600 text-white font-black shadow-sm'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Galeri ({gorseller.length})</span>
          </button>
          <button
            onClick={() => setAktifAdminBolum('kafe')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center space-x-1.5 ${
              aktifAdminBolum === 'kafe'
                ? 'bg-cafe-600 text-white font-black shadow-sm'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            <Coffee className="w-3.5 h-3.5" />
            <span>Mekan Bilgileri</span>
          </button>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-4 mt-8 space-y-6">

        {(aktifAdminBolum === 'tumu' || aktifAdminBolum === 'galeri') && (
        <section className="bg-white rounded-3xl p-6 shadow-sm border border-stone-200/80">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-stone-100">
            <div className="flex items-center space-x-2">
              <ImageIcon className="w-5 h-5 text-cafe-500" />
              <h2 className="text-base font-bold text-stone-900">Sistem Gorselleri & Fotograf Yukleme Galerisi</h2>
            </div>
            <span className="text-xs font-semibold text-stone-400 bg-stone-100 px-2.5 py-1 rounded-full">
              {gorseller.length} Fotograf Yuklu
            </span>
          </div>

          <div className="mb-6 p-6 border-2 border-dashed border-amber-300/80 bg-amber-50/40 rounded-2xl text-center hover:bg-amber-50/80 transition-colors">
            <Upload className="w-8 h-8 text-amber-600 mx-auto mb-2" />
            <h3 className="text-xs font-bold text-stone-800 mb-1">Resim Yükle</h3>
  
            <label className="inline-flex items-center space-x-2 bg-amber-500 hover:bg-amber-600 text-stone-950 px-4 py-2.5 rounded-xl text-xs font-black cursor-pointer transition-all shadow-sm active:scale-95">
              <Upload className="w-4 h-4" />
              <span>{yukleniyor ? 'Yukleniyor...' : 'Bilgisayardan Fotograf Sec'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => dosyaYukle(e, 'galeri')}
                className="hidden"
                disabled={yukleniyor}
              />
            </label>
          </div>

          <div>
            <h3 className="text-xs font-bold text-stone-700 mb-3">Yuklu Fotograf ({gorseller.length})</h3>
            
            {gorseller.length === 0 ? (
              <p className="text-xs text-stone-400 text-center py-6">Henuz yuklenmis fotograf yok.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {gorseller.map((url, i) => (
                  <div
                    key={i}
                    className="group relative bg-stone-50 rounded-2xl overflow-hidden border border-stone-200 flex flex-col justify-between"
                  >
                    <div className="h-28 overflow-hidden bg-stone-100 relative">
                      <img
                        src={url.startsWith('http') || url.startsWith('data:') || url.startsWith('/') ? url : `/${url}`}
                        alt={`Gorsel ${i}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <div className="p-2 flex items-center justify-between border-t border-stone-200/60 bg-white">
                      <button
                        onClick={() => {
                          setUrunGorsel(url);
                          bildirimGoster('Urune atandi');
                        }}
                        className="text-[10px] font-bold text-cafe-600 hover:text-cafe-700"
                      >
                        Urune Atayiniz
                      </button>

                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => urlKopyala(url)}
                          className="p-1 text-stone-500 hover:text-stone-800"
                        >
                          {kopyalandiUrl === url ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>

                        <button
                          onClick={() => gorselSil(url)}
                          className="p-1 text-rose-500 hover:text-rose-700"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
        )}

        {(aktifAdminBolum === 'tumu' || aktifAdminBolum === 'kafe') && (
        <section className="bg-white rounded-3xl p-6 shadow-sm border border-stone-200/80">
          <div className="flex items-center space-x-2 mb-4 pb-3 border-b border-stone-100">
            <Coffee className="w-5 h-5 text-cafe-500" />
            <h2 className="text-base font-bold text-stone-900">Kafe & Mekan Bilgileri</h2>
          </div>

          <form onSubmit={kafeKaydet} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Kafe Adi</label>
                <input
                  type="text"
                  value={kafeAd}
                  onChange={(e) => setKafeAd(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 text-stone-900 placeholder:text-stone-400 placeholder:font-normal rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-cafe-500/30"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Slogan</label>
                <input
                  type="text"
                  value={kafeSlogan}
                  onChange={(e) => setKafeSlogan(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 text-stone-900 placeholder:text-stone-400 placeholder:font-normal rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-cafe-500/30"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Telefon</label>
                <input
                  type="text"
                  value={kafeTel}
                  onChange={(e) => setKafeTel(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 text-stone-900 placeholder:text-stone-400 placeholder:font-normal rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-cafe-500/30"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Adres</label>
                <input
                  type="text"
                  value={kafeAdres}
                  onChange={(e) => setKafeAdres(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 text-stone-900 placeholder:text-stone-400 placeholder:font-normal rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-cafe-500/30"
                />
              </div>
            </div>

            {/* Gmail Otomatik Z-Raporu ve Fiş Gönderim Servisi */}
            <div className="bg-amber-50/70 p-5 rounded-2xl border border-amber-200 space-y-4 mt-4 shadow-sm text-stone-900">
              <div className="flex items-center justify-between border-b border-amber-200/80 pb-3">
                <span className="font-extrabold text-xs text-amber-900 flex items-center space-x-2">
                  <Key className="w-4 h-4 text-amber-600" />
                  <span>📧 GMAIL İLE OTOMATİK Z-RAPORU BİLDİRİM SERVİSİ</span>
                </span>
                <span className="text-[10px] font-bold px-2.5 py-1 bg-amber-100 text-amber-800 rounded-full border border-amber-300">
                  {gmailAdresi && gmailSifre ? '🟢 Gmail Bağlı' : '⚪ Yapılandırılmadı'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-800 mb-1">1. Gönderen Gmail Adresi:</label>
                  <input
                    type="email"
                    value={gmailAdresi}
                    onChange={(e) => setGmailAdresi(e.target.value)}
                    placeholder="orneksistem@gmail.com"
                    className="w-full px-3.5 py-2.5 bg-white border border-amber-300 text-stone-900 placeholder:text-stone-400 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-800 mb-1">2. Gmail Uygulama Şifresi (16 Hane):</label>
                  <input
                    type="password"
                    value={gmailSifre}
                    onChange={(e) => setGmailSifre(e.target.value)}
                    placeholder="xxxx xxxx xxxx xxxx"
                    className="w-full px-3.5 py-2.5 bg-white border border-amber-300 text-stone-900 placeholder:text-stone-400 rounded-xl text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-emerald-800 mb-1">3. Raporun Gideceği Alıcı Mail:</label>
                  <input
                    type="email"
                    value={aliciEmail}
                    onChange={(e) => setAliciEmail(e.target.value)}
                    placeholder="patron@gmail.com"
                    className="w-full px-3.5 py-2.5 bg-emerald-50 border border-emerald-400 text-emerald-950 placeholder:text-emerald-700/60 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                  />
                </div>
              </div>

              <p className="text-[11px] text-stone-600 leading-relaxed pt-1">
                📌 <strong>Uygulama Şifresi Nereye Konulur?</strong> 2. sıradaki <em>"Gmail Uygulama Şifresi"</em> kutusuna Google'dan aldığınız 16 haneli özel şifreyi yazacaksınız. Gün sonu yapıldığında raporlar otomatik olarak 3. kutudaki alıcı mailinize gidecektir.
              </p>
            </div>

            <button
              type="submit"
              className="flex items-center space-x-1.5 bg-cafe-500 hover:bg-cafe-600 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm"
            >
              <Save className="w-4 h-4" />
              <span>Bilgileri Kaydet</span>
            </button>
          </form>
        </section>
        )}

        {(aktifAdminBolum === 'tumu' || aktifAdminBolum === 'kategoriler') && (
        <section id="kat-form-section" className="bg-white rounded-3xl p-6 shadow-sm border border-stone-200/80">
          <div className="flex items-center justify-between mb-5 pb-3 border-b border-stone-100">
            <div className="flex items-center space-x-2">
              <FolderPlus className="w-5 h-5 text-amber-600" />
              <h2 className="text-base font-bold text-stone-900">
                {duzenlenenKatId ? 'Kategori Düzenle' : 'Kategori Ekle & Yönet'}
              </h2>
            </div>
            {duzenlenenKatId && (
              <button 
                type="button"
                onClick={katFormSifirla} 
                className="text-xs text-rose-600 hover:text-rose-800 font-bold bg-rose-50 px-3 py-1.5 rounded-xl border border-rose-200 transition-colors"
              >
                Vazgeç / İptal Et
              </button>
            )}
          </div>

          <form onSubmit={katKaydet} className="space-y-4 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              {/* Kategori Adı */}
              <div className="md:col-span-5">
                <label className="block text-[11px] font-bold text-stone-700 mb-1">
                  Kategori Adı <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={yeniKatAd}
                  onChange={(e) => {
                    const ad = e.target.value;
                    setYeniKatAd(ad);
                    if (!duzenlenenKatId) {
                      setYeniKatId(turkceSlugify(ad));
                    }
                  }}
                  placeholder="Örn: Sıcak Çorbalar, Burgerler"
                  required
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 text-stone-900 placeholder:text-stone-400 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                />
              </div>

              {/* Kategori ID */}
              <div className="md:col-span-4">
                <label className="block text-[11px] font-bold text-stone-700 mb-1">
                  Kategori ID <span className="text-stone-400 font-normal">(otomatik)</span>
                </label>
                <input
                  type="text"
                  value={yeniKatId}
                  onChange={(e) => setYeniKatId(e.target.value)}
                  placeholder="orn: corbalar"
                  required
                  disabled={!!duzenlenenKatId}
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 text-stone-900 placeholder:text-stone-400 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/30 disabled:opacity-60"
                />
              </div>

              {/* İkon / Görsel Önizleme & Giriş */}
              <div className="md:col-span-3">
                <label className="block text-[11px] font-bold text-stone-700 mb-1">
                  İkon veya Görsel
                </label>
                <div className="flex items-center space-x-2">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 border-2 border-amber-300 flex items-center justify-center flex-shrink-0 shadow-xs">
                    {yeniKatIkon?.includes('/') ? (
                      <img src={yeniKatIkon} alt="Önizleme" className="w-8 h-8 object-cover rounded-lg" />
                    ) : (
                      <span className="text-xl leading-none">{yeniKatIkon || '☕'}</span>
                    )}
                  </div>
                  <input
                    type="text"
                    value={yeniKatIkon}
                    onChange={(e) => setYeniKatIkon(e.target.value)}
                    placeholder="Emoji veya URL"
                    className="flex-1 min-w-0 px-3 py-2 bg-stone-50 border border-stone-200 text-stone-900 placeholder:text-stone-400 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setGaleriHedefi('kategori');
                      setGaleriAcik(true);
                    }}
                    title="Galeriden Seç"
                    className="p-2.5 bg-stone-100 hover:bg-amber-100 text-stone-700 hover:text-amber-800 rounded-xl border border-stone-200 transition-colors flex-shrink-0"
                  >
                    <ImageIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Hızlı Emoji Seçici Şeridi */}
            <div className="bg-stone-50/80 p-3 rounded-2xl border border-stone-200/80">
              <span className="text-[11px] font-bold text-stone-600 block mb-2">
                Hızlı İkon Seçin (Tek Tıkla Belirleyin):
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { icon: '🥣', label: 'Çorba' },
                  { icon: '🥩', label: 'Kebap/Et' },
                  { icon: '🥙', label: 'Pide/Dürüm' },
                  { icon: '🍔', label: 'Burger' },
                  { icon: '🍕', label: 'Pizza' },
                  { icon: '🥗', label: 'Salata' },
                  { icon: '🍟', label: 'Atıştırmalık' },
                  { icon: '🍰', label: 'Tatlı' },
                  { icon: '🍦', label: 'Dondurma' },
                  { icon: '☕', label: 'Kahve' },
                  { icon: '🍵', label: 'Çay' },
                  { icon: '🥤', label: 'Soğuk İçecek' },
                  { icon: '🥪', label: 'Tost' },
                  { icon: '🥞', label: 'Kahvaltı' },
                  { icon: '🍳', label: 'Yumurta' },
                  { icon: '🍝', label: 'Makarna' },
                  { icon: '🍹', label: 'Kokteyl' },
                  { icon: '🥐', label: 'Pastane' },
                  { icon: '🧇', label: 'Waffle' },
                  { icon: '🥟', label: 'Mantı' }
                ].map((item) => (
                  <button
                    key={item.icon}
                    type="button"
                    onClick={() => setYeniKatIkon(item.icon)}
                    className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-xl text-xs font-bold transition-all border ${
                      yeniKatIkon === item.icon
                        ? 'bg-amber-500 text-stone-950 border-amber-600 shadow-xs ring-2 ring-amber-300/60'
                        : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100 hover:border-stone-300'
                    }`}
                  >
                    <span className="text-sm leading-none">{item.icon}</span>
                    <span className="text-[10px]">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Kaydet / Ekle Butonu */}
            <div className="flex justify-end pt-1">
              <button
                type="submit"
                className="bg-amber-500 hover:bg-amber-600 text-stone-950 font-black px-6 py-2.5 rounded-xl text-xs transition-all shadow-md active:scale-95 flex items-center space-x-1.5"
              >
                <Save className="w-4 h-4" />
                <span>{duzenlenenKatId ? 'Değişiklikleri Kaydet' : '+ Yeni Kategori Ekle'}</span>
              </button>
            </div>
          </form>

          {/* Kategori Listesi (Sıralama Butonları ve Ürün Sayıları ile) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(menuVerisi?.categories || []).map((kat, index) => {
              const urunSayisi = (menuVerisi?.items || []).filter((u) => u.category === kat.id).length;
              return (
                <div
                  key={kat.id}
                  className="flex items-center justify-between p-3.5 bg-stone-50 hover:bg-white rounded-2xl border border-stone-200/80 hover:border-amber-300 text-xs shadow-2xs transition-all"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-amber-100/70 border border-amber-200 flex items-center justify-center flex-shrink-0">
                      {kat.icon?.includes('/') ? (
                        <img src={kat.icon} alt={kat.name} className="w-6 h-6 object-cover rounded-md" />
                      ) : (
                        <span className="text-lg leading-none">{kat.icon}</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center space-x-1.5">
                        <span className="font-extrabold text-stone-900 truncate">{kat.name}</span>
                        <span className="text-[10px] text-amber-800 bg-amber-100/80 font-bold px-1.5 py-0.5 rounded-md flex-shrink-0">
                          {urunSayisi} ürün
                        </span>
                      </div>
                      <span className="text-[10px] text-stone-400 font-mono block truncate">
                        ID: {kat.id}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1 flex-shrink-0 pl-2">
                    {/* Yukarı / Aşağı Sıralama */}
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => katSirala(index, -1)}
                      title="Yukarı Taşı"
                      className="p-1.5 text-stone-500 hover:text-stone-900 hover:bg-stone-200 disabled:opacity-20 rounded-lg transition-colors"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={index === (menuVerisi?.categories || []).length - 1}
                      onClick={() => katSirala(index, 1)}
                      title="Aşağı Taşı"
                      className="p-1.5 text-stone-500 hover:text-stone-900 hover:bg-stone-200 disabled:opacity-20 rounded-lg transition-colors"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>

                    <div className="w-px h-4 bg-stone-200 mx-0.5"></div>

                    {/* Düzenle & Sil */}
                    <button
                      type="button"
                      onClick={() => katDuzenle(kat)}
                      title="Düzenle"
                      className="p-1.5 text-stone-600 hover:bg-stone-200 rounded-lg transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => katSil(kat.id)}
                      title="Sil"
                      className="p-1.5 text-rose-600 hover:bg-rose-100 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
        )}

        {(aktifAdminBolum === 'tumu' || aktifAdminBolum === 'urunler') && (
        <section id="urun-form-section" className="bg-white rounded-3xl p-6 shadow-sm border border-stone-200/80">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-stone-100">
            <div className="flex items-center space-x-2">
              <Plus className="w-5 h-5 text-cafe-500" />
              <h2 className="text-base font-bold text-stone-900">
                {duzenlenenUrunId ? 'Urun Duzenle' : 'Yeni Yemek / İcecek Ekle'}
              </h2>
            </div>
            {duzenlenenUrunId && (
              <button onClick={urunFormSifirla} className="text-xs text-stone-500 hover:text-stone-800 font-semibold">
                Iptal Et
              </button>
            )}
          </div>

          <form onSubmit={urunKaydet} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Urun Adi</label>
                <input
                  type="text"
                  value={urunAd}
                  onChange={(e) => setUrunAd(e.target.value)}
                  placeholder="orn: Espresso"
                  required
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 text-stone-900 placeholder:text-stone-400 placeholder:font-normal rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-cafe-500/30"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Kategori</label>
                <select
                  value={urunKat}
                  onChange={(e) => setUrunKat(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 text-stone-900 placeholder:text-stone-400 placeholder:font-normal rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-cafe-500/30"
                >
                  {(menuVerisi?.categories || []).map((kat) => (
                    <option key={kat.id} value={kat.id}>
                      {kat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Fiyat (TL)</label>
                <input
                  type="number"
                  value={urunFiyat}
                  onChange={(e) => setUrunFiyat(e.target.value)}
                  placeholder="85"
                  required
                  min="0"
                  step="0.5"
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 text-stone-900 placeholder:text-stone-400 placeholder:font-normal rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-cafe-500/30"
                />
              </div>
              
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Gorsel URL / Dosya</label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={urunGorsel}
                    onChange={(e) => setUrunGorsel(e.target.value)}
                    placeholder="URL veya yukleyin"
                    required
                    className="flex-1 px-3.5 py-2.5 bg-stone-50 border border-stone-200 text-stone-900 placeholder:text-stone-400 placeholder:font-normal rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-cafe-500/30"
                  />
                  
                  <label className="cursor-pointer p-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl flex items-center justify-center border border-stone-200">
                    <Upload className="w-4 h-4" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => dosyaYukle(e, 'urun')}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      setGaleriHedefi('urun');
                      setGaleriAcik(true);
                    }}
                    className="p-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl flex items-center justify-center border border-stone-200"
                  >
                    <ImageIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {urunGorsel && (
              <div className="flex items-center space-x-3 p-3 bg-stone-50 rounded-2xl border border-stone-200/80">
                <img
                  src={urunGorsel}
                  alt="Onizleme"
                  className="w-16 h-16 object-cover rounded-xl border border-stone-200"
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=200&q=80';
                  }}
                />
                <div>
                  <p className="text-xs font-bold text-stone-800">Secilen Gorsel Onizleme</p>
                  <p className="text-[11px] text-stone-400 break-all">{urunGorsel}</p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Alt Kategori / Filtre</label>
                <input
                  type="text"
                  list="altKategorilerList"
                  value={urunAltKat}
                  onChange={(e) => setUrunAltKat(e.target.value)}
                  placeholder="orn: Yöresel Kahveler"
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 text-stone-900 placeholder:text-stone-400 placeholder:font-normal rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-cafe-500/30"
                />
                <datalist id="altKategorilerList">
                  {mevcutAltKategoriler.map((kat, idx) => (
                    <option key={idx} value={kat} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Etiketler (Virgülle Ayırın)</label>
                <input
                  type="text"
                  list="etiketlerList"
                  value={urunEtiketler}
                  onChange={(e) => setUrunEtiketler(e.target.value)}
                  placeholder="orn: Sıcak, Glutensiz"
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 text-stone-900 placeholder:text-stone-400 placeholder:font-normal rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-cafe-500/30"
                />
                <datalist id="etiketlerList">
                  {mevcutEtiketler.map((etiket, idx) => (
                    <option key={idx} value={etiket} />
                  ))}
                </datalist>
                
                {urunEtiketler.trim().length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {urunEtiketler.split(',').map(e => e.trim()).filter(Boolean).map((et, i) => (
                      <span key={i} className="inline-flex items-center space-x-1 bg-stone-100 text-stone-700 border border-stone-200 px-2 py-1 rounded-lg text-[10px] font-bold">
                        <span>{et}</span>
                        <button
                          type="button"
                          onClick={() => {
                            const mevcut = urunEtiketler.split(',').map(x => x.trim()).filter(Boolean);
                            setUrunEtiketler(mevcut.filter(x => x !== et).join(', '));
                          }}
                          className="text-stone-400 hover:text-rose-500 transition-colors focus:outline-none p-0.5 rounded-full hover:bg-rose-50"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={yukleniyor}
              className="bg-cafe-500 hover:bg-cafe-600 text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center space-x-1.5 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{duzenlenenUrunId ? 'Kaydet' : 'Ekle'}</span>
            </button>
          </form>
        </section>
        )}

        {(aktifAdminBolum === 'tumu' || aktifAdminBolum === 'urunler') && (
        <section className="bg-white rounded-3xl p-4 sm:p-6 shadow-sm border border-stone-200/80">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-stone-100">
            <div className="flex items-center space-x-2">
              <Utensils className="w-5 h-5 text-cafe-500" />
              <h2 className="text-base font-bold text-stone-900">
                Tüm Ürünler ({filtrelenmisAdminUrunler.length})
              </h2>
            </div>

            {/* Arama ve Filtreleme Kontrolleri */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="relative flex-1 sm:w-48">
                <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={adminUrunArama}
                  onChange={(e) => setAdminUrunArama(e.target.value)}
                  placeholder="Ürün veya etiket ara..."
                  className="pl-8 pr-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-cafe-500/30 w-full"
                />
              </div>

              <select
                value={adminUrunKategoriFiltre}
                onChange={(e) => setAdminUrunKategoriFiltre(e.target.value)}
                className="px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-800 focus:outline-none"
              >
                <option value="all">Tüm Kategoriler ({menuVerisi?.items?.length || 0})</option>
                {(menuVerisi?.categories || []).map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* MOBİL ÜRÜN KARTLARI (sm:hidden - Telefondan kullanım için) */}
          <div className="sm:hidden space-y-2.5">
            {filtrelenmisAdminUrunler.length === 0 ? (
              <p className="text-xs text-stone-400 text-center py-6 bg-stone-50 rounded-2xl border border-dashed border-stone-200">
                Aramanıza uygun ürün bulunamadı.
              </p>
            ) : (
              filtrelenmisAdminUrunler.map((u) => (
                <div 
                  key={u.id}
                  className="bg-stone-50 rounded-2xl p-3 border border-stone-200/90 shadow-xs space-y-2.5"
                >
                  <div className="flex items-start space-x-3">
                    <img
                      src={u.image}
                      alt={u.name}
                      className="w-14 h-14 rounded-xl object-cover border border-stone-200 flex-shrink-0 bg-stone-200"
                      onError={(e) => {
                        e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=100&q=80';
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-1">
                        <h4 className="font-extrabold text-sm text-stone-900 leading-tight truncate">{u.name}</h4>
                        <span className="font-black text-sm text-amber-600 flex-shrink-0">{u.price} TL</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1 mt-1.5">
                        <span className="text-[10px] bg-stone-200 text-stone-700 px-2 py-0.5 rounded-md font-bold">
                          {menuVerisi?.categories?.find(c => c.id === u.category)?.name || u.category}
                        </span>
                        {u.subcategory && (
                          <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md font-bold">
                            {u.subcategory}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-stone-200/70">
                    <div className="flex items-center space-x-1 flex-1 mr-2">
                      <span className="text-[10px] text-stone-400 font-bold">Kat:</span>
                      <select
                        value={u.category}
                        onChange={(e) => urunKategoriTasima(u.id, e.target.value)}
                        className="bg-white border border-stone-200 text-stone-700 px-2 py-1.5 rounded-lg text-xs font-semibold focus:outline-none max-w-[130px] truncate"
                      >
                        {(menuVerisi?.categories || []).map((c) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center space-x-1.5">
                      <button
                        onClick={() => urunDuzenle(u)}
                        className="p-2 bg-stone-200 hover:bg-stone-300 active:scale-95 text-stone-800 rounded-xl transition-all inline-flex items-center space-x-1 text-xs font-bold"
                        title="Düzenle"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Düzenle</span>
                      </button>
                      <button
                        onClick={() => urunSil(u.id)}
                        className="p-2 bg-rose-100 hover:bg-rose-200 active:scale-95 text-rose-700 rounded-xl transition-all inline-flex items-center space-x-1 text-xs font-bold"
                        title="Sil"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Sil</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* MASAÜSTÜ TABLOSU (hidden sm:block) */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-stone-50 text-stone-600 border-b border-stone-200">
                  <th className="p-3 rounded-l-xl">Gorsel</th>
                  <th className="p-3">Urun Adi</th>
                  <th className="p-3">Kategori</th>
                  <th className="p-3">Alt Kat.</th>
                  <th className="p-3">Fiyat</th>
                  <th className="p-3">Etiketler</th>
                  <th className="p-3 rounded-r-xl text-right">Islemler</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filtrelenmisAdminUrunler.map((u) => (
                  <tr key={u.id} className="hover:bg-stone-50/80 transition-colors">
                    <td className="p-3">
                      <img
                        src={u.image}
                        alt={u.name}
                        className="w-11 h-11 rounded-xl object-cover border border-stone-200"
                        onError={(e) => {
                          e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=100&q=80';
                        }}
                      />
                    </td>
                    <td className="p-3 font-bold text-stone-900">{u.name}</td>
                    <td className="p-3">
                      <select
                        value={u.category}
                        onChange={(e) => urunKategoriTasima(u.id, e.target.value)}
                        className="bg-stone-100 border border-stone-200 text-stone-700 px-2 py-1 rounded-lg text-xs font-medium focus:outline-none"
                      >
                        {(menuVerisi?.categories || []).map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-3 font-semibold text-stone-600">
                      {u.subcategory ? (
                        <span className="bg-stone-100 text-stone-700 text-[10px] font-bold px-2 py-0.5 rounded-md">{u.subcategory}</span>
                      ) : '-'}
                    </td>
                    <td className="p-3 font-extrabold text-cafe-600">{u.price} TL</td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-1">
                        {(u.tags || []).map((t, i) => (
                          <span key={i} className="bg-stone-100 text-stone-700 text-[10px] font-bold px-2 py-0.5 rounded-md">
                            {t}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-3 text-right space-x-1">
                      <button
                        onClick={() => urunDuzenle(u)}
                        className="p-1.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-lg transition-colors inline-flex items-center"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => urunSil(u.id)}
                        className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-colors inline-flex items-center"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        )}

        {(aktifAdminBolum === 'tumu' || aktifAdminBolum === 'personel_masa') && (
        <section id="garson-form-section" className="bg-white rounded-3xl p-6 shadow-sm border border-stone-200/80">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-stone-100">
            <div className="flex items-center space-x-2">
              <Users className="w-5 h-5 text-cafe-500" />
              <h2 className="text-base font-bold text-stone-900">Garson Yönetimi (E-posta & İlk Şifre / PIN Atama)</h2>
            </div>
            <span className="text-xs font-semibold text-stone-400 bg-stone-100 px-2.5 py-1 rounded-full">
              {garsonlar.length} Garson Kayıtlı
            </span>
          </div>

          <form onSubmit={garsonKaydet} className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-6">
            <input
              type="text"
              value={garsonAd}
              onChange={(e) => setGarsonAd(e.target.value)}
              placeholder="Garson Adı Soyadı"
              required
              className="px-3.5 py-2.5 bg-stone-50 border border-stone-200 text-stone-900 placeholder:text-stone-400 placeholder:font-normal rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-cafe-500/30"
            />
            <input
              type="email"
              value={garsonEmail}
              onChange={(e) => setGarsonEmail(e.target.value)}
              placeholder="E-posta Adresi (İsteğe Bağlı)"
              className="px-3.5 py-2.5 bg-stone-50 border border-stone-200 text-stone-900 placeholder:text-stone-400 placeholder:font-normal rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-cafe-500/30"
            />
            <input
              type="password"
              value={garsonPin}
              onChange={(e) => setGarsonPin(e.target.value)}
              placeholder="İlk Şifre / PIN (Örn: 1234)"
              className="px-3.5 py-2.5 bg-stone-50 border border-stone-200 text-stone-900 placeholder:text-stone-400 placeholder:font-normal rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-cafe-500/30"
            />
            <div className="flex space-x-2">
              <button
                type="submit"
                className="flex-1 bg-cafe-600 hover:bg-cafe-700 text-white px-3 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center space-x-1"
              >
                <Plus className="w-4 h-4" />
                <span>{duzenlenenGarsonId ? 'Güncelle' : 'Garson Ekle'}</span>
              </button>
              {duzenlenenGarsonId && (
                <button
                  type="button"
                  onClick={garsonFormSifirla}
                  className="px-3 py-2.5 bg-stone-200 hover:bg-stone-300 text-stone-700 rounded-xl text-xs font-bold"
                >
                  İptal
                </button>
              )}
            </div>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {garsonlar.map((g) => (
              <div
                key={g.id}
                className="flex items-center justify-between p-3 bg-stone-50 rounded-2xl border border-stone-200/80 text-xs"
              >
                <div>
                  <p className="font-extrabold text-stone-900">{g.name}</p>
                  {g.email && <p className="text-[10px] text-stone-500">{g.email}</p>}
                  <p className="text-[10px] font-mono text-cafe-600 font-bold">PIN / Şifre: {g.pin || '0000'}</p>
                </div>

                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => garsonDuzenle(g)}
                    className="p-1.5 text-stone-600 hover:bg-stone-200 rounded-xl transition-colors"
                    title="Düzenle"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => garsonSil(g.id)}
                    className="p-1.5 text-rose-600 hover:bg-rose-100 rounded-xl transition-colors"
                    title="Sil"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
        )}

        {(aktifAdminBolum === 'tumu' || aktifAdminBolum === 'personel_masa') && (
        <section className="bg-white rounded-3xl p-6 shadow-sm border border-stone-200/80">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-stone-100">
            <div className="flex items-center space-x-2">
              <Utensils className="w-5 h-5 text-cafe-500" />
              <h2 className="text-base font-bold text-stone-900">Masa Yonetimi (Masa Ekle & Cikar)</h2>
            </div>
            <span className="text-xs font-semibold text-stone-400 bg-stone-100 px-2.5 py-1 rounded-full">
              {masalar.length} Masa Kayitli
            </span>
          </div>

          <form onSubmit={masaEkle} className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
            <input
              type="text"
              value={yeniMasaAd}
              onChange={(e) => setYeniMasaAd(e.target.value)}
              placeholder="Masa Adı"
              required
              className="px-3.5 py-2.5 bg-stone-50 border border-stone-200 text-stone-900 placeholder:text-stone-400 placeholder:font-normal rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-cafe-500/30"
            />
            <select
              value={yeniMasaBolum}
              onChange={(e) => setYeniMasaBolum(e.target.value)}
              className="px-3.5 py-2.5 bg-stone-50 border border-stone-200 text-stone-900 placeholder:text-stone-400 placeholder:font-normal rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-cafe-500/30"
            >
              <option value="salon">Salon</option>
            </select>
            <button
              type="submit"
              className="bg-cafe-600 hover:bg-cafe-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center space-x-1"
            >
              <Plus className="w-4 h-4" />
              <span>Masa Ekle</span>
            </button>
          </form>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {masalar.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between p-3 bg-stone-50 rounded-2xl border border-stone-200/80 text-xs"
              >
                <div>
                  <p className="font-extrabold text-stone-900">{m.name}</p>
                  <p className="text-[10px] text-stone-400 capitalize">{m.section}</p>
                </div>

                <button
                  onClick={() => masaSil(m.id)}
                  className="p-1.5 text-rose-600 hover:bg-rose-100 rounded-xl transition-colors"
                  title="Masayı Sil"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
        )}

        {(aktifAdminBolum === 'tumu' || aktifAdminBolum === 'kafe') && (
        <section className="bg-white rounded-3xl p-6 shadow-sm border border-stone-200/80">
          <div className="flex items-center space-x-2 mb-4 pb-3 border-b border-stone-100">
            <Key className="w-5 h-5 text-cafe-500" />
            <h2 className="text-base font-bold text-stone-900">Sifre Degistir</h2>
          </div>

          <form onSubmit={sifreDegistir} className="flex items-center space-x-3 max-w-sm">
            <div className="relative flex-1">
              <input
                type={sifreGosterAcik ? "text" : "password"}
                value={yeniSifre}
                onChange={(e) => setYeniSifre(e.target.value)}
                placeholder="Yeni Şifre (En az 4 karakter)"
                minLength={4}
                required
                className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 text-stone-900 placeholder:text-stone-400 placeholder:font-normal rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-cafe-500/30 pr-12"
              />
              <button
                type="button"
                onClick={() => setSifreGosterAcik(!sifreGosterAcik)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 text-[10px] font-bold"
              >
                {sifreGosterAcik ? 'Gizle' : 'Göster'}
              </button>
            </div>
            <button
              type="submit"
              className="bg-stone-900 hover:bg-stone-800 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm shrink-0"
            >
              Güncelle
            </button>
          </form>
        </section>
        )}
      </main>

      <footer className="py-6 text-center text-xs text-stone-400 border-t border-stone-200 mt-8">
        <a
          href="https://yusufkaymaz.com.tr"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center space-x-1.5 hover:text-stone-700 transition-colors"
        >
          <span>Made By</span>
          <span className="font-extrabold text-stone-800 underline decoration-stone-400 underline-offset-4 hover:decoration-stone-800">
            Yusuf Kaymaz
          </span>
        </a>
      </footer>

      {galeriAcik && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 max-w-2xl w-full max-h-[85vh] flex flex-col relative shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100 mb-4">
              <div className="flex items-center space-x-2">
                <ImageIcon className="w-5 h-5 text-cafe-500" />
                <h3 className="text-base font-bold text-stone-900">Sistem Gorselleri</h3>
              </div>
              <button onClick={() => setGaleriAcik(false)} className="text-stone-400 hover:text-stone-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto grid grid-cols-3 sm:grid-cols-4 gap-3 p-1">
              {gorseller.map((url, i) => (
                <div
                  key={i}
                  onClick={() => galeridenSec(url)}
                  className="group relative h-28 bg-stone-100 rounded-2xl overflow-hidden border border-stone-200 cursor-pointer hover:border-cafe-500"
                >
                  <img src={url} alt={`Gorsel ${i}`} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>

            <div className="mt-4 pt-3 border-t border-stone-100 flex justify-end">
              <button
                onClick={() => setGaleriAcik(false)}
                className="bg-stone-100 hover:bg-stone-200 text-stone-700 px-4 py-2 rounded-xl text-xs font-bold"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
