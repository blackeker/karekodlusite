import fs from 'fs';
import path from 'path';

const dosyaYolu = path.join(process.cwd(), 'public', 'data', 'menu.json');

const vtUrl = process.env.UPSTASH_REDIS_REST_URL;
const vtToken = process.env.UPSTASH_REDIS_REST_TOKEN;

export async function menuOku() {
  if (vtUrl && vtToken) {
    try {
      const cev = await fetch(`${vtUrl}/get/cafesir_menu`, {
        headers: { Authorization: `Bearer ${vtToken}` },
        cache: 'no-store',
      });
      if (cev.ok) {
        const veri = await cev.json();
        if (veri.result) {
          return typeof veri.result === 'string' ? JSON.parse(veri.result) : veri.result;
        }
      }
    } catch (hata) {}
  }

  try {
    const icerik = fs.readFileSync(dosyaYolu, 'utf-8');
    return JSON.parse(icerik);
  } catch (hata) {
    return null;
  }
}

export async function menuYaz(yeniVeri) {
  let vtKaydedildi = false;

  if (vtUrl && vtToken) {
    try {
      const metin = JSON.stringify(yeniVeri);
      const cev = await fetch(`${vtUrl}/set/cafesir_menu`, {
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

  try {
    fs.writeFileSync(dosyaYolu, JSON.stringify(yeniVeri, null, 2), 'utf-8');
  } catch (hata) {}

  return { basarili: true, vtKaydedildi };
}
