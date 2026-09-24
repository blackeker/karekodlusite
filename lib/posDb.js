import fs from 'fs';
import path from 'path';

const dosyaYolu = path.join(process.cwd(), 'public', 'data', 'pos.json');

const gdriveWebhookUrl = process.env.GOOGLE_DRIVE_WEBHOOK_URL;
const vtUrl = process.env.UPSTASH_REDIS_REST_URL;
const vtToken = process.env.UPSTASH_REDIS_REST_TOKEN;
const vdsUrl = process.env.VDS_DB_URL;
const vdsToken = process.env.VDS_DB_TOKEN;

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
  const basla = Date.now();

  if (bellekCache && (Date.now() - bellekCacheZaman < CACHE_SURESI_MS)) {
    console.log(`[POS-DB] CACHE'den aninda getirildi (${Date.now() - basla}ms)`);
    return bellekCache;
  }

  // Eger arka planda surmekte olan bir istek varsa, yeni istek atma! Onun bitmesini bekle (Deduplication)
  if (aktifIstekPromise) {
    console.log(`[POS-DB] Devam eden istek bekleniyor (Deduplicated)...`);
    return await aktifIstekPromise;
  }

  aktifIstekPromise = (async () => {
    try {
      // 1. Google Drive Webhook (Birincil Bulut Depolama)
      if (gdriveWebhookUrl) {
        try {
          console.log(`[POS-DB] Google Drive'a istek atiliyor...`);
          const driveBasla = Date.now();
          const cev = await fetch(`${gdriveWebhookUrl}?type=pos`, {
            cache: 'no-store',
            redirect: 'follow',
            signal: AbortSignal.timeout(12000) // Timeout 6s -> 12s yapildi (Cold start ve yavas baglanti toleransi)
          });
          console.log(`[POS-DB] Google Drive cevap verdi: ${cev.status} (${Date.now() - driveBasla}ms)`);
          if (cev.ok) {
            const veri = await cev.json();
            if (veri && !veri.error && (veri.tables || veri.orders || veri.transactions || veri.waiters)) {
              const temiz = posVerisiniTemizle({ ...VARSAYILAN_POS, ...veri });
              bellekCache = temiz;
              bellekCacheZaman = Date.now();
              console.log(`[POS-DB] posOku TAMAMLANDI (${Date.now() - basla}ms Toplam)`);
              return temiz;
            }
          }
        } catch (hata) {
          console.log(`[POS-DB] Google Drive hatasi: ${hata.message}`);
        }
      }

      // 2. Upstash Redis Fallback
      if (vtUrl && vtToken) {
        try {
          const cev = await fetch(`${vtUrl}/get/cafesir_pos`, {
            headers: { Authorization: `Bearer ${vtToken}` },
            cache: 'no-store',
            signal: AbortSignal.timeout(3000)
          });
          if (cev.ok) {
            const veri = await cev.json();
            if (veri.result) {
              const parsed = typeof veri.result === 'string' ? JSON.parse(veri.result) : veri.result;
              const temiz = posVerisiniTemizle({ ...VARSAYILAN_POS, ...parsed });
              bellekCache = temiz;
              bellekCacheZaman = Date.now();
              return temiz;
            }
          }
        } catch (hata) {}
      }

      // 3. Yerel Dosya Fallback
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

      // 4. VDS Sunucu Fallback
      if (vdsUrl) {
        try {
          const cev = await fetch(`${vdsUrl}/api/pos`, {
            headers: { Authorization: `Bearer ${vdsToken}` },
            cache: 'no-store',
            signal: AbortSignal.timeout(2000)
          });
          if (cev.ok) {
            const veri = await cev.json();
            if (veri && !veri.error) {
              const temiz = posVerisiniTemizle({ ...VARSAYILAN_POS, ...veri });
              bellekCache = temiz;
              bellekCacheZaman = Date.now();
              return temiz;
            }
          }
        } catch (hata) {}
      }

      return { ...VARSAYILAN_POS };
    } finally {
      aktifIstekPromise = null;
    }
  })();

  return await aktifIstekPromise;
}

export async function posYaz(yeniVeri) {
  let gdriveKaydedildi = false;
  let redisKaydedildi = false;
  const veri = posVerisiniTemizle({ ...VARSAYILAN_POS, ...yeniVeri });
  bellekCache = veri;
  bellekCacheZaman = Date.now();

  // 1. Google Drive Webhook (Birincil Bulut Depolama)
  if (gdriveWebhookUrl) {
    try {
      const cev = await fetch(gdriveWebhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({ type: 'pos', data: veri }),
        redirect: 'follow',
        signal: AbortSignal.timeout(10000)
      });
      if (cev.ok) gdriveKaydedildi = true;
    } catch (hata) {}
  }

  // 2. Redis Yedek
  if (vtUrl && vtToken) {
    try {
      const metin = JSON.stringify(veri);
      await fetch(`${vtUrl}/set/cafesir_pos`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${vtToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([metin]),
        signal: AbortSignal.timeout(2500)
      });
      redisKaydedildi = true;
    } catch (hata) {}
  }

  // 3. Yerel Dosya Yedek
  try {
    const klasor = path.dirname(dosyaYolu);
    if (!fs.existsSync(klasor)) {
      fs.mkdirSync(klasor, { recursive: true });
    }
    fs.writeFileSync(dosyaYolu, JSON.stringify(veri, null, 2), 'utf-8');
  } catch (hata) {}

  // 4. VDS Sunucu (Opsiyonel)
  if (vdsUrl) {
    try {
      fetch(`${vdsUrl}/api/pos`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${vdsToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(veri),
        signal: AbortSignal.timeout(1500)
      }).catch(() => {});
    } catch (hata) {}
  }

  return { basarili: true, gdriveKaydedildi, redisKaydedildi };
}
