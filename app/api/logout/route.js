import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST() {
  const yanit = NextResponse.json({ basarili: true, mesaj: 'Oturum kapatıldı' });
  yanit.cookies.set('cafesir_admin_pass', '', { path: '/', maxAge: 0 });
  yanit.cookies.set('cafesir_pos_oturum', '', { path: '/', maxAge: 0 });
  yanit.cookies.set('cafesir_aktif_garson', '', { path: '/', maxAge: 0 });
  return yanit;
}
