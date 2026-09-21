# CAFE SIR - Karekodlu Dijital Menü & Restoran POS / Adisyon Sistemi

CAFE SIR, modern restoranlar, kafeler ve sosyal tesisler için geliştirilmiş, yüksek performanslı **Karekodlu Mobil QR Menü**, **Garson & Kasa POS Terminali**, **Mutfak Takip Ekranı (KDS)** ve **Z-Raporu / Finansal Arşiv** yönetimi sunan uçtan uca dijital restoran çözümüdür.

---

## 🌟 Ana Özellikler

### 📱 1. Müşteri QR Menü (`/`)
- **Lüks & Koyu/Altın Tema:** Mekan renkleri ile tam uyumlu modern görünüm ve karanlık/aydınlık mod desteği.
- **Dinamik Mobil Navbar:** Kategori (`Sıcak Kahveler`, `Tatlılar`, vb.) ve alt filtre (`İmza Lezzet`, `Yoğun`, vb.) çiplerinden oluşan yapışkan gezinme çubuğu.
- **Yatay Satır & Dairesel Görsel Tasarımı:** Sol tarafta ürün bilgisi ve fiyatı, sağ tarafta dairesel altın çerçeveli ürün fotoğrafı.
- **Türkçe Karakter Uyumlu Arama:** Ürün adları, kategoriler ve etiketler (tags) arasında anlık ve akıllı arama.

### 💼 2. Garson & Kasa POS Ekranı (`/pos`)
- **Masa Haritası & Bölüm Yönetimi:** Salon, Bahçe, Teras ve Paket Servis masa takibi.
- **Hızlı Sipariş & Mutfağa Gönder:** Garson bazlı sipariş oluşturma, adisyon notu ekleme ve mutfağa iletme.
- **Sadeleştirilmiş Ödeme Yöntemleri:** `💵 Nakit` ve `💳 Kredi Kartı` üzerinden hızlı hesap kapatma, parçalı ödeme ve otomatik para üstü hesaplama.
- **Masa Taşıma & Birleştirme:** Dolu masaları birleştirme veya başka masaya aktarma.

### 🍳 3. Mutfak Ekranı (KDS)
- Anlık sipariş durum takibi (`Hazırlanıyor` / `Hazır`).
- Masa numarası, garson bilgisi ve özel sipariş notlarını görüntüleme.

### 📊 4. Gün Sonu Z-Raporu & Finansal Arşiv
- Toplam Ciro, Nakit Tahsilat ve Kredi Kartı dağılımı.
- Satılan ürün adetleri ve ciro kırılımları.
- Termal yazıcı uyumlu masa fişi / adisyon ve Z-Raporu yazdır modalı.

### ⚙️ 5. Yönetim Paneli (`/admin`)
- Menü, ürün, kategori ve fiyat yönetimi.
- Resim yükleme ve Cloud/VDS entegrasyonu.
- Garson tanımlamaları ve masa düzenlemeleri.

---

## 🛠️ Teknolojiler

- **Framework:** [Next.js 14](https://nextjs.org/) (App Router)
- **UI & Stil:** React 18, Tailwind CSS, Lucide React Icon Set
- **Veritabanı:** 
  - Standalone Server / VDS API Senkronizasyonu
  - Upstash Redis Rest API Entegrasyonu
  - Otomatik Yerel JSON Fallback (`public/data/pos.json`)

---

## 🚀 Kurulum ve Çalıştırma

### 1. Repoyu Klonlayın ve Bağımlılıkları Yükleyin

```bash
npm install
```

### 2. Ortam Değişkenlerini Ayarlayın (`.env.local`)

Kök dizinde bir `.env.local` dosyası oluşturun:

```env
UPSTASH_REDIS_REST_URL=https://your-upstash-redis-url
UPSTASH_REDIS_REST_TOKEN=your-upstash-redis-token
VDS_DB_URL=http://your-vds-ip:5050
VDS_DB_TOKEN=your-vds-token
```

### 3. Geliştirme Sunucusunu Başlatın

```bash
npm run dev
```

Tarayıcınızda [http://localhost:3000](http://localhost:3000) adresini açarak uygulamaya erişebilirsiniz.

### 4. Canlı (Production) Derleme ve Çalıştırma

```bash
npm run build
npm run start
```

---

## 📂 Proje Yapısı

```
├── app/
│   ├── page.js               # Müşteri QR Menü Ana Sayfası
│   ├── pos/page.js           # POS, Kasa, Mutfak ve Z-Raporu Terminali
│   ├── admin/page.js         # Restoran Yönetim Paneli
│   └── api/                  # POS, Sipariş, Rapor ve Görsel API Endpointleri
├── lib/
│   └── posDb.js              # Üç Kademeli Veritabanı Servisi (VDS -> Redis -> JSON)
├── public/
│   ├── logo.png              # Amblem / Logo
│   └── data/                 # Yedek Veri Deposu (menu.json, pos.json)
└── package.json
```

---

## 📜 Lisans

Bu proje **CAFE SIR** restoran işletmesi özel kullanımı için geliştirilmiştir. All Rights Reserved.
