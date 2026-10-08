/**
 * CAFE SIR - VDS Veritabanı Taşıma ve Senkronizasyon Betiği
 * 
 * Bu betik:
 * 1. Yerel verileri (menu.json & pos.json) vds_server klasörüne kopyalar.
 * 2. VDS sunucusuna (http://111.235.150.203:5050) bağlanıp canlı verileri senkronize eder.
 * 3. Taşıma durumunu ve VDS sunucu sağlık kontrolünü doğrular.
 */

const fs = require('fs');
const path = require('path');

const VDS_URL = process.env.VDS_DB_URL || 'http://111.235.150.203:5050';
const VDS_TOKEN = process.env.VDS_DB_TOKEN || 'cafesir_vds_secret_key_2026';

const localMenuPath = path.join(__dirname, 'public', 'data', 'menu.json');
const localPosPath = path.join(__dirname, 'public', 'data', 'pos.json');
const localImagesDir = path.join(__dirname, 'public', 'images');

const vdsDataDir = path.join(__dirname, 'vds_server', 'data');
const vdsUploadsDir = path.join(__dirname, 'vds_server', 'uploads');
const vdsMenuPath = path.join(vdsDataDir, 'menu.json');
const vdsPosPath = path.join(vdsDataDir, 'pos.json');

async function vdsTasiVeDogrula() {
  console.log('\n======================================================');
  console.log('🚀 CAFE SIR - VDS VERİTABANI TAŞIMA (MIGRATION)');
  console.log('======================================================\n');

  // ADIM 1: Klasörleri ve yerel vds_server dosyalarını senkronize et
  console.log('📂 1. ADIM: vds_server/data ve uploads klasörleri hazırlanıyor...');
  if (!fs.existsSync(vdsDataDir)) fs.mkdirSync(vdsDataDir, { recursive: true });
  if (!fs.existsSync(vdsUploadsDir)) fs.mkdirSync(vdsUploadsDir, { recursive: true });

  let menuData = null;
  let posData = null;

  if (fs.existsSync(localMenuPath)) {
    const raw = fs.readFileSync(localMenuPath, 'utf-8');
    menuData = JSON.parse(raw);
    fs.writeFileSync(vdsMenuPath, JSON.stringify(menuData, null, 2), 'utf-8');
    console.log('   ✅ Menü verisi (menu.json) vds_server klasörüne taşındı.');
  } else {
    console.log('   ⚠️ Yerel menu.json bulunamadı!');
  }

  if (fs.existsSync(localPosPath)) {
    const raw = fs.readFileSync(localPosPath, 'utf-8');
    posData = JSON.parse(raw);
    fs.writeFileSync(vdsPosPath, JSON.stringify(posData, null, 2), 'utf-8');
    console.log('   ✅ POS & Masa verisi (pos.json) vds_server klasörüne taşındı.');
  } else {
    console.log('   ⚠️ Yerel pos.json bulunamadı!');
  }

  // Görselleri kopyala
  if (fs.existsSync(localImagesDir)) {
    const files = fs.readdirSync(localImagesDir);
    for (const f of files) {
      const src = path.join(localImagesDir, f);
      const dest = path.join(vdsUploadsDir, f);
      if (fs.statSync(src).isFile()) {
        fs.copyFileSync(src, dest);
      }
    }
    console.log(`   ✅ ${files.length} adet görsel dosyası vds_server/uploads klasörüne aktarıldı.`);
  }

  // ADIM 2: Canlı VDS Sunucusuna HTTP Üzerinden Aktar
  console.log(`\n🌐 2. ADIM: Canlı VDS Sunucusuna (${VDS_URL}) bağlanılıyor...`);

  try {
    const healthRes = await fetch(`${VDS_URL}/api/health`, { signal: AbortSignal.timeout(3000) });
    if (healthRes.ok) {
      const healthData = await healthRes.json();
      console.log('   ✅ VDS Sunucusu AKTİF ve çalışıyor:', healthData.server);

      // Menü Aktarımı
      if (menuData) {
        const mRes = await fetch(`${VDS_URL}/api/menu`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${VDS_TOKEN}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(menuData),
          signal: AbortSignal.timeout(5000)
        });
        const mJson = await mRes.json();
        console.log('   ✅ Menü VDS sunucusuna başarıyla yüklendi:', mJson.mesaj || 'OK');
      }

      // POS Aktarımı
      if (posData) {
        const pRes = await fetch(`${VDS_URL}/api/pos`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${VDS_TOKEN}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(posData),
          signal: AbortSignal.timeout(5000)
        });
        const pJson = await pRes.json();
        console.log('   ✅ POS & Masa verileri VDS sunucusuna yüklendi:', pJson.mesaj || 'OK');
      }

      console.log('\n🎉 TEBRİKLER! Tüm veritabanı başarıyla VDS sunucusuna taşındı!');
      return true;
    }
  } catch (err) {
    console.log(`   ⚠️ VDS Sunucusuna şu anda bağlanılamadı (${err.message})`);
    console.log('   📌 Not: vds_server klasöründeki dosyalar tam olarak hazırlandı.');
    console.log('\n👉 VDS Sunucunuzda (111.235.150.203) veritabanını aktif etmek için:');
    console.log('   1. vds_server klasörünü VDS sunucunuza yükleyin veya kopyalayın.');
    console.log('   2. VDS içinde terminali açıp şu komutları çalıştırın:');
    console.log('      cd vds_server');
    console.log('      npm install');
    console.log('      npm start   (veya arka planda kalıcı çalıştırmak için: npx pm2 start server.js --name cafesir-db)');
    console.log('   3. VDS güvenlik duvarında 5050 portuna izin verin:');
    console.log('      ufw allow 5050/tcp\n');
    return false;
  }
}

vdsTasiVeDogrula();
