# ☕ CAFE SIR - Kısa Kullanım Rehberi

Sisteminizi kullanmaya başlamak çok kolay. Siteniz ihtiyacınıza göre 4 ana ekrandan oluşmaktadır:

### 1. 📱 Müşteri Menüsü (Ana Sayfa)
- Müşterilerinizin masadaki karekodu okutarak menüyü incelediği yerdir.
- **Gizli Giriş:** Müşteri menüsündeyken sol üstteki "CAFE SIR" logosuna ard arda **3 kez** tıklayarak anında Yönetim Paneli'ne geçiş yapabilirsiniz.

### 2. ⚙️ Yönetim Paneli (`/admin`)
- **Şifre:** Varsayılan şifreniz `sir1234`'tür.
- Tüm kontrolün sizde olduğu sayfadır.
- Menüye yeni yemek/içecek ekleyebilir, fiyatları değiştirebilir, fotoğraf yükleyebilirsiniz.
- Sisteme yeni masalar ekleyebilir ve garsonlarınızın sisteme girebilmesi için onlara PIN kodları tanımlayabilirsiniz.
- İşletme adınızı, adresinizi ve yönetici şifrenizi buradan güncelleyebilirsiniz.

### 3. 💻 Kasa Ekranı (`/pos`)
- Kasiyerin masaları takip edip ödeme aldığı ekrandır.
- Masaların üzerine tıklayıp sipariş ekleyebilir, adisyon çıkarabilirsiniz.
- Hesap alırken "Nakit" veya "Kredi Kartı" seçerek tahsilatı tamamlar ve fiş yazdırabilirsiniz.
- Gün sonunda **"Z-Raporu"** butonuna basarak kasanızı kapatıp günlük hasılatı arşivleyebilirsiniz.

### 4. 🏃‍♂️ Garson Ekranı (`/garson`)
- Garsonlarınızın sipariş almak için kullanacağı sayfadır.
- Yönetim panelinde her garsona verdiğiniz **4 haneli PIN** koduyla girerler.
- Masayı seçip, ürünleri işaretleyerek tek tıkla siparişi mutfağa veya kasaya gönderirler.

---

💡 **Küçük Bir İpucu:** Garson ve Kasa ekranlarına cep telefonu veya tabletinizden girip, tarayıcınızdan (Chrome/Safari) **"Ana Ekrana Ekle"** derseniz, tıpkı bir mobil uygulama gibi tam ekran kullanabilirsiniz.

---

## 🔄 Sistem Nasıl İşler? (Günlük İş Akışı)

Kafedeki günlük işleyişin sistem üzerinden adımları şöyledir:

1. **Menüye Bakış:** Müşteri masaya oturur, kamerasını masadaki karekoda okutur ve açılan şık ekranda menüyü, fiyatları inceler. *(Müşteri direkt telefondan sipariş veremez, bu sadece dijital bir menüdür).*
2. **Siparişin Alınması:** Garson masaya gider. Kendi telefonunda açık olan **Garson Ekranı**'ndan (`/garson`) ilgili masayı seçer. Müşterinin istediklerini işaretler, gerekirse "Az şekerli" gibi notlar ekler ve **Gönder**'e basar.
3. **Kasaya Düşmesi:** Garsonun telefondan gönderdiği sipariş anında kasadaki bilgisayarda (`/pos`) o masanın içine yansır.
4. **Hesabın Ödenmesi:** Müşteri kalkarken hesap istediğinde, kasiyer kendi ekranından o masaya tıklar. Hesabı "Nakit" veya "Kredi Kartı" olarak tahsil edip kapatır. Masa tekrar "Boş" (yeşil) renge döner.
5. **Günün Kapatılması (Z-Raporu):** Gece mekan kapanırken kasiyer "Z-Raporu Al" butonuna basar. Sistem o gün ne kadar satış yapıldığını raporlar ve günü kapatarak yarın için her şeyi sıfırlar.
