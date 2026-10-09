import { discordYedekGonder } from './discord.js';
import { vdsPosOku, vdsPosYaz } from './vdsClient.js';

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
const CACHE_SURESI_MS = 2000; // 2 saniye anlık önbellek

export async function posOku() {
  if (bellekCache && (Date.now() - bellekCacheZaman < CACHE_SURESI_MS)) {
    return bellekCache;
  }

  try {
    const vdsData = await vdsPosOku();
    if (vdsData && (vdsData.tables || vdsData.orders || vdsData.waiters)) {
      const temiz = posVerisiniTemizle({ ...VARSAYILAN_POS, ...vdsData });
      bellekCache = temiz;
      bellekCacheZaman = Date.now();
      return temiz;
    }
  } catch (hata) {
    console.error('[POS] VDS POS okuma hatası:', hata);
  }

  return bellekCache || { ...VARSAYILAN_POS };
}

export async function posYaz(yeniVeri) {
  const veri = posVerisiniTemizle({ ...VARSAYILAN_POS, ...yeniVeri });

  // 1. Doğrudan Canlı VDS Sunucusuna Yaz ve Yanıtı Bekle
  try {
    const basarili = await vdsPosYaz(veri);
    if (basarili) {
      bellekCache = veri;
      bellekCacheZaman = Date.now();
    }
  } catch (hata) {
    console.error('[POS] VDS POS yazma hatası:', hata);
  }

  // 2. Discord Yedeği & Bildirimi
  discordYedekGonder('pos', veri).catch(() => {});

  return { basarili: true };
}
