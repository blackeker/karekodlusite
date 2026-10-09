import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { menuOku, menuYaz } from '../../../../lib/db';
import { discordSifreGonder } from '../../../../lib/discord';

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

    return NextResponse.json({
      basarili: true,
      mesaj: 'Şifre başarıyla değiştirildi',
      yeniSifre: temizSifre
    });
  } catch (hata) {
    return NextResponse.json({ basarili: false, mesaj: 'Şifre değiştirilirken sunucu hatası oluştu: ' + hata.message }, { status: 500 });
  }
}
