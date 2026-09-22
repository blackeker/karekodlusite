import fs from 'fs';
import path from 'path';

const dosyaYolu = path.join(process.cwd(), 'public', 'data', 'menu.json');

const vdsUrl = process.env.VDS_DB_URL || 'http://111.235.150.203:5050';
const vdsToken = process.env.VDS_DB_TOKEN || 'cafesir_vds_secret_key_2026';

const vtUrl = process.env.UPSTASH_REDIS_REST_URL;
const vtToken = process.env.UPSTASH_REDIS_REST_TOKEN;

const gdriveWebhookUrl = process.env.GOOGLE_DRIVE_WEBHOOK_URL;

export async function menuOku() {
  // 1. VDS Veritabanından Oku
  if (vdsUrl) {
    try {
      const cev = await fetch(`${vdsUrl}/api/menu`, {
        headers: { Authorization: `Bearer ${vdsToken}` },
        cache: 'no-store',
        signal: AbortSignal.timeout(3500)
      });
      if (cev.ok) {
        const veri = await cev.json();
        if (veri && !veri.error) {
          return veri;
        }
      }
    } catch (hata) {}
  }

  // 2. Upstash Redis Fallback
  if (vtUrl && vtToken) {
    try {
      const cev = await fetch(`${vtUrl}/get/cafesir_menu`, {
        headers: { Authorization: `Bearer ${vtToken}` },
        cache: 'no-store',
        signal: AbortSignal.timeout(3500)
      });
      if (cev.ok) {
        const veri = await cev.json();
        if (veri.result) {
          return typeof veri.result === 'string' ? JSON.parse(veri.result) : veri.result;
        }
      }
    } catch (hata) {}
  }

  // 3. Google Drive Webhook Fallback
  if (gdriveWebhookUrl) {
    try {
      const cev = await fetch(`${gdriveWebhookUrl}?type=menu`, {
        cache: 'no-store',
        redirect: 'follow',
        signal: AbortSignal.timeout(4000)
      });
      if (cev.ok) {
        const veri = await cev.json();
        if (veri && !veri.error && (veri.kategoriler || veri.urunler)) {
          return veri;
        }
      }
    } catch (hata) {}
  }

  // 4. Yerel Dosya Fallback
  try {
    if (fs.existsSync(dosyaYolu)) {
      const icerik = fs.readFileSync(dosyaYolu, 'utf-8');
      return JSON.parse(icerik);
    }
  } catch (hata) {}

  return null;
}

export async function menuYaz(yeniVeri) {
  let vdsKaydedildi = false;
  let gdriveKaydedildi = false;

  // 1. VDS Veritabanına Yaz
  if (vdsUrl) {
    try {
      const cev = await fetch(`${vdsUrl}/api/menu`, {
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
        signal: AbortSignal.timeout(3500)
      });
    } catch (hata) {}
  }

  // 3. Google Drive Webhook (Yedek / Bulut)
  if (gdriveWebhookUrl) {
    try {
      const cev = await fetch(gdriveWebhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({ type: 'menu', data: yeniVeri }),
        redirect: 'follow',
        signal: AbortSignal.timeout(4000)
      });
      if (cev.ok) gdriveKaydedildi = true;
    } catch (hata) {}
  }

  // 4. Yerel Dosya (Yedek)
  try {
    fs.writeFileSync(dosyaYolu, JSON.stringify(yeniVeri, null, 2), 'utf-8');
  } catch (hata) {}

  return { basarili: true, vdsKaydedildi, gdriveKaydedildi };
}
