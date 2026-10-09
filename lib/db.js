import { discordYedekGonder } from './discord.js';
import { vdsMenuOku, vdsMenuYaz } from './vdsClient.js';

let bellekCache = null;
let bellekCacheZaman = 0;
const CACHE_SURESI_MS = 2500; // 2.5 saniye anlık önbellek

export async function menuOku() {
  // 1. Çok kısa süreli bellek önbelleği (aynı saniyede gelen mükerrer istekleri hızlandırmak için)
  if (bellekCache && (Date.now() - bellekCacheZaman < CACHE_SURESI_MS)) {
    return bellekCache;
  }

  // 2. Doğrudan Canlı VDS Veritabanından Oku (Tek Yetkili Veritabanı)
  try {
    const vdsData = await vdsMenuOku();
    if (vdsData && (vdsData.categories || vdsData.items || vdsData.restaurant)) {
      bellekCache = vdsData;
      bellekCacheZaman = Date.now();
      return vdsData;
    }
  } catch (hata) {
    console.error('[DB] VDS Menü okuma hatası:', hata);
  }

  // VDS anlık yanıt vermezse eldeki son RAM verisini döndür
  return bellekCache;
}

export async function menuYaz(yeniVeri) {
  // 1. Doğrudan Canlı VDS Veritabanına Yaz ve Yanıtı Bekle
  try {
    const basarili = await vdsMenuYaz(yeniVeri);
    if (basarili) {
      bellekCache = yeniVeri;
      bellekCacheZaman = Date.now();
    }
  } catch (hata) {
    console.error('[DB] VDS Menü yazma hatası:', hata);
  }

  // 2. Discord Yedeği & Bildirimi (Arka Plan)
  discordYedekGonder('menu', yeniVeri).catch(() => {});

  return { basarili: true };
}
