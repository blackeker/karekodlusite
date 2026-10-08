import fs from 'fs';
import path from 'path';
import { discordYedekGonder } from './discord';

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
  // 1. Bellek Cache (0ms)
  if (bellekCache && (Date.now() - bellekCacheZaman < CACHE_SURESI_MS)) {
    return bellekCache;
  }

  // 2. Yerel Dosya (En hızlı ve güvenilir kaynak - ~0.2ms)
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

  // 3. Upstash Redis (Bulut Hızlı Yedeği - max 300ms)
  if (vtUrl && vtToken) {
    try {
      const cev = await fetch(`${vtUrl}/get/cafesir_menu`, {
        headers: { Authorization: `Bearer ${vtToken}` },
        cache: 'no-store',
        signal: AbortSignal.timeout(300)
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

  // 4. Google Drive Webhook (Yedek Bulut)
  if (gdriveWebhookUrl) {
    try {
      const cev = await fetch(`${gdriveWebhookUrl}?type=menu`, {
        cache: 'no-store',
        redirect: 'follow',
        signal: AbortSignal.timeout(500)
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

  // 2. Arka Planda Bulut & Sunucu Yedeklemeleri (Non-blocking Async - 0ms bekleme)
  if (vtUrl && vtToken) {
    const metin = JSON.stringify(yeniVeri);
    fetch(`${vtUrl}/set/cafesir_menu`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${vtToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([metin]),
      signal: AbortSignal.timeout(2000)
    }).catch(() => {});
  }

  if (vdsUrl) {
    fetch(`${vdsUrl}/api/menu`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${vdsToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(yeniVeri),
      signal: AbortSignal.timeout(3000)
    }).catch(() => {});
  }

  if (gdriveWebhookUrl) {
    fetch(gdriveWebhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({ type: 'menu', data: yeniVeri }),
      redirect: 'follow',
      signal: AbortSignal.timeout(6000)
    }).catch(() => {});
  }

  // Discord Yedeği & Bildirimi (Arka Plan)
  discordYedekGonder('menu', yeniVeri).catch(() => {});

  return { basarili: true };
}

