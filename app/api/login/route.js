import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { menuOku } from '../../../lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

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

    const maxAge = 7 * 24 * 60 * 60; // 7 gün boyunca hatırla
    const isProd = process.env.NODE_ENV === 'production';

    if (tip === 'pos') {
      if (adminGecerli || (kayitliPosHash && girilenHash === kayitliPosHash)) {
        const jeton = crypto.randomBytes(16).toString('hex');
        const yanit = NextResponse.json({ basarili: true, jeton, mesaj: 'Giriş başarılı' });
        yanit.cookies.set('cafesir_pos_oturum', '1', {
          path: '/',
          maxAge,
          sameSite: 'lax',
          secure: isProd,
        });
        if (adminGecerli) {
          yanit.cookies.set('cafesir_admin_pass', temizSifre, {
            path: '/',
            maxAge,
            sameSite: 'lax',
            secure: isProd,
          });
        }
        return yanit;
      } else {
        return NextResponse.json({ basarili: false, mesaj: 'Hatalı şifre' }, { status: 401 });
      }
    }

    if (adminGecerli) {
      const jeton = crypto.randomBytes(16).toString('hex');
      const yanit = NextResponse.json({ basarili: true, jeton, mesaj: 'Giriş başarılı' });
      yanit.cookies.set('cafesir_admin_pass', temizSifre, {
        path: '/',
        maxAge,
        sameSite: 'lax',
        secure: isProd,
      });
      yanit.cookies.set('cafesir_pos_oturum', '1', {
        path: '/',
        maxAge,
        sameSite: 'lax',
        secure: isProd,
      });
      return yanit;
    } else {
      return NextResponse.json({ basarili: false, mesaj: 'Hatalı şifre' }, { status: 401 });
    }
  } catch (hata) {
    return NextResponse.json({ basarili: false, mesaj: 'Sunucu hatası' }, { status: 500 });
  }
}

