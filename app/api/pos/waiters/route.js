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
    const { islem, waiter, waiterId, pin, oldPin, newPin, email } = govde;
    const pos = await posOku();

    if (!pos.waiters) pos.waiters = [];

    if (islem === 'garson_login') {
      const g = pos.waiters.find(w => (w.id === waiterId || w.name === waiterId) && (w.pin === pin || (!w.pin && pin === '0000')));
      if (g) {
        return NextResponse.json({ basarili: true, mesaj: 'Giriş başarılı', waiter: g });
      }
      return NextResponse.json({ basarili: false, mesaj: 'Hatalı PIN şifresi' }, { status: 400 });
    }

    if (islem === 'garson_ekle') {
      if (!waiter || !waiter.name) {
        return NextResponse.json({ basarili: false, mesaj: 'Garson adı gerekli' }, { status: 400 });
      }

      const yeniGarson = {
        id: 'w_' + Date.now(),
        name: waiter.name,
        pin: waiter.pin || '0000',
        email: waiter.email || '',
        phone: waiter.phone || '',
        active: true,
        createdAt: new Date().toISOString()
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
            email: waiter.email !== undefined ? waiter.email : w.email,
            phone: waiter.phone !== undefined ? waiter.phone : w.phone,
            active: waiter.active !== undefined ? waiter.active : w.active
          };
        }
        return w;
      });

      await posYaz(pos);
      return NextResponse.json({ basarili: true, mesaj: 'Garson güncellendi', waiters: pos.waiters });
    }

    if (islem === 'garson_sifre_degistir') {
      if (!waiterId || !newPin) {
        return NextResponse.json({ basarili: false, mesaj: 'Garson ve yeni şifre gerekli' }, { status: 400 });
      }

      let hedefGarson = pos.waiters.find(w => w.id === waiterId || w.name === waiterId);
      if (!hedefGarson) {
        return NextResponse.json({ basarili: false, mesaj: 'Garson bulunamadı' }, { status: 404 });
      }

      if (oldPin && hedefGarson.pin && hedefGarson.pin !== oldPin) {
        return NextResponse.json({ basarili: false, mesaj: 'Mevcut şifreniz hatalı' }, { status: 400 });
      }

      hedefGarson.pin = newPin;
      if (email !== undefined) hedefGarson.email = email;

      pos.waiters = pos.waiters.map(w => (w.id === hedefGarson.id ? hedefGarson : w));
      await posYaz(pos);

      return NextResponse.json({ basarili: true, mesaj: 'Şifreniz ve profiliniz güncellendi', waiter: hedefGarson, waiters: pos.waiters });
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

