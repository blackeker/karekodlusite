import fs from 'fs';
import path from 'path';

const dosyaYolu = path.join(process.cwd(), 'public', 'data', 'pos.json');

const vdsUrl = process.env.VDS_DB_URL || 'http://111.235.150.203:5050';
const vdsToken = process.env.VDS_DB_TOKEN || 'cafesir_vds_secret_key_2026';

const vtUrl = process.env.UPSTASH_REDIS_REST_URL;
const vtToken = process.env.UPSTASH_REDIS_REST_TOKEN;

const VARSAYILAN_GARSONLAR = [
  {
    id: 'w_ahmet',
    name: 'Ahmet (Garson)',
    pin: '1234',
    email: 'ahmet@cafesir.com',
    phone: '05551112233',
    active: true,
    createdAt: '2026-09-18T09:00:00.000Z'
  },
  {
    id: 'w_mehmet',
    name: 'Mehmet (Garson)',
    pin: '1234',
    email: 'mehmet@cafesir.com',
    phone: '05552223344',
    active: true,
    createdAt: '2026-09-18T09:00:00.000Z'
  },
  {
    id: 'w_ayse',
    name: 'Ayşe (Garson)',
    pin: '1234',
    email: 'ayse@cafesir.com',
    phone: '05553334455',
    active: true,
    createdAt: '2026-09-18T09:00:00.000Z'
  },
  {
    id: 'w_kasa',
    name: 'Kasa / Yönetim',
    pin: '9999',
    email: 'kasa@cafesir.com',
    phone: '05554445566',
    active: true,
    createdAt: '2026-09-18T09:00:00.000Z'
  }
];

const VARSAYILAN_POS = {
  tables: [],
  orders: {},
  transactions: [],
  z_reports: [],
  waiters: VARSAYILAN_GARSONLAR,
  waiters: [],
  register: {
    status: 'open',
    openedAt: new Date().toISOString(),
    openingBalance: 1000
  }
};

const garsonlariKontrolEt = (posData) => {
  if (!posData.waiters || !Array.isArray(posData.waiters) || posData.waiters.length === 0) {
    posData.waiters = [...VARSAYILAN_GARSONLAR];
  }
  return posData;
};

export async function posOku() {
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
          return garsonlariKontrolEt({ ...VARSAYILAN_POS, ...veri });
          return { ...VARSAYILAN_POS, ...veri, waiters: veri.waiters || [] };
        }
      }
    } catch (hata) {}
  }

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
          return garsonlariKontrolEt({ ...VARSAYILAN_POS, ...parsed });
          return { ...VARSAYILAN_POS, ...parsed, waiters: parsed.waiters || [] };
        }
      }
    } catch (hata) {}
  }

  try {
    if (fs.existsSync(dosyaYolu)) {
      const icerik = fs.readFileSync(dosyaYolu, 'utf-8');
      const parsed = JSON.parse(icerik);
      return garsonlariKontrolEt({ ...VARSAYILAN_POS, ...parsed });
      return { ...VARSAYILAN_POS, ...parsed, waiters: parsed.waiters || [] };
    }
  } catch (hata) {}

  return { ...VARSAYILAN_POS };
}

export async function posYaz(yeniVeri) {
  let vdsKaydedildi = false;
  const veri = garsonlariKontrolEt(yeniVeri);
  const veri = { ...VARSAYILAN_POS, ...yeniVeri, waiters: yeniVeri.waiters || [] };

  if (vdsUrl) {
    try {
      const cev = await fetch(`${vdsUrl}/api/pos`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${vdsToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(veri),
        signal: AbortSignal.timeout(3500)
      });
      if (cev.ok) vdsKaydedildi = true;
    } catch (hata) {}
  }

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
        signal: AbortSignal.timeout(3500)
      });
    } catch (hata) {}
  }

  try {
    const klasor = path.dirname(dosyaYolu);
    if (!fs.existsSync(klasor)) {
      fs.mkdirSync(klasor, { recursive: true });
    }
    fs.writeFileSync(dosyaYolu, JSON.stringify(veri, null, 2), 'utf-8');
  } catch (hata) {}

  return { basarili: true, vdsKaydedildi };
}
