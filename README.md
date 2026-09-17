# 📱 QR Kodlu Dinamik Restoran Menü Sistemi

QR Kod okutulduğunda açılan, menü verisini JSON dosyasından çeken ve sayfa her yenilendiğinde menüyü / günün önerilerini **rastgele (random)** sunan modern web uygulaması.

## 🚀 Özellikler

- 🎲 **Rastgele Menü & Günün Önerisi:** Sayfa açıldığında "Şansına Ne Çıktı?" kartı ve menü sıralaması rastgele karıştırılır.
- 📱 **Mobil Uyumluluk:** Akıllı telefon ekranlarına göre tasarlanmış hızlı ve şık arayüz.
- 📄 **JSON Tabanlı Veri Yapısı:** `public/data/menu.json` dosyasından kolayca yemek, fiyat, fotoğraf ve açıklama düzenleme.
- 🔍 **Canlı Arama & Kategori Filtreleme:** Müşteriler istediği yemeği anında aratabilir veya kategorilere ayırabilir.
- 🖨️ **Dahili QR Kod Üretici:** Arayüzdeki "QR Kodu" butonuna tıklayarak doğrudan yazdırılabilir masa QR kodunuzu oluşturabilirsiniz.
- ☁️ **Vercel Uyumlu Server.js:** Vercel ve Node.js sunucularında sıfır yapılandırma ile anında canlıya alma.

---

## 🛠️ Yerel Çalıştırma (Local Setup)

1. Bağımlılıkları yükleyin:
   ```bash
   npm install
   ```

2. Sunucuyu başlatın:
   ```bash
   npm start
   ```

3. Tarayıcınızda açın:
   `http://localhost:3000`

---

## 🌐 Vercel Üzerinde Yayınlama

1. [Vercel](https://vercel.com) hesabınıza giriş yapın.
2. Bu repository'i GitHub / GitLab / Bitbucket hesabınıza push edin.
3. Vercel panelinden "Import Project" seçeneğini kullanarak bu projeyi seçin.
4. Vercel otomatik olarak `vercel.json` ve `server.js` dosyasını algılayıp projeyi canlıya alacaktır.
