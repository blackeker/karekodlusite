import { NextResponse } from 'next/server';
import { posOku, posYaz } from '../../../../lib/posDb';

export async function GET() {
  try {
    const pos = await posOku();
    return NextResponse.json({
      basarili: true,
      waiters: pos.waiters || []
    });
  } catch (hata) {
    return NextResponse.json({ basarili: false, mesaj: 'Garson listesi alınamadı' }, { status: 500 });
  }
}

export async function POST(istek) {
  try {
    const govde = await istek.json();
    const { islem, waiter } = govde;
    const pos = await posOku();

    if (!pos.waiters) pos.waiters = [];

    if (islem === 'garson_ekle') {
      if (!waiter || !waiter.name) {
        return NextResponse.json({ basarili: false, mesaj: 'Garson adı gerekli' }, { status: 400 });
      }

      const yeniGarson = {
        id: 'w_' + Date.now(),
        name: waiter.name,
        pin: waiter.pin || '0000',
        phone: waiter.phone || '',
        active: true
      };

      pos.waiters.push(yeniGarson);
      await posYaz(pos);
      return NextResponse.json({ basarili: true, mesaj: 'Garson eklendi', waiters: pos.waiters });
    }

    if (islem === 'garson_duzenle') {
      if (!waiter || !waiter.id) {
        return NextResponse.json({ basarili: false, mesaj: 'Düzenlenecek garson seçilmedi' }, { status: 400 });
      }

      pos.waiters = pos.waiters.map(w => {
        if (w.id === waiter.id) {
          return {
            ...w,
            name: waiter.name || w.name,
            pin: waiter.pin !== undefined ? waiter.pin : w.pin,
            phone: waiter.phone !== undefined ? waiter.phone : w.phone,
            active: waiter.active !== undefined ? waiter.active : w.active
          };
        }
        return w;
      });

      await posYaz(pos);
      return NextResponse.json({ basarili: true, mesaj: 'Garson güncellendi', waiters: pos.waiters });
    }

    if (islem === 'garson_sil') {
      if (!waiter || !waiter.id) {
        return NextResponse.json({ basarili: false, mesaj: 'Silinecek garson ID gerekli' }, { status: 400 });
      }

      pos.waiters = pos.waiters.filter(w => w.id !== waiter.id);
      await posYaz(pos);
      return NextResponse.json({ basarili: true, mesaj: 'Garson silindi', waiters: pos.waiters });
    }

    return NextResponse.json({ basarili: false, mesaj: 'Geçersiz işlem' }, { status: 400 });
  } catch (hata) {
    return NextResponse.json({ basarili: false, mesaj: 'Sunucu hatası' }, { status: 500 });
  }
}

