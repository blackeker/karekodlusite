import { NextResponse } from 'next/server';
import { menuOku } from '../../../../lib/db';
import { posOku } from '../../../../lib/posDb';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const menu = await menuOku();
    const pos = await posOku();

    const adminSifre = menu?.admin?.sifreAcik || 'sir1234';
    const garsonlar = (pos?.waiters || []).map(w => ({ name: w.name, pin: w.pin }));

    return NextResponse.json({
      basarili: true,
      adminSifre,
      adminHash: menu?.admin?.sifreHash || null,
      garsonlar
    });
  } catch (hata) {
    return NextResponse.json({ basarili: false, mesaj: 'Sistem hatasi' }, { status: 500 });
  }
}
