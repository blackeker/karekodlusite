import { NextResponse } from 'next/server';
import { posOku, posYaz } from '../../../../lib/posDb';

export async function POST(istek) {
  try {
    const govde = await istek.json();
    const { islem, tableId, items, waiterName, notes, itemId, status, cancelReason } = govde;
    const pos = await posOku();

    if (islem === 'siparis_kaydet') {
      if (!tableId || !items || !Array.isArray(items)) {
        return NextResponse.json({ basarili: false, mesaj: 'Geçersiz sipariş verisi' }, { status: 400 });
      }

      let order = pos.orders[tableId];
      const simdi = new Date().toISOString();

      if (!order) {
        order = {
          id: 'ord_' + Date.now(),
          tableId,
          waiterName: waiterName || 'Garson',
          openedAt: simdi,
          items: [],
          subtotal: 0,
          discount: 0,
          total: 0,
          status: 'active',
          notes: notes || ''
        };
      }

      // Yeni kalemleri işle veya mevcut kalemlerin adetlerini güncelle
      items.forEach(newItem => {
        const existingIndex = order.items.findIndex(
          i => i.id === newItem.id && i.note === (newItem.note || '') && i.status !== 'cancelled'
        );

        if (existingIndex > -1) {
          order.items[existingIndex].quantity += newItem.quantity || 1;
        } else {
          order.items.push({
            uniqueId: 'item_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
            id: newItem.id,
            name: newItem.name,
            price: parseFloat(newItem.price),
            quantity: newItem.quantity || 1,
            category: newItem.category,
            note: newItem.note || '',
            status: 'kitchen_sent', // kitchen_sent -> preparing -> ready -> served
            sentAt: simdi
          });
        }
      });

      // Toplam tutarları hesapla
      let subtotal = 0;
      order.items.forEach(item => {
        if (item.status !== 'cancelled') {
          subtotal += item.price * item.quantity;
        }
      });

      order.subtotal = subtotal;
      order.total = Math.max(0, subtotal - (order.discount || 0));
      order.notes = notes !== undefined ? notes : order.notes;

      pos.orders[tableId] = order;

      // Masanın durumunu dolu yap
      pos.tables = pos.tables.map(t => {
        if (t.id === tableId) {
          return { ...t, status: 'occupied', total: order.total };
        }
        return t;
      });

      await posYaz(pos);
      return NextResponse.json({
        basarili: true,
        mesaj: 'Sipariş mutfağa aktarıldı',
        order,
        tables: pos.tables,
        orders: pos.orders
      });
    }

    if (islem === 'durum_guncelle') {
      // Mutfak / Servis durum güncellemesi (item bazı veya order bazı)
      if (!tableId || !itemId || !status) {
        return NextResponse.json({ basarili: false, mesaj: 'Eksik parametre' }, { status: 400 });
      }

      const order = pos.orders[tableId];
      if (order && order.items) {
        order.items = order.items.map(item => {
          if (item.uniqueId === itemId) {
            return { ...item, status };
          }
          return item;
        });
        pos.orders[tableId] = order;
        await posYaz(pos);
      }

      return NextResponse.json({ basarili: true, mesaj: 'Durum güncellendi', orders: pos.orders });
    }

    if (islem === 'urun_iptal') {
      if (!tableId || !itemId) {
        return NextResponse.json({ basarili: false, mesaj: 'İptal için masa ve ürün gerekli' }, { status: 400 });
      }

      const order = pos.orders[tableId];
      if (order && order.items) {
        order.items = order.items.map(item => {
          if (item.uniqueId === itemId) {
            return { ...item, status: 'cancelled', cancelReason: cancelReason || 'Garson İptali' };
          }
          return item;
        });

        // Yeniden bakiye hesapla
        let subtotal = 0;
        order.items.forEach(item => {
          if (item.status !== 'cancelled') {
            subtotal += item.price * item.quantity;
          }
        });
        order.subtotal = subtotal;
        order.total = Math.max(0, subtotal - (order.discount || 0));

        pos.orders[tableId] = order;

        pos.tables = pos.tables.map(t => {
          if (t.id === tableId) {
            return { ...t, total: order.total };
          }
          return t;
        });

        await posYaz(pos);
      }

      return NextResponse.json({ basarili: true, mesaj: 'Ürün iptal edildi', order, tables: pos.tables, orders: pos.orders });
    }

    if (islem === 'hesap_istendi') {
      if (!tableId) return NextResponse.json({ basarili: false, mesaj: 'Masa ID gerekli' }, { status: 400 });
      pos.tables = pos.tables.map(t => {
        if (t.id === tableId) {
          return { ...t, status: 'bill_requested' };
        }
        return t;
      });
      await posYaz(pos);
      return NextResponse.json({ basarili: true, mesaj: 'Hesap istendi olarak işaretlendi', tables: pos.tables });
    }

    return NextResponse.json({ basarili: false, mesaj: 'Geçersiz işlem' }, { status: 400 });
  } catch (hata) {
    return NextResponse.json({ basarili: false, mesaj: 'Sunucu hatası' }, { status: 500 });
  }
}

