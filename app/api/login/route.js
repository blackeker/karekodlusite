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
    const { sifre, tip } = await istek.json();
    if (!sifre) {
      return NextResponse.json({ basarili: false, mesaj: 'Sifre girilmedi' }, { status: 400 });
      return NextResponse.json({ basarili: false, mesaj: 'Şifre girilmedi' }, { status: 400 });
    }

    const veri = await menuOku();
    const kayitliHash = veri?.admin?.sifreHash || VARSAYILAN_HASH;
    const kayitliAdminHash = veri?.admin?.sifreHash || VARSAYILAN_HASH;
    const kayitliPosHash = veri?.pos?.sifreHash;
    const girilenHash = sifrele(sifre);

    if (girilenHash === kayitliHash) {
    if (tip === 'pos') {
      if (girilenHash === kayitliAdminHash || (kayitliPosHash && girilenHash === kayitliPosHash)) {
        const jeton = crypto.randomBytes(16).toString('hex');
        return NextResponse.json({ basarili: true, jeton, mesaj: 'Giriş başarılı' });
      } else {
        return NextResponse.json({ basarili: false, mesaj: 'Hatalı şifre' }, { status: 401 });
      }
    }

    if (girilenHash === kayitliAdminHash) {
      const jeton = crypto.randomBytes(16).toString('hex');
      return NextResponse.json({ basarili: true, jeton, mesaj: 'Giris basarili' });
      return NextResponse.json({ basarili: true, jeton, mesaj: 'Giriş başarılı' });
    } else {
      return NextResponse.json({ basarili: false, mesaj: 'Hatali sifre' }, { status: 401 });
      return NextResponse.json({ basarili: false, mesaj: 'Hatalı şifre' }, { status: 401 });
    }
  } catch (hata) {
    return NextResponse.json({ basarili: false, mesaj: 'Sunucu hatasi' }, { status: 500 });
    return NextResponse.json({ basarili: false, mesaj: 'Sunucu hatası' }, { status: 500 });
  }
}
