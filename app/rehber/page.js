'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft, BookOpen, Coffee, Monitor, Smartphone, Settings, Info, Key } from 'lucide-react';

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
          <ul className="list-disc pl-5 space-y-2 text-sm text-stone-600 mb-6">
            <li><strong>Şifre:</strong> Sisteme ilk giriş şifreniz <code className="bg-stone-100 px-1 py-0.5 rounded font-bold">sir1234</code>'tür. Bunu içeriden değiştirebilirsiniz.</li>
            <li>Kafenin tüm kontrol merkezidir. Yeni kategori ve ürün ekleme, fiyat değiştirme işlemleri buradan yapılır.</li>
            <li>Sisteme yeni <strong>Masa</strong> ekleyebilir ve <strong>Garsonlarınıza</strong> giriş yapabilmeleri için 4 haneli PIN kodları oluşturabilirsiniz.</li>
          </ul>

          <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200">
            <h4 className="text-xs font-bold text-stone-800 mb-3 uppercase tracking-wider">Örnek Kullanım: Ürün Ekleme</h4>
            <div className="flex flex-col sm:flex-row gap-4 items-start">
              <div className="flex-1 bg-white p-3 rounded-xl border border-stone-200 shadow-sm w-full">
                <div className="flex items-center space-x-2 mb-3 border-b border-stone-100 pb-2">
                  <div className="w-4 h-4 bg-cafe-500 rounded-full flex items-center justify-center text-white text-[10px] font-bold">+</div>
                  <span className="text-xs font-bold text-stone-900">Yeni Yemek / İçecek Ekle</span>
                </div>
                <div className="space-y-2">
                  <div className="h-6 bg-stone-100 rounded-md w-full"></div>
                  <div className="flex gap-2">
                    <div className="h-6 bg-stone-100 rounded-md w-1/2"></div>
                    <div className="h-6 bg-stone-100 rounded-md w-1/2"></div>
                  </div>
                  <div className="h-8 bg-cafe-600 rounded-md w-1/3 mt-2"></div>
                </div>
              </div>
              <div className="flex-1 text-xs text-stone-600 space-y-2">
                <p>1. <strong>Görsel Seçin:</strong> Önce üstteki galeriden resim yükleyip "Ürüne Atayınız" diyin.</p>
                <p>2. <strong>Bilgileri Girin:</strong> Ürün adı, fiyatı ve kategorisini yazın.</p>
                <p>3. <strong>Alt Kategori:</strong> Gerekirse "Etiketler" veya "Alt Kategori" kısmını doldurun.</p>
                <p>4. <strong>Kaydedin:</strong> "Ekle" veya "Kaydet" tuşuna basarak işlemi bitirin.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-stone-200/80">
          <div className="flex items-center space-x-3 mb-3">
            <div className="p-2 bg-emerald-50 rounded-xl">
              <Monitor className="w-5 h-5 text-emerald-600" />
            </div>
            <h3 className="text-md font-bold text-stone-900">3. Kasa Ekranı (/pos)</h3>
          </div>
          <ul className="list-disc pl-5 space-y-2 text-sm text-stone-600 mb-6">
            <li>Kasiyerin masaları (dolu/boş) takip edip ödeme aldığı ana ekrandır.</li>
            <li>Masaların üzerine tıklayıp sipariş ekleyebilir, adisyon yazdırabilirsiniz.</li>
            <li>Hesap alırken "Nakit" veya "Kredi Kartı" seçerek tahsilatı tamamlarsınız ve masa tekrar boş (yeşil) duruma geçer.</li>
            <li>Gece dükkanı kapatırken <strong>"Z-Raporu Al"</strong> butonuna basarak kasanızı sıfırlar ve günlük cironuzu kaydedersiniz.</li>
          </ul>

          <div className="bg-emerald-50/50 rounded-2xl p-4 border border-emerald-100">
            <h4 className="text-xs font-bold text-emerald-800 mb-3 uppercase tracking-wider">Örnek Kullanım: Hesap Alma</h4>
            <div className="flex flex-col sm:flex-row gap-4 items-start">
              <div className="flex-1 bg-white p-3 rounded-xl border border-stone-200 shadow-sm w-full">
                 <div className="flex justify-between items-center mb-2">
                   <span className="text-xs font-bold">Masa 4</span>
                   <span className="text-[10px] bg-rose-100 text-rose-700 px-2 rounded-full font-bold">Dolu - 125₺</span>
                 </div>
                 <div className="flex gap-2 mt-4">
                   <div className="h-7 bg-emerald-600 rounded-md w-1/2 flex items-center justify-center text-[10px] text-white font-bold">Nakit</div>
                   <div className="h-7 bg-blue-600 rounded-md w-1/2 flex items-center justify-center text-[10px] text-white font-bold">Kredi Kartı</div>
                 </div>
              </div>
              <div className="flex-1 text-xs text-stone-600 space-y-2">
                <p>1. <strong>Masaya Tıklayın:</strong> Rengi kırmızı olan (dolu) masanın üzerine tıklayın.</p>
                <p>2. <strong>Adisyonu İnceleyin:</strong> Sağ tarafta açılan listeden siparişlerin doğruluğunu teyit edin.</p>
                <p>3. <strong>Ödeme Yöntemi:</strong> Müşterinin ödeme şekline göre Nakit veya Kart butonuna basın.</p>
                <p>4. <strong>Tamamlandı:</strong> Masa otomatik kapanır ve yeşil renge dönerek tekrar boş durumuna geçer.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-stone-200/80">
          <div className="flex items-center space-x-3 mb-3">
            <div className="p-2 bg-blue-50 rounded-xl">
              <Smartphone className="w-5 h-5 text-blue-600" />
            </div>
            <h3 className="text-md font-bold text-stone-900">4. Garson Ekranı (/garson)</h3>
          </div>
          <ul className="list-disc pl-5 space-y-2 text-sm text-stone-600 mb-6">
            <li>Garsonlarınızın cep telefonundan sipariş almak için kullanacağı mobil ekrandır.</li>
            <li>Yönetici olarak onlara verdiğiniz 4 haneli PIN ile sisteme girerler.</li>
            <li>Müşterinin yanına gittiklerinde, masayı seçip ürünleri tıklayarak "Siparişi Gönder" tuşuna basarlar.</li>
            <li>Gönderilen sipariş, anında kasa ekranına ve (varsa) mutfaktaki ekrana/yazıcıya düşer.</li>
          </ul>

          <div className="bg-blue-50/50 rounded-2xl p-4 border border-blue-100">
            <h4 className="text-xs font-bold text-blue-800 mb-3 uppercase tracking-wider">Örnek Kullanım: Sipariş Gönderme</h4>
            <div className="flex flex-col sm:flex-row gap-4 items-start">
              <div className="flex-1 bg-white p-3 rounded-xl border border-stone-200 shadow-sm w-full">
                 <div className="flex justify-between items-center mb-3">
                   <span className="text-xs font-bold">Filtre Kahve</span>
                   <span className="text-xs font-bold">+ 1 -</span>
                 </div>
                 <div className="h-6 bg-stone-100 rounded-md w-full mb-3 text-[10px] flex items-center px-2 text-stone-500">Not: Az sütlü olsun</div>
                 <div className="h-8 bg-cafe-600 rounded-md w-full flex items-center justify-center text-[10px] text-white font-bold">Siparişi Kasa/Mutfak'a Gönder</div>
              </div>
              <div className="flex-1 text-xs text-stone-600 space-y-2">
                <p>1. <strong>Masa Seçin:</strong> Ana ekrandan müşterinin oturduğu masayı seçin.</p>
                <p>2. <strong>Ürünleri Ekleyin:</strong> Müşterinin istediği ürünlere dokunun.</p>
                <p>3. <strong>Not Düşün:</strong> Özel bir istek varsa (örn: Az şekerli), ürünün yanındaki not alanına yazın.</p>
                <p>4. <strong>Gönderin:</strong> "Siparişi Gönder" butonuna bastığınızda, sipariş kasaya kırmızı (yeni) uyarı olarak düşer.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-stone-200/80">
          <div className="flex items-center space-x-3 mb-3">
            <div className="p-2 bg-amber-50 rounded-xl">
              <Key className="w-5 h-5 text-amber-600" />
            </div>
            <h3 className="text-md font-bold text-stone-900">5. Gmail Uygulama Şifresi (App Password) Nasıl Alınır?</h3>
          </div>
          <p className="text-xs text-stone-600 mb-4">
            Gün sonu Z-Raporlarının otomatik e-postanıza düşmesi için Gmail hesabınızdan 16 haneli özel bir şifre almanız gerekmektedir. Adımları sırayla takip edin:
          </p>
          <div className="bg-amber-50/60 rounded-2xl p-4 border border-amber-200/80 space-y-2.5 text-xs text-stone-700">
            <p className="font-bold text-amber-900">🔑 Adım Adım Gmail Şifresi Alma:</p>
            <p>1. <strong>Google Hesabınıza Girin:</strong> Tarayıcıdan <a href="https://myaccount.google.com" target="_blank" rel="noreferrer" className="text-blue-600 font-bold underline">myaccount.google.com</a> adresine gidin.</p>
            <p>2. <strong>Güvenlik Sekmesi:</strong> Sol menüden <strong>Güvenlik (Security)</strong> kısmına tıklayın.</p>
            <p>3. <strong>2 Adımlı Doğrulama:</strong> Hesabınızda <strong>2 Adımlı Doğrulama</strong>'nın açık olduğundan emin olun (Açık değilse aktifleştirin).</p>
            <p>4. <strong>Uygulama Şifreleri Arayın:</strong> Sayfanın en üstündeki arama kutusuna <strong>"Uygulama şifreleri"</strong> yazıp çıkan sayfaya girin.</p>
            <p>5. <strong>Şifre Oluşturun:</strong> Uygulama adı kısmına <strong>"Cafe POS"</strong> yazıp <strong>Oluştur</strong> butonuna basın.</p>
            <p>6. <strong>16 Haneli Kodu Kopyalayın:</strong> Ekranda beliren 16 haneli kodu (örn: <code className="bg-white px-1.5 py-0.5 rounded border border-amber-300 font-mono font-bold">abcd efgh ijkl mnop</code>) kopyalayın.</p>
            <p>7. <strong>Admin Paneline Kaydedin:</strong> Admin Paneli (<code className="bg-white px-1 py-0.5 rounded">/admin</code>) &gt; Kafe Bilgileri altındaki <strong>"Gmail Uygulama Şifresi"</strong> alanına yapıştırıp kaydedin.</p>
          </div>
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

