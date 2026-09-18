import fs from 'fs';
import path from 'path';

const dosyaYolu = path.join(process.cwd(), 'public', 'data', 'pos.json');

const vdsUrl = process.env.VDS_DB_URL || 'http://111.235.150.203:5050';
const vdsToken = process.env.VDS_DB_TOKEN || 'cafesir_vds_secret_key_2026';

const vtUrl = process.env.UPSTASH_REDIS_REST_URL;
const vtToken = process.env.UPSTASH_REDIS_REST_TOKEN;

const VARSAYILAN_POS = {
  tables: [],
  orders: {},
  transactions: [],
  z_reports: [],
  waiters: [],
  register: {
    status: 'open',
    openedAt: new Date().toISOString(),
    openingBalance: 1000
  }
};

export async function posOku() {
  // 1. VDS Veritabanından Oku
  if (vdsUrl) {
    try {
      const cev = await fetch(`${vdsUrl}/api/pos`, {
        headers: { Authorization: `Bearer ${vdsToken}` },
        cache: 'no-store',
        signal: AbortSignal.timeout(3500)
      });
      if (cev.ok) {
        const veri = await cev.json();
        if (veri && !veri.error) {
          return { ...VARSAYILAN_POS, ...veri };
        }
      }
    } catch (hata) {}
  }

  // 2. Upstash Redis Fallback
  if (vtUrl && vtToken) {
    try {
      const cev = await fetch(`${vtUrl}/get/cafesir_pos`, {
        headers: { Authorization: `Bearer ${vtToken}` },
        cache: 'no-store',
        signal: AbortSignal.timeout(3500)
      });
      if (cev.ok) {
        const veri = await cev.json();
        if (veri.result) {
          const parsed = typeof veri.result === 'string' ? JSON.parse(veri.result) : veri.result;
          return { ...VARSAYILAN_POS, ...parsed };
        }
      }
    } catch (hata) {}
  }

  // 3. Yerel Dosya Fallback
  try {
    if (fs.existsSync(dosyaYolu)) {
      const icerik = fs.readFileSync(dosyaYolu, 'utf-8');
      const parsed = JSON.parse(icerik);
      return { ...VARSAYILAN_POS, ...parsed };
    }
  } catch (hata) {}

  return VARSAYILAN_POS;
}

export async function posYaz(yeniVeri) {
  let vdsKaydedildi = false;

  // 1. VDS Veritabanına Yaz
  if (vdsUrl) {
    try {
      const cev = await fetch(`${vdsUrl}/api/pos`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${vdsToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(yeniVeri),
        signal: AbortSignal.timeout(3500)
      });
      if (cev.ok) vdsKaydedildi = true;
    } catch (hata) {}
  }

  // 2. Redis Yedek
  if (vtUrl && vtToken) {
    try {
      const metin = JSON.stringify(yeniVeri);
      await fetch(`${vtUrl}/set/cafesir_pos`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${vtToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([metin]),
        signal: AbortSignal.timeout(3500)
      });
    } catch (hata) {}
  }

  // 3. Yerel Dosya Yedek
  try {
    const klasor = path.dirname(dosyaYolu);
    if (!fs.existsSync(klasor)) {
      fs.mkdirSync(klasor, { recursive: true });
    }
    fs.writeFileSync(dosyaYolu, JSON.stringify(yeniVeri, null, 2), 'utf-8');
  } catch (hata) {}

  return { basarili: true, vdsKaydedildi };
}
