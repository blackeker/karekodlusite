import { NextResponse } from 'next/server';
import { posOku, posYaz } from '../../../../lib/posDb';

export async function GET() {
  try {
    const veri = await posOku();
    return NextResponse.json({
      basarili: true,
      tables: veri.tables || [],
      orders: veri.orders || {},
      register: veri.register || {}
    });
  } catch (hata) {
    return NextResponse.json({ basarili: false, mesaj: 'Masa verisi alınamadı' }, { status: 500 });
  }
}

export async function POST(istek) {
  try {
    const govde = await istek.json();
    const { islem, kaynakMasaId, hedefMasaId, yeniMasa, masaId, duzenlenenMasa } = govde;
    const pos = await posOku();

    if (islem === 'tasima' || islem === 'masa_tasi') {
      if (!kaynakMasaId || !hedefMasaId) {
        return NextResponse.json({ basarili: false, mesaj: 'Kaynak ve hedef masa seçiniz' }, { status: 400 });
      }

      const kOrder = pos.orders[kaynakMasaId];
      if (!kOrder) {
        return NextResponse.json({ basarili: false, mesaj: 'Kaynak masada aktif adisyon yok' }, { status: 400 });
      }

      const hOrder = pos.orders[hedefMasaId];

      if (hOrder) {
        // Birleştirme (Merge)
        hOrder.items = [...(hOrder.items || []), ...(kOrder.items || [])];
        hOrder.subtotal = (hOrder.subtotal || 0) + (kOrder.subtotal || 0);
        hOrder.total = (hOrder.total || 0) + (kOrder.total || 0);
        hOrder.notes = (hOrder.notes || '') + (kOrder.notes ? ` | Taşınan Not: ${kOrder.notes}` : '');
        delete pos.orders[kaynakMasaId];
      } else {
        // Taşıma (Transfer)
        kOrder.tableId = hedefMasaId;
        pos.orders[hedefMasaId] = kOrder;
        delete pos.orders[kaynakMasaId];
      }

      // Masaların durumlarını güncelle
      pos.tables = pos.tables.map(t => {
        if (t.id === kaynakMasaId) {
          return { ...t, status: 'empty', total: 0 };
        }
        if (t.id === hedefMasaId) {
          const aktifOrder = pos.orders[hedefMasaId];
          return { ...t, status: 'occupied', total: aktifOrder?.total || 0 };
        }
        return t;
      });

      await posYaz(pos);
      return NextResponse.json({ basarili: true, mesaj: hOrder ? 'Masalar birleştirildi' : 'Masa taşındı', tables: pos.tables, orders: pos.orders });
    }

    if (islem === 'yeni_masa') {
      if (!yeniMasa || !yeniMasa.name) {
        return NextResponse.json({ basarili: false, mesaj: 'Masa adı gerekli' }, { status: 400 });
      }
      const yeniId = 'm_' + Date.now();
      const masaObj = {
        id: yeniId,
        name: yeniMasa.name,
        section: yeniMasa.section || 'salon',
        status: 'empty',
        total: 0
      };
      if (!pos.tables) pos.tables = [];
      pos.tables.push(masaObj);
      await posYaz(pos);
      return NextResponse.json({ basarili: true, mesaj: 'Masa eklendi', tables: pos.tables });
    }

    if (islem === 'masa_sil') {
      if (!masaId) {
        return NextResponse.json({ basarili: false, mesaj: 'Silinecek masa ID gerekli' }, { status: 400 });
      }

      if (pos.orders && pos.orders[masaId]) {
        return NextResponse.json({ basarili: false, mesaj: 'Aktif adisyonu olan masa silinemez' }, { status: 400 });
      }

      pos.tables = (pos.tables || []).filter(t => t.id !== masaId);
      await posYaz(pos);
      return NextResponse.json({ basarili: true, mesaj: 'Masa silindi', tables: pos.tables });
    }

    if (islem === 'masa_duzenle') {
      if (!duzenlenenMasa || !duzenlenenMasa.id) {
        return NextResponse.json({ basarili: false, mesaj: 'Masa bilgisi eksik' }, { status: 400 });
      }

      pos.tables = (pos.tables || []).map(t => {
        if (t.id === duzenlenenMasa.id) {
          return {
            ...t,
            name: duzenlenenMasa.name || t.name,
            section: duzenlenenMasa.section || t.section
          };
        }
        return t;
      });

      await posYaz(pos);
      return NextResponse.json({ basarili: true, mesaj: 'Masa güncellendi', tables: pos.tables });
    }

    return NextResponse.json({ basarili: false, mesaj: 'Geçersiz işlem' }, { status: 400 });
  } catch (hata) {
    return NextResponse.json({ basarili: false, mesaj: 'Sunucu hatası' }, { status: 500 });
  }
}

