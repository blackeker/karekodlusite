import fs from 'fs';
import path from 'path';

const dosyaYolu = path.join(process.cwd(), 'public', 'data', 'pos.json');

const vdsUrl = process.env.VDS_DB_URL || 'http://111.235.150.203:5050';
const vdsToken = process.env.VDS_DB_TOKEN || 'cafesir_vds_secret_key_2026';

const vtUrl = process.env.UPSTASH_REDIS_REST_URL;
const vtToken = process.env.UPSTASH_REDIS_REST_TOKEN;

const VARSAYILAN_POS = {
  tables: [
    { id: 's1', name: 'Masa 1', section: 'salon', status: 'empty', total: 0 },
    { id: 's2', name: 'Masa 2', section: 'salon', status: 'empty', total: 0 },
    { id: 's3', name: 'Masa 3', section: 'salon', status: 'empty', total: 0 },
    { id: 's4', name: 'Masa 4', section: 'salon', status: 'empty', total: 0 },
    { id: 's5', name: 'Masa 5', section: 'salon', status: 'empty', total: 0 },
    { id: 'b1', name: 'Bahçe 1', section: 'bahce', status: 'empty', total: 0 },
    { id: 'b2', name: 'Bahçe 2', section: 'bahce', status: 'empty', total: 0 },
    { id: 'b3', name: 'Bahçe 3', section: 'bahce', status: 'empty', total: 0 },
    { id: 'b4', name: 'Bahçe 4', section: 'bahce', status: 'empty', total: 0 },
    { id: 't1', name: 'Teras 1', section: 'teras', status: 'empty', total: 0 },
    { id: 't2', name: 'Teras 2', section: 'teras', status: 'empty', total: 0 },
    { id: 'p1', name: 'Paket 1', section: 'paket', status: 'empty', total: 0 }
  ],
  orders: {},
  transactions: [],
  z_reports: [],
  waiters: [
    { id: 'w1', name: 'Ahmet (Garson)', pin: '1234', phone: '05550000001', active: true },
    { id: 'w2', name: 'Mehmet (Garson)', pin: '5678', phone: '05550000002', active: true },
    { id: 'w3', name: 'Ayşe (Garson)', pin: '0000', phone: '05550000003', active: true },
    { id: 'w4', name: 'Kasa / Yönetim', pin: '9999', phone: '', active: true }
  ],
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
  let vtKaydedildi = false;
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
      });
      if (cev.ok) vdsKaydedildi = true;
    } catch (hata) {}
  }

  // 2. Redis Yedek
  if (vtUrl && vtToken) {
    try {
      const metin = JSON.stringify(yeniVeri);
      const cev = await fetch(`${vtUrl}/set/cafesir_pos`, {
      await fetch(`${vtUrl}/set/cafesir_pos`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${vtToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([metin]),
      });
      if (cev.ok) vtKaydedildi = true;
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

  return { basarili: true, vtKaydedildi };
  return { basarili: true, vdsKaydedildi };
  return { basarili: true, vtKaydedildi, vdsKaydedildi };
}

