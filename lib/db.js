import fs from 'fs';
import path from 'path';
import { discordYedekGonder } from './discord';
import { vdsMenuOku, vdsMenuYaz } from './vdsClient';

const dosyaYolu = path.join(process.cwd(), 'public', 'data', 'menu.json');

let bellekCache = null;
let bellekCacheZaman = 0;
const CACHE_SURESI_MS = 15000; // 15 saniye

export async function menuOku() {
  // 1. Bellek Önbelleği (0ms)
  if (bellekCache && (Date.now() - bellekCacheZaman < CACHE_SURESI_MS)) {
    return bellekCache;
  }

  // 2. Yerel Dosya (En hızlı local kaynak - ~0.2ms)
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

  // 3. VDS Veritabanı Sunucusu (Birincil Bulut Yedeği - max 500ms)
  try {
    const vdsData = await vdsMenuOku();
    if (vdsData) {
      bellekCache = vdsData;
      bellekCacheZaman = Date.now();
      return vdsData;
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

  // 2. VDS Sunucuya Arka Planda Yedekle (Non-blocking Async - 0ms bekleme)
  vdsMenuYaz(yeniVeri).catch(() => {});

  // 3. Discord Yedeği & Bildirimi (Arka Plan)
  discordYedekGonder('menu', yeniVeri).catch(() => {});

  return { basarili: true };
}

