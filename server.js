const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;

// JSON Body Parser Middleware
app.use(express.json({ limit: '10mb' }));

// Static dosyaları public klasöründen sun
app.use(express.static(path.join(__dirname, 'public')));

// Yardımcı Fonksiyon: SHA-256 Hash Alma
function hashSifre(sifre) {
  return crypto.createHash('sha256').update(sifre).digest('hex');
}

// Menü Veri Yolu
const menuDosyaYolu = path.join(__dirname, 'public', 'data', 'menu.json');

// Varsayılan Admin Şifresi Hash'i: "sir1234" -> SHA-256
const VARSAYILAN_SIFRE_HASH = hashSifre('sir1234');

// Menü Verisini Okuma
function menuOku() {
  const veri = fs.readFileSync(menuDosyaYolu, 'utf-8');
  const jsonVeri = JSON.parse(veri);
  if (!jsonVeri.admin) {
    jsonVeri.admin = { sifreHash: VARSAYILAN_SIFRE_HASH };
  }
  return jsonVeri;
}

// Menü Verisini Kaydetme
function menuKaydet(veri) {
  fs.writeFileSync(menuDosyaYolu, JSON.stringify(veri, null, 2), 'utf-8');
}

// GET API: Menü Verisi
app.get('/api/menu', (req, res) => {
  try {
    const veri = menuOku();
    // Güvenlik için admin şifre hash'ini istemciye göndermiyoruz
    const kamuVeri = JSON.parse(JSON.stringify(veri));
    delete kamuVeri.admin;
    res.json(kamuVeri);
  } catch (error) {
    res.status(500).json({ hata: 'Menü okunurken hata oluştu.' });
  }
});

// POST API: Admin Giriş Kontrolü
app.post('/api/login', (req, res) => {
  const { sifre } = req.body;
  if (!sifre) {
    return res.status(400).json({ basarili: false, mesaj: 'Şifre gereklidir.' });
  }

  const veri = menuOku();
  const girilenHash = hashSifre(sifre);

  if (girilenHash === veri.admin.sifreHash) {
    // Basit bir oturum jetonu oluştur
    const jeton = crypto.randomBytes(16).toString('hex');
    res.json({ basarili: true, jeton, mesaj: 'Giriş başarılı.' });
  } else {
    res.status(401).json({ basarili: false, mesaj: 'Hatalı şifre!' });
  }
});

// POST API: Menü Güncelleme (Admin)
app.post('/api/menu/guncelle', (req, res) => {
  const { sifre, yeniVeri, yeniSifre } = req.body;
  
  const veri = menuOku();
  const girilenHash = hashSifre(sifre || '');

  if (girilenHash !== veri.admin.sifreHash) {
    return res.status(403).json({ basarili: false, mesaj: 'Yetkisiz erişim! Geçersiz şifre.' });
  }

  try {
    // Yeni şifre talebi varsa güncelle
    if (yeniSifre && yeniSifre.trim().length >= 4) {
      yeniVeri.admin = { sifreHash: hashSifre(yeniSifre) };
    } else {
      yeniVeri.admin = veri.admin;
    }

    menuKaydet(yeniVeri);
    res.json({ basarili: true, mesaj: 'Menü başarıyla güncellendi ve kaydedildi!' });
  } catch (error) {
    console.error('Menü güncelleme hatası:', error);
    res.status(500).json({ basarili: false, mesaj: 'Sunucu kaydetme hatası.' });
  }
});

// SPA / Admin Yönlendirmesi
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`CAFE SIR Sunucusu ${PORT} portunda aktif! http://localhost:${PORT}`);
});

module.exports = app;
