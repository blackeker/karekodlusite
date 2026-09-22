# ☕ CAFE SIR - Karekodlu Menü & Bulut Restoran POS / Garson Sistemi

CAFE SIR; modern restoranlar, kafeler ve sosyal tesisler için geliştirilmiş; **Google Drive Bulut Veritabanı** entegrasyonlu, **Karekodlu Dijital Menü**, **Garson Mobil Sipariş Terminali (PWA)**, **Kasa & Masa POS Sistemi**, **58mm/80mm Termal Fiş Yazdırma** ve **Gün Sonu Z-Raporu** özelliklerini içeren uçtan uca dijital restoran otomasyonudur.

---

## ☁️ Veritabanı Mimarisi & Google Drive Entegrasyonu

Sistem verileri çok katmanlı, kesintisiz çalışan bir hiyerarşiyle yönetilir:

1. **Google Drive Webhook (1. Öncelik - Primary Database):**
   - Google Apps Script Web App üzerinden ücretsiz, limitsiz ve güvenilir bulut depolama.
   - Google Drive içerisinde otomatik oluşturulan `CafeSir_Database` klasöründe iki ana dosya saklanır:
     - `menu.json`: Restoran bilgileri, kategoriler, ürünler, fiyatlar ve yönetici şifre özeti.
     - `pos.json`: Masalar, aktif siparişler/adisyonlar, garsonlar, kasa hareketleri ve Z raporları.
2. **Upstash Redis (2. Öncelik - Hızlı Bulut Yedek):**
   - Bellek içi (in-memory) yedekleme.
3. **Yerel Dosya Sistemi (3. Öncelik - Offline Fallback):**
   - İnternet kesilse bile sistem `public/data/menu.json` ve `public/data/pos.json` üzerinden çalışmaya devam eder.
4. **VDS Sunucu (4. Öncelik - Opsiyonel Harici Sunucu):**
   - VDS kapalıysa sistem asla bekleme yapmaz, doğrudan Google Drive ve yerel depolama kullanılır.

---

## 🌟 Sistem Modülleri ve Sayfalar

| Sayfa / Rota | Açıklama |
| :--- | :--- |
| **`/`** | **Müşteri QR Menü**: Mobil uyumlu, altın & antrasit temalı, kategori ve etiket filtreli, Türkçe karakter destekli anlık aramalı dijital menü. |
| **`/pos`** | **Kasa / POS Terminali**: Masa haritası (Salon, Bahçe, Teras), masa açma/taşıma/birleştirme, adisyon düzenleme, nakit/kart/veresiye tahsilat, 58mm/80mm termal fiş çıktısı, kasa açılış/kapanış. |
| **`/garson`** | **Garson Mobil Terminali (PWA)**: PIN ile personel girişi, masa bazlı hızlı sipariş girişi, mutfağa gönderme, kalem iptal / ikram / not düzenleme, masa hesap kontrolü. |
| **`/admin`** | **Yönetim Paneli**: Menü, kategori, ürün ekleme/düzenleme/silme, ürün görseli yükleme, garson oluşturma / PIN tanımlama, masa düzeni yönetimi. |

---

## 🔌 API Endpoint Referansı (Tüm Endpointler)

### 1. Menü & Restoran Bilgisi (`/api/menu`)

#### `GET /api/menu`
Google Drive üzerinden menü, kategori, ürün ve restoran ayarlarını getirir.
- **Başarılı Yanıt (200 OK):**
```json
{
  "restaurant": {
    "name": "CAFE SIR",
    "slogan": "Özel Kahve Deneyimi",
    "phone": "0555 123 45 67",
    "address": "İstanbul, Türkiye"
  },
  "categories": [
    { "id": "kahveler", "name": "Sıcak Kahveler", "icon": "Coffee", "order": 1 }
  ],
  "items": [
    {
      "id": 1,
      "name": "Espresso Sır Spesiyal",
      "price": 65,
      "category": "kahveler",
      "description": "Özel harman çekirdekler",
      "image": "/uploads/espresso.jpg",
      "tags": ["İmza Lezzet", "Yoğun"],
      "available": true
    }
  ]
}
```

#### `POST /api/menu`
Menü, ürün veya kategori güncellemelerini Google Drive ve yerel depolamaya yazar.
- **İstek Gövdesi (Body):**
```json
{
  "restaurant": { "name": "CAFE SIR", "phone": "0555 123 45 67" },
  "categories": [...],
  "items": [...]
}
```
- **Yanıt (200 OK):**
```json
{ "basarili": true, "mesaj": "Menü başarıyla kaydedildi" }
```

---

### 2. Yönetici Girişi (`/api/login`)

#### `POST /api/login`
Yönetici paneli girişini doğrular (Varsayılan şifre: `sir1234` veya panelden değiştirilen şifre).
- **İstek Gövdesi (Body):**
```json
{
  "sifre": "sir1234"
}
```
- **Yanıt (200 OK):**
```json
{ "basarili": true, "mesaj": "Giriş başarılı" }
```
- **Hatalı Yanıt (401 Unauthorized):**
```json
{ "basarili": false, "mesaj": "Hatalı şifre" }
```

---

### 3. Masalar ve Masa İşlemleri (`/api/pos/tables`)

#### `GET /api/pos/tables`
Tüm masaları, masaların doluluk durumlarını, toplam tutarlarını ve aktif adisyonları getirir.
- **Yanıt (200 OK):**
```json
{
  "basarili": true,
  "tables": [
    { "id": "s1", "name": "Masa 1", "section": "salon", "status": "occupied", "total": 240 },
    { "id": "s2", "name": "Masa 2", "section": "salon", "status": "empty", "total": 0 }
  ],
  "orders": {
    "s1": { "id": "ord_1789", "tableId": "s1", "subtotal": 240, "total": 240, "items": [...] }
  },
  "register": { "status": "open", "openingBalance": 0 }
}
```

#### `POST /api/pos/tables`
Masa ekleme, silme, düzenleme, taşıma ve birleştirme işlemleri.

- **Masa Taşıma veya Birleştirme (`tasima`):**
```json
{
  "islem": "tasima",
  "kaynakMasaId": "s1",
  "hedefMasaId": "s2"
}
```
*(Hedef masa doluysa adisyonlar otomatik birleştirilir; boşsa masa taşınır).*

- **Yeni Masa Ekleme (`yeni_masa`):**
```json
{
  "islem": "yeni_masa",
  "yeniMasa": { "name": "Bahçe 6", "section": "bahce" }
}
```

- **Masa Silme (`masa_sil`):**
```json
{
  "islem": "masa_sil",
  "masaId": "s5"
}
```
*(Aktif adisyonu olan masa güvenlik gereği silinemez).*

- **Masa Düzenleme (`masa_duzenle`):**
```json
{
  "islem": "masa_duzenle",
  "duzenlenenMasa": { "id": "s1", "name": "VIP Masa 1", "section": "salon" }
}
```

---

### 4. Siparişler ve Adisyon Yönetimi (`/api/pos/orders`)

#### `POST /api/pos/orders`

- **Sipariş Kaydet / Mutfağa Gönder (`siparis_kaydet`):**
```json
{
  "islem": "siparis_kaydet",
  "tableId": "s1",
  "waiterName": "Ahmet",
  "notes": "Kahveler az şekerli olsun",
  "items": [
    { "id": 1, "name": "Espresso Sır Spesiyal", "price": 65, "quantity": 2, "category": "kahveler", "note": "Az şekerli" }
  ]
}
```

- **Kalem Durumu Değiştirme (`kalem_durum`):**
```json
{
  "islem": "kalem_durum",
  "tableId": "s1",
  "itemId": "item_178972_abc",
  "status": "ready"
}
```
*(Durumlar: `preparing`, `ready`, `served`)*

- **Ürün / Kalem İptali (`urun_iptal`):**
  *Tam iptal veya kısmi adet iptali (Örn: 3 adet lattedan 1 tanesini iptal etme).*
```json
{
  "islem": "urun_iptal",
  "tableId": "s1",
  "itemId": "item_178972_abc",
  "cancelReason": "Müşteri vazgeçti",
  "cancelQuantity": 1
}
```

- **Ürün İkramı (`urun_ikram`):**
  *Seçili kalemi ikram olarak işaretler (Fiyatı 0 ₺ yapar ve adisyon toplamını günceller).*
```json
{
  "islem": "urun_ikram",
  "tableId": "s1",
  "itemId": "item_178972_abc"
}
```

- **Kalem Notu Güncelleme (`kalem_not_guncelle`):**
```json
{
  "islem": "kalem_not_guncelle",
  "tableId": "s1",
  "itemId": "item_178972_abc",
  "newNote": "Soya sütü ile yapılsın"
}
```

- **Komple Masa / Adisyon İptali (`masa_iptal`):**
```json
{
  "islem": "masa_iptal",
  "tableId": "s1",
  "cancelReason": "Müşteri masadan kalktı"
}
```

---

### 5. Kasa Tahsilatı & Hesap Kapatma (`/api/pos/checkout`)

#### `POST /api/pos/checkout`

- **Hesap Kapatma / Ödeme Alma (`odeme_al`):**
```json
{
  "islem": "odeme_al",
  "tableId": "s1",
  "paymentType": "nakit",
  "amountPaid": 200,
  "discountAmount": 20,
  "discountNote": "Öğrenci indirimi",
  "customerName": "Ali Bey"
}
```
*(Ödeme tipleri: `nakit`, `kredi_karti`, `yemek_karti`, `veresiye`). Otomatik olarak para üstü hesaplanır, adisyon arşive (`transactions`) aktarılır ve masa boş duruma getirilir.*

- **Kasa Durumu Güncelleme (`kasa_durum`):**
```json
{
  "islem": "kasa_durum",
  "status": "open",
  "openingBalance": 1000
}
```

---

### 6. Raporlar & Z Raporu Arşivi (`/api/pos/reports`)

#### `GET /api/pos/reports?tarih=YYYY-MM-DD`
Belirtilen güne (veya bugüne) ait finansal ciro dağılımını, satılan ürün adetlerini ve kapatılan Z raporlarını döndürür.
- **Yanıt (200 OK):**
```json
{
  "basarili": true,
  "rapor": {
    "tarih": "2026-09-22",
    "toplamCiro": 3450,
    "nakitToplam": 1850,
    "kartToplam": 1600,
    "yemekKartiToplam": 0,
    "veresiyeToplam": 0,
    "toplamIndirim": 50,
    "islemSayisi": 14,
    "urunDetaylari": [
      { "name": "Espresso Sır Spesiyal", "count": 18, "amount": 1170 },
      { "name": "Caffe Latte", "count": 12, "amount": 1020 }
    ],
    "z_reports": [...],
    "transactions": [...]
  }
}
```

#### `POST /api/pos/reports`
Gün sonu Z Raporunu kapatır ve sistem arşivine mühürler.
- **İstek Gövdesi (Body):**
```json
{
  "islem": "z_raporu_kapat",
  "note": "Gün sonu sorunsuz tamamlandı"
}
```

---

### 7. Garson & Personel Yönetimi (`/api/pos/waiters`)

#### `GET /api/pos/waiters`
Google Drive'da kayıtlı olan aktif garsonları listeler.
- **Yanıt (200 OK):**
```json
{
  "basarili": true,
  "waiters": [
    {
      "id": "w_1789721",
      "name": "Can Yılmaz",
      "pin": "1234",
      "email": "can@cafesir.com",
      "phone": "0555 111 22 33",
      "active": true,
      "createdAt": "2026-09-22T10:00:00.000Z"
    }
  ]
}
```

#### `POST /api/pos/waiters`

- **Garson PIN ile Giriş (`garson_login`):**
```json
{
  "islem": "garson_login",
  "waiterId": "w_1789721",
  "pin": "1234"
}
```

- **Yeni Garson Ekleme (`garson_ekle`):**
```json
{
  "islem": "garson_ekle",
  "waiter": {
    "name": "Zeynep Kaya",
    "pin": "5678",
    "email": "zeynep@cafesir.com",
    "phone": "0555 222 33 44"
  }
}
```

- **Garson Bilgisi Düzenleme (`garson_duzenle`):**
```json
{
  "islem": "garson_duzenle",
  "waiter": {
    "id": "w_1789721",
    "name": "Can Yılmaz (Kıdemli)",
    "pin": "9988",
    "active": true
  }
}
```

- **Garson Silme (`garson_sil`):**
```json
{
  "islem": "garson_sil",
  "waiterId": "w_1789721"
}
```

- **Garson PIN Değiştirme (`pin_degistir`):**
```json
{
  "islem": "pin_degistir",
  "waiterId": "w_1789721",
  "oldPin": "1234",
  "newPin": "4321"
}
```

---

### 8. Görsel Yükleme & Yönetim (`/api/upload` & `/api/images`)

#### `POST /api/upload`
Ürün fotoğraflarını yükler (`multipart/form-data`).
- **Form Data:** `file: <ImageFile>`
- **Yanıt (200 OK):**
```json
{ "basarili": true, "url": "/uploads/178972_kahve.jpg" }
```

#### `GET /api/images`
Yüklenmiş tüm ürün görsellerini listeler.

#### `DELETE /api/images`
- **İstek Gövdesi:** `{ "filename": "178972_kahve.jpg" }`

---

## 🖨️ Termal Yazıcı Fiş Çıktısı (ESC/POS 58mm / 80mm)

Sistem, harici bir sürücü veya ara sunucuya ihtiyaç duymadan doğrudan tarayıcı üzerinden standart USB/Bluetooth termal rulo yazıcılara baskı alabilir:

1. **58mm ve 80mm Genişlik Desteği:** Fiş önizleme modalında tek tıkla rulo genişliği seçilebilir.
2. **İki Farklı Fiş Modu:**
   - **Masa Hesap Fişi:** Müşteriye sunulan; ara toplam, indirim, KDV (%10 ve %20) dağılımı, garson adı, tarih ve masa adını içeren resmi adisyon.
   - **Mutfak / Bar Sipariş Fişi:** Aşçı ve baristaya özel; sadece hazırlanacak ürünleri, adetleri ve özel sipariş notlarını içeren operasyon fişi.
3. **Temiz Baskı CSS'i:** `@media print` kuralları ile yazdırma esnasında butonlar, sepetler ve arka plan gizlenir; sıfır kenar boşluğu ile termal kağıda tam oturur.

---

## 📱 PWA (Progressive Web App) Mobil Desteği

`/pos` ve `/garson` ekranları **PWA** olarak yapılandırılmıştır:
- **Ana Ekrana Ekleme:** iOS (Safari) ve Android (Chrome) cihazlarda tek dokunuşla tam ekran uygulama olarak yüklenir.
- **Hızlı Erişim Kısayolları (Shortcuts):** Uygulama simgesine uzun basıldığında doğrudan `Kasa POS`, `Garson Terminali` veya `QR Menü` açılabilir.
- **Service Worker (`public/sw.js`):** Statik varlıkları önbelleğe alarak anında açılış hızı sağlar; ağ bağlantısı koptuğunda yerel veriden beslenir.

---

## ⚙️ Google Drive Apps Script Kurulum Kodu

Google Drive'ın veritabanı olarak çalışmasını sağlayan Google Apps Script kodudur:

```javascript
const FOLDER_NAME = 'CafeSir_Database';

function getOrCreateFolder() {
  const folders = DriveApp.getFoldersByName(FOLDER_NAME);
  if (folders.hasNext()) return folders.next();
  return DriveApp.createFolder(FOLDER_NAME);
}

function doGet(e) {
  try {
    const type = (e && e.parameter && e.parameter.type) || 'menu';
    const folder = getOrCreateFolder();
    const fileName = type === 'pos' ? 'pos.json' : 'menu.json';
    const files = folder.getFilesByName(fileName);
    
    if (files.hasNext()) {
      const file = files.next();
      const content = file.getBlob().getDataAsString();
      return ContentService.createTextOutput(content)
        .setMimeType(ContentService.MimeType.JSON);
    } else {
      return ContentService.createTextOutput(JSON.stringify({ error: 'Dosya bulunamadı' }))
        .setMimeType(ContentService.MimeType.JSON);
    }
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doPost(e) {
  try {
    const json = JSON.parse(e.postData.contents);
    const type = json.type || 'menu';
    const data = json.data;
    const folder = getOrCreateFolder();
    const fileName = type === 'pos' ? 'pos.json' : 'menu.json';
    const files = folder.getFilesByName(fileName);
    
    let file;
    if (files.hasNext()) {
      file = files.next();
      file.setContent(JSON.stringify(data, null, 2));
    } else {
      file = folder.createFile(fileName, JSON.stringify(data, null, 2), MimeType.PLAIN_TEXT);
    }
    
    return ContentService.createTextOutput(JSON.stringify({ basarili: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ basarili: false, error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
```

---

## 🛠️ Kurulum ve Ortam Değişkenleri (`.env.local`)

`.env.local` dosyanızda aşağıdaki değişkenler yer almalıdır:

```env
# 1. Google Drive Webhook URL (Birincil Bulut Depolama)
GOOGLE_DRIVE_WEBHOOK_URL=https://script.google.com/macros/s/AKfycbyjIwSF6O0YxDoYY53XLSHs3wPy99QmN_h5-WS5pHuMmC7VOa-Po9ueh3otYlrLJwKP/exec

# 2. Upstash Redis (Yedek Bulut Depolama - Opsiyonel)
UPSTASH_REDIS_REST_URL=https://upstash-eu-central-1.upstash.io
UPSTASH_REDIS_REST_TOKEN=your-token

# 3. VDS API (Opsiyonel / Eski Sunucu)
VDS_DB_URL=http://111.235.150.203:5050
VDS_DB_TOKEN=cafesir_vds_secret_key_2026
```

### Projeyi Başlatma

```bash
# Bağımlılıkları yükleyin
npm install

# Geliştirme ortamında çalıştırın
npm run dev

# Canlı (Production) derlemesi alın ve başlatın
npm run build
npm run start
```
