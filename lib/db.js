import fs from 'fs';
import path from 'path';
import { discordYedekGonder } from './discord.js';
import { vdsMenuOku, vdsMenuYaz } from './vdsClient.js';

const dosyaYolu = path.join(process.cwd(), 'public', 'data', 'menu.json');

let bellekCache = null;
let bellekCacheZaman = 0;
const CACHE_SURESI_MS = 5000; // 5 saniye bellek önbelleği

export async function menuOku() {
  // 1. Hızlı Bellek Önbelleği (0ms)
  if (bellekCache && (Date.now() - bellekCacheZaman < CACHE_SURESI_MS)) {
    return bellekCache;
  }

  // 2. VDS Veritabanı Sunucusu (Birincil Veritabanı)
  try {
    const vdsData = await vdsMenuOku();
    if (vdsData && (vdsData.categories || vdsData.items || vdsData.restaurant)) {
      bellekCache = vdsData;
      bellekCacheZaman = Date.now();
      // Yerel dosyayı arka planda senkronize et
      try {
        fs.writeFileSync(dosyaYolu, JSON.stringify(vdsData, null, 2), 'utf-8');
      } catch (e) {}
      return vdsData;
    }
  } catch (hata) {}

  // 3. Yerel Dosya (Çevrimdışı / Offline Fallback - ~0.2ms)
  try {
    if (fs.existsSync(dosyaYolu)) {
      const icerik = fs.readFileSync(dosyaYolu, 'utf-8');
      const parsing = JSON.parse(icerik);
      if (parsing && (parsing.categories || parsing.items || parsing.restaurant)) {
        bellekCache = parsing;
        bellekCacheZaman = Date.now();
        return parsing;
      }
    }
  } catch (hata) {}

  return bellekCache;
}

export async function menuYaz(yeniVeri) {
  // Anında bellek önbelleğini güncelle
  bellekCache = yeniVeri;
  bellekCacheZaman = Date.now();

  // 1. Yerel Dosyaya Anında Yaz (~1ms)
  try {
    fs.writeFileSync(dosyaYolu, JSON.stringify(yeniVeri, null, 2), 'utf-8');
  } catch (hata) {}

  // 2. VDS Sunucuya Yaz (Birincil Bulut Senkronizasyonu)
  vdsMenuYaz(yeniVeri).catch(() => {});

  // 3. Discord Yedeği & Bildirimi (Arka Plan)
  discordYedekGonder('menu', yeniVeri).catch(() => {});

  return { basarili: true };
}
