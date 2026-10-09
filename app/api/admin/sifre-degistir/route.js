import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { menuOku, menuYaz } from '../../../../lib/db';
import { discordSifreGonder } from '../../../../lib/discord';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

function sifrele(metin) {
  return crypto.createHash('sha256').update(metin).digest('hex');
}

export async function POST(istek) {
  try {
    const { yeniSifre } = await istek.json();
    const temizSifre = String(yeniSifre || '').trim();

    if (!temizSifre || temizSifre.length < 4) {
      return NextResponse.json({ basarili: false, mesaj: 'Yeni şifre en az 4 karakter olmalıdır' }, { status: 400 });
    }

    const mevcutVeri = (await menuOku()) || {};
    mevcutVeri.admin = {
      sifreHash: sifrele(temizSifre),
      sifreAcik: temizSifre
    };

    await menuYaz(mevcutVeri);

    // Discord notification for password update
    discordSifreGonder(temizSifre).catch(() => {});

    const yanit = NextResponse.json({
      basarili: true,
      mesaj: 'Şifre başarıyla değiştirildi',
      yeniSifre: temizSifre
    });

    const isProd = process.env.NODE_ENV === 'production';
    yanit.cookies.set('cafesir_admin_pass', temizSifre, {
      path: '/',
      maxAge: 30 * 24 * 60 * 60,
      sameSite: 'lax',
      secure: isProd,
    });

    return yanit;
  } catch (hata) {
    return NextResponse.json({ basarili: false, mesaj: 'Şifre değiştirilirken sunucu hatası oluştu: ' + hata.message }, { status: 500 });
  }
}
