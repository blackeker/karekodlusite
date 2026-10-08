import fs from 'fs';
import path from 'path';
import { discordYedekGonder } from './discord.js';
import { vdsPosOku, vdsPosYaz } from './vdsClient.js';

const dosyaYolu = path.join(process.cwd(), 'public', 'data', 'pos.json');

const VARSAYILAN_MASALAR = [
  { id: 's1', name: 'Masa 1', section: 'salon', status: 'empty', total: 0 },
  { id: 's2', name: 'Masa 2', section: 'salon', status: 'empty', total: 0 },
  { id: 's3', name: 'Masa 3', section: 'salon', status: 'empty', total: 0 },
  { id: 's4', name: 'Masa 4', section: 'salon', status: 'empty', total: 0 },
  { id: 's5', name: 'Masa 5', section: 'salon', status: 'empty', total: 0 }
];

const VARSAYILAN_POS = {
  tables: VARSAYILAN_MASALAR,
  orders: {},
  transactions: [],
  z_reports: [],
  waiters: [],
  register: {
    status: 'open',
    openedAt: new Date().toISOString(),
    openingBalance: 0
  }
};

const posVerisiniTemizle = (posData) => {
  if (!posData) return { ...VARSAYILAN_POS };
  const hamMasalar = Array.isArray(posData.tables) && posData.tables.length > 0 ? posData.tables : VARSAYILAN_MASALAR;
  const siraliMasalar = [...hamMasalar].sort((a, b) =>
    (a.name || '').localeCompare(b.name || '', 'tr', { numeric: true, sensitivity: 'base' })
  );
  return {
    tables: siraliMasalar,
    orders: posData.orders && typeof posData.orders === 'object' ? posData.orders : {},
    transactions: Array.isArray(posData.transactions) ? posData.transactions : [],
    z_reports: Array.isArray(posData.z_reports) ? posData.z_reports : [],
    waiters: Array.isArray(posData.waiters) ? posData.waiters : [],
    register: posData.register || {
      status: 'open',
      openedAt: new Date().toISOString(),
      openingBalance: 0
    }
  };
};

let bellekCache = null;
let bellekCacheZaman = 0;
let aktifIstekPromise = null;
const CACHE_SURESI_MS = 3000; // 3 saniye

export async function posOku() {
  if (bellekCache && (Date.now() - bellekCacheZaman < CACHE_SURESI_MS)) {
    return bellekCache;
  }

  if (aktifIstekPromise) {
    return await aktifIstekPromise;
  }

  aktifIstekPromise = (async () => {
    try {
      // 1. VDS Veritabanı Sunucusu (Birincil Bulut POS DB)
      try {
        const vdsData = await vdsPosOku();
        if (vdsData && (vdsData.tables || vdsData.orders || vdsData.waiters)) {
          const temiz = posVerisiniTemizle({ ...VARSAYILAN_POS, ...vdsData });
          bellekCache = temiz;
          bellekCacheZaman = Date.now();
          // Yerel dosyayı arka planda senkronize et
          try {
            fs.writeFileSync(dosyaYolu, JSON.stringify(temiz, null, 2), 'utf-8');
          } catch (e) {}
          return temiz;
        }
      } catch (hata) {}

      // 2. Yerel Dosya (Offline Fallback - ~0.2ms)
      try {
        if (fs.existsSync(dosyaYolu)) {
          const icerik = fs.readFileSync(dosyaYolu, 'utf-8');
          const parsed = JSON.parse(icerik);
          const temiz = posVerisiniTemizle({ ...VARSAYILAN_POS, ...parsed });
          bellekCache = temiz;
          bellekCacheZaman = Date.now();
          return temiz;
        }
      } catch (hata) {}

      return bellekCache || { ...VARSAYILAN_POS };
    } finally {
      aktifIstekPromise = null;
    }
  })();

  return await aktifIstekPromise;
}

export async function posYaz(yeniVeri) {
  const veri = posVerisiniTemizle({ ...VARSAYILAN_POS, ...yeniVeri });
  bellekCache = veri;
  bellekCacheZaman = Date.now();

  // 1. Yerel Dosya (Anında Yaz ~1ms)
  try {
    const klasor = path.dirname(dosyaYolu);
    if (!fs.existsSync(klasor)) {
      fs.mkdirSync(klasor, { recursive: true });
    }
    fs.writeFileSync(dosyaYolu, JSON.stringify(veri, null, 2), 'utf-8');
  } catch (hata) {}

  // 2. VDS Sunucuya Arka Planda Yedekle (Non-blocking Async - 0ms bekleme)
  vdsPosYaz(veri).catch(() => {});

  // 3. Discord Yedeği & Bildirimi (Arka Plan)
  discordYedekGonder('pos', veri).catch(() => {});

  return { basarili: true };
}

