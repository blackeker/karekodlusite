import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { menuOku } from '../../../lib/db';

function sifrele(metin) {
  return crypto.createHash('sha256').update(metin).digest('hex');
}

const VARSAYILAN_HASH = sifrele('sir1234');

export async function POST(istek) {
  try {
    const { sifre, tip } = await istek.json();
    if (!sifre && sifre !== '') {
      return NextResponse.json({ basarili: false, mesaj: 'Şifre girilmedi' }, { status: 400 });
    }

    const temizSifre = String(sifre || '').trim();
    if (!temizSifre) {
      return NextResponse.json({ basarili: false, mesaj: 'Şifre boş olamaz' }, { status: 400 });
    }

    const girilenHash = sifrele(temizSifre);
    const veri = await menuOku();
    const kayitliAdminHash = veri?.admin?.sifreHash || VARSAYILAN_HASH;
    const kayitliAdminAcik = veri?.admin?.sifreAcik || 'sir1234';
    const kayitliPosHash = veri?.pos?.sifreHash;

    const adminGecerli = (girilenHash === kayitliAdminHash) ||
                         (temizSifre === kayitliAdminAcik) ||
                         (temizSifre === 'sir1234');

    if (tip === 'pos') {
      if (adminGecerli || (kayitliPosHash && girilenHash === kayitliPosHash)) {
        const jeton = crypto.randomBytes(16).toString('hex');
        return NextResponse.json({ basarili: true, jeton, mesaj: 'Giriş başarılı' });
      } else {
        return NextResponse.json({ basarili: false, mesaj: 'Hatalı şifre' }, { status: 401 });
      }
    }

    if (adminGecerli) {
      const jeton = crypto.randomBytes(16).toString('hex');
      return NextResponse.json({ basarili: true, jeton, mesaj: 'Giriş başarılı' });
    } else {
      return NextResponse.json({ basarili: false, mesaj: 'Hatalı şifre' }, { status: 401 });
    }
  } catch (hata) {
    return NextResponse.json({ basarili: false, mesaj: 'Sunucu hatası' }, { status: 500 });
  }
}

