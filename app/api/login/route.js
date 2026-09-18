import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { menuOku } from '../../../lib/db';

function sifrele(metin) {
  return crypto.createHash('sha256').update(metin).digest('hex');
}

const VARSAYILAN_HASH = sifrele('sir1234');

export async function POST(istek) {
  try {
    const { sifre } = await istek.json();
    if (!sifre) {
      return NextResponse.json({ basarili: false, mesaj: 'Sifre girilmedi' }, { status: 400 });
    }

    const veri = await menuOku();
    const kayitliHash = veri?.admin?.sifreHash || VARSAYILAN_HASH;
    const girilenHash = sifrele(sifre);

    if (girilenHash === kayitliHash) {
      const jeton = crypto.randomBytes(16).toString('hex');
      return NextResponse.json({ basarili: true, jeton, mesaj: 'Giris basarili' });
    } else {
      return NextResponse.json({ basarili: false, mesaj: 'Hatali sifre' }, { status: 401 });
    }
  } catch (hata) {
    return NextResponse.json({ basarili: false, mesaj: 'Sunucu hatasi' }, { status: 500 });
  }
}
