'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft, BookOpen, Coffee, Monitor, Smartphone, Settings, Info } from 'lucide-react';

export default function RehberSayfasi() {
  const yonlendir = useRouter();

  return (
    <div className="min-h-screen bg-stone-50 pb-16">
      <header className="bg-stone-900 text-white py-5 px-4 shadow-lg border-b border-stone-800 sticky top-0 z-40 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-1.5 bg-stone-950 rounded-full border border-gold-500/80 overflow-hidden flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-gold-400" />
            </div>
            <div>
              <h1 className="text-lg font-bold">Kullanım Kılavuzu</h1>
              <p className="text-[10px] text-stone-400">Sisteme Hızlı Başlangıç Rehberi</p>
            </div>
          </div>
          <button
            onClick={() => yonlendir.back()}
            className="flex items-center space-x-1.5 bg-stone-800 hover:bg-stone-700 text-stone-200 px-3.5 py-2 rounded-xl text-xs font-semibold border border-stone-700 transition-all"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Geri Dön</span>
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 mt-8 space-y-6 text-stone-800">
        
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-stone-200/80 text-sm leading-relaxed">
          <div className="flex items-center space-x-3 mb-4 border-b border-stone-100 pb-3">
            <Info className="w-6 h-6 text-cafe-500" />
            <h2 className="text-lg font-black text-stone-900">Sisteme Hoş Geldiniz!</h2>
          </div>
          <p className="mb-4">
            Bu ekran, sistemi ilk defa kullanacak olan kafe sahipleri ve personelleri (kasiyer, garson) için
            hazırlanmış kısa ve öz bir eğitim rehberidir. Sistem 4 temel parçadan oluşur:
          </p>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-stone-200/80">
          <div className="flex items-center space-x-3 mb-3">
            <div className="p-2 bg-stone-100 rounded-xl">
              <Coffee className="w-5 h-5 text-stone-700" />
            </div>
            <h3 className="text-md font-bold text-stone-900">1. Müşteri Menüsü (Ana Sayfa)</h3>
          </div>
          <ul className="list-disc pl-5 space-y-2 text-sm text-stone-600">
            <li>Müşterilerinizin masadaki karekodu (QR kod) okutarak menüyü incelediği yerdir.</li>
            <li>Sadece ürünleri görebilirler, kendi telefonlarından sipariş gönderemezler.</li>
            <li><strong>Gizli Kısayol:</strong> Müşteri menüsündeyken sol üstteki logoya ard arda <strong>3 kez</strong> tıklarsanız anında Yönetim Paneli şifre ekranına geçersiniz.</li>
          </ul>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-stone-200/80">
          <div className="flex items-center space-x-3 mb-3">
            <div className="p-2 bg-rose-50 rounded-xl">
              <Settings className="w-5 h-5 text-rose-600" />
            </div>
            <h3 className="text-md font-bold text-stone-900">2. Yönetim Paneli (/admin)</h3>
          </div>
          <ul className="list-disc pl-5 space-y-2 text-sm text-stone-600">
            <li><strong>Şifre:</strong> Sisteme ilk giriş şifreniz <code className="bg-stone-100 px-1 py-0.5 rounded font-bold">sir1234</code>'tür. Bunu içeriden değiştirebilirsiniz.</li>
            <li>Kafenin tüm kontrol merkezidir. Yeni kategori ve ürün ekleme, fiyat değiştirme işlemleri buradan yapılır.</li>
            <li>Sisteme yeni <strong>Masa</strong> ekleyebilir ve <strong>Garsonlarınıza</strong> giriş yapabilmeleri için 4 haneli PIN kodları oluşturabilirsiniz.</li>
          </ul>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-stone-200/80">
          <div className="flex items-center space-x-3 mb-3">
            <div className="p-2 bg-emerald-50 rounded-xl">
              <Monitor className="w-5 h-5 text-emerald-600" />
            </div>
            <h3 className="text-md font-bold text-stone-900">3. Kasa Ekranı (/pos)</h3>
          </div>
          <ul className="list-disc pl-5 space-y-2 text-sm text-stone-600">
            <li>Kasiyerin masaları (dolu/boş) takip edip ödeme aldığı ana ekrandır.</li>
            <li>Masaların üzerine tıklayıp sipariş ekleyebilir, adisyon yazdırabilirsiniz.</li>
            <li>Hesap alırken "Nakit" veya "Kredi Kartı" seçerek tahsilatı tamamlarsınız ve masa tekrar boş (yeşil) duruma geçer.</li>
            <li>Gece dükkanı kapatırken <strong>"Z-Raporu Al"</strong> butonuna basarak kasanızı sıfırlar ve günlük cironuzu kaydedersiniz.</li>
          </ul>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-stone-200/80">
          <div className="flex items-center space-x-3 mb-3">
            <div className="p-2 bg-blue-50 rounded-xl">
              <Smartphone className="w-5 h-5 text-blue-600" />
            </div>
            <h3 className="text-md font-bold text-stone-900">4. Garson Ekranı (/garson)</h3>
          </div>
          <ul className="list-disc pl-5 space-y-2 text-sm text-stone-600">
            <li>Garsonlarınızın cep telefonundan sipariş almak için kullanacağı mobil ekrandır.</li>
            <li>Yönetici olarak onlara verdiğiniz 4 haneli PIN ile sisteme girerler.</li>
            <li>Müşterinin yanına gittiklerinde, masayı seçip ürünleri tıklayarak "Siparişi Gönder" tuşuna basarlar.</li>
            <li>Gönderilen sipariş, anında kasa ekranına ve (varsa) mutfaktaki ekrana/yazıcıya düşer.</li>
          </ul>
        </div>

        <div className="bg-cafe-50 rounded-3xl p-6 shadow-sm border border-cafe-200/80">
          <h3 className="text-sm font-black text-cafe-800 mb-2">💡 Tam Ekran Uygulama Gibi Kullanım İpucu</h3>
          <p className="text-sm text-cafe-700">
            Garsonlarınız telefonlarından veya kasiyeriniz tabletten giriş yaptığında, tarayıcının (Chrome veya Safari) ayarlarından 
            <strong> "Ana Ekrana Ekle" (Add to Home Screen)</strong> tuşuna basarsa, sistem telefona sanki bir mobil uygulama gibi yüklenir. 
            Böylece üstteki web adres çubuğu kaybolur ve tam ekran, çok daha hızlı bir kullanım sağlanır.
          </p>
        </div>
      </main>
    </div>
  );
}

