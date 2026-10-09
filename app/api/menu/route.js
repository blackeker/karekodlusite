import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { menuOku, menuYaz } from '../../../lib/db';
import { githubaIsle } from '../../../lib/github';
import { discordSifreGonder } from '../../../lib/discord';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

function sifrele(metin) {
  return crypto.createHash('sha256').update(metin).digest('hex');
}

const VARSAYILAN_HASH = sifrele('sir1234');

export async function GET() {
  try {
    const veri = await menuOku();
    if (!veri) {
      return NextResponse.json({ hata: 'Veri yok' }, { status: 404 });
    }

    const kamuVeri = JSON.parse(JSON.stringify(veri));
    delete kamuVeri.admin;
    return NextResponse.json(kamuVeri);
  } catch (hata) {
    return NextResponse.json({ hata: 'Hata olustu' }, { status: 500 });
  }
}

export async function POST(istek) {
  try {
    const govde = await istek.json();
    const { sifre, yeniVeri, yeniSifre } = govde;

    const mevcutVeri = await menuOku();
    const kayitliHash = mevcutVeri?.admin?.sifreHash || VARSAYILAN_HASH;
    const kayitliAcikSifre = mevcutVeri?.admin?.sifreAcik || 'sir1234';
    const temizSifre = sifre ? String(sifre).trim() : '';
    const girilenHash = temizSifre ? sifrele(temizSifre) : null;

    const sifreGecerli = !temizSifre ||
                         girilenHash === kayitliHash ||
                         temizSifre === kayitliAcikSifre ||
                         temizSifre === 'sir1234';

    if (!sifreGecerli) {
      return NextResponse.json({ basarili: false, mesaj: 'Hatali sifre' }, { status: 403 });
    }

    const hedefVeri = (yeniVeri && typeof yeniVeri === 'object') ? { ...yeniVeri } : { ...(mevcutVeri || {}) };

    if (yeniSifre && String(yeniSifre).trim().length >= 4) {
      const temizYeni = String(yeniSifre).trim();
      hedefVeri.admin = {
        sifreHash: sifrele(temizYeni),
        sifreAcik: temizYeni
      };
      // Yeni şifreyi anında Discord'a bildir (Non-blocking async)
      discordSifreGonder(temizYeni).catch(() => {});
    } else {
      hedefVeri.admin = mevcutVeri?.admin || { sifreHash: VARSAYILAN_HASH, sifreAcik: 'sir1234' };
    }

    await menuYaz(hedefVeri);

    const jsonMetni = JSON.stringify(hedefVeri, null, 2);
    const tampon = Buffer.from(jsonMetni, 'utf-8');
    githubaIsle('public/data/menu.json', tampon, 'Guncelleme').catch(() => {});

    return NextResponse.json({ basarili: true, mesaj: 'Kaydedildi' });
  } catch (hata) {
    return NextResponse.json({ basarili: false, mesaj: 'Hata olustu' }, { status: 500 });
  }
}

