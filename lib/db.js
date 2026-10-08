import fs from 'fs';
import path from 'path';

const dosyaYolu = path.join(process.cwd(), 'public', 'data', 'menu.json');

const gdriveWebhookUrl = process.env.GOOGLE_DRIVE_WEBHOOK_URL;
const vtUrl = process.env.UPSTASH_REDIS_REST_URL;
const vtToken = process.env.UPSTASH_REDIS_REST_TOKEN;
const vdsUrl = process.env.VDS_DB_URL;
const vdsToken = process.env.VDS_DB_TOKEN;

let bellekCache = null;
let bellekCacheZaman = 0;
const CACHE_SURESI_MS = 15000; // 15 saniye

export async function menuOku() {
  if (bellekCache && (Date.now() - bellekCacheZaman < CACHE_SURESI_MS)) {
    return bellekCache;
  }

  // 1. Upstash Redis (Birincil Hızlı Bulut - ~30ms)
  if (vtUrl && vtToken) {
    try {
      const cev = await fetch(`${vtUrl}/get/cafesir_menu`, {
        headers: { Authorization: `Bearer ${vtToken}` },
        cache: 'no-store',
        signal: AbortSignal.timeout(1500)
      });
      if (cev.ok) {
        const veri = await cev.json();
        if (veri.result) {
          const parsing = typeof veri.result === 'string' ? JSON.parse(veri.result) : veri.result;
          if (parsing && (parsing.categories || parsing.items || parsing.restaurant)) {
            bellekCache = parsing;
            bellekCacheZaman = Date.now();
            return parsing;
          }
        }
      }
    } catch (hata) {}
  }

  // 2. Yerel Dosya Fallback
  try {
    if (fs.existsSync(dosyaYolu)) {
      const icerik = fs.readFileSync(dosyaYolu, 'utf-8');
      const parsing = JSON.parse(icerik);
      bellekCache = parsing;
      bellekCacheZaman = Date.now();
      return parsing;
    }
  } catch (hata) {}

  // 3. Google Drive Webhook (Yedek Bulut)
  if (gdriveWebhookUrl) {
    try {
      const cev = await fetch(`${gdriveWebhookUrl}?type=menu`, {
        cache: 'no-store',
        redirect: 'follow',
        signal: AbortSignal.timeout(2500)
      });
      if (cev.ok) {
        const veri = await cev.json();
        if (veri && !veri.error && (veri.categories || veri.items || veri.restaurant)) {
          bellekCache = veri;
          bellekCacheZaman = Date.now();
          return veri;
        }
      }
    } catch (hata) {}
  }

  // 4. VDS Sunucu Fallback (Opsiyonel)
  if (vdsUrl) {
    try {
      const cev = await fetch(`${vdsUrl}/api/menu`, {
        headers: { Authorization: `Bearer ${vdsToken}` },
        cache: 'no-store',
        signal: AbortSignal.timeout(1500)
      });
      if (cev.ok) {
        const veri = await cev.json();
        if (veri && !veri.error) return veri;
      }
    } catch (hata) {}
  }

  return null;
}

export async function menuYaz(yeniVeri) {
  bellekCache = yeniVeri;
  bellekCacheZaman = Date.now();

  let gdriveKaydedildi = false;
  let redisKaydedildi = false;

  // 1. Google Drive Webhook (Birincil Bulut Depolama)
  if (gdriveWebhookUrl) {
    try {
      const cev = await fetch(gdriveWebhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({ type: 'menu', data: yeniVeri }),
        redirect: 'follow',
        signal: AbortSignal.timeout(10000)
      });
      if (cev.ok) gdriveKaydedildi = true;
    } catch (hata) {}
  }

  // 2. Upstash Redis (Yedek)
  if (vtUrl && vtToken) {
    try {
      const metin = JSON.stringify(yeniVeri);
      await fetch(`${vtUrl}/set/cafesir_menu`, {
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

  // 3. Yerel Dosya (Yedek)
  try {
    fs.writeFileSync(dosyaYolu, JSON.stringify(yeniVeri, null, 2), 'utf-8');
  } catch (hata) {}

  // 4. VDS Sunucu (Yedek)
  if (vdsUrl) {
    try {
      fetch(`${vdsUrl}/api/menu`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${vdsToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(yeniVeri),
        signal: AbortSignal.timeout(1500)
      }).catch(() => {});
    } catch (hata) {}
  }

  return { basarili: true, gdriveKaydedildi, redisKaydedildi };
}
