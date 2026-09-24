'use client';

import { useState } from 'react';
import { Printer, X, FileText, CheckCircle2, Utensils, Receipt, Send, MessageSquare } from 'lucide-react';
import { adisyonWhatsappMetni, whatsappMesajGonder, VARSAYILAN_WHATSAPP_NUMARA } from '../lib/whatsapp';

export default function ThermalReceiptModal({ data, tables = [], onClose, targetWhatsapp = VARSAYILAN_WHATSAPP_NUMARA }) {
  const [ruloGenislik, setRuloGenislik] = useState('80mm');
  const [fisTuru, setFisTuru] = useState('hesap'); // 'hesap' | 'mutfak'

  if (!data) return null;

  // Masa adını çöz
  const masa = tables.find(t => t.id === data.tableId);
  const masaAdi = data.tableName || masa?.name || data.tableId || 'Masa';
  const fisNo = data.id || ('FIS_' + Date.now().toString().slice(-6));
  const tarihSaat = data.paidAt ? new Date(data.paidAt) : (data.openedAt ? new Date(data.openedAt) : new Date());

  const items = data.items || [];
  const aktifItems = fisTuru === 'mutfak' 
    ? items.filter(i => i.status !== 'cancelled') 
    : items;

  const subtotal = data.subtotal || items.reduce((acc, cur) => cur.status !== 'cancelled' ? acc + (cur.price * cur.quantity) : acc, 0);
  const discount = data.discount || 0;
  const total = data.totalPaid || data.total || Math.max(0, subtotal - discount);
  const kdvTutar = (total * 0.1).toFixed(2); // %10 KDV dahildir

  const handleWhatsappGonder = () => {
    const metin = adisyonWhatsappMetni(data, tables);
    whatsappMesajGonder(metin, targetWhatsapp);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-stone-900 border border-stone-800 rounded-3xl p-5 max-w-md w-full shadow-2xl space-y-4 my-auto text-white">
        
        {/* Başlık ve Kapat Butonu */}
        <div className="flex items-center justify-between pb-3 border-b border-stone-800 no-print">
          <div className="flex items-center space-x-2">
            <Receipt className="w-5 h-5 text-emerald-400" />
            <h3 className="font-black text-white text-sm">Dijital Fiş / Adisyon Belgesi</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-stone-400 hover:text-white rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Fiş Türü ve Rulo Ayarları */}
        <div className="grid grid-cols-2 gap-2 no-print">
          <div className="flex bg-stone-950 p-1 rounded-xl border border-stone-800">
            <button
              onClick={() => setFisTuru('hesap')}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center space-x-1 ${
                fisTuru === 'hesap'
                  ? 'bg-emerald-500 text-stone-950 font-black'
                  : 'text-stone-400 hover:text-white'
              }`}
            >
              <Receipt className="w-3.5 h-3.5" />
              <span>Hesap Fişi</span>
            </button>
            <button
              onClick={() => setFisTuru('mutfak')}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center space-x-1 ${
                fisTuru === 'mutfak'
                  ? 'bg-emerald-500 text-stone-950 font-black'
                  : 'text-stone-400 hover:text-white'
              }`}
            >
              <Utensils className="w-3.5 h-3.5" />
              <span>Mutfak Fişi</span>
            </button>
          </div>

          <div className="flex bg-stone-950 p-1 rounded-xl border border-stone-800">
            <button
              onClick={() => setRuloGenislik('80mm')}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                ruloGenislik === '80mm'
                  ? 'bg-stone-800 text-white font-black'
                  : 'text-stone-400 hover:text-white'
              }`}
            >
              80mm (Geniş)
            </button>
            <button
              onClick={() => setRuloGenislik('58mm')}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                ruloGenislik === '58mm'
                  ? 'bg-stone-800 text-white font-black'
                  : 'text-stone-400 hover:text-white'
              }`}
            >
              58mm (Mobil)
            </button>
          </div>
        </div>

        {/* TERMAL FİŞ ALANI */}
        <div className="bg-stone-950 p-3 rounded-2xl border border-stone-800 max-h-[360px] overflow-y-auto flex justify-center">
          <div
            id="termal-fis-alani"
            className={`bg-white text-black p-4 font-mono shadow-md w-full transition-all ${
              ruloGenislik === '58mm' ? 'rulo-58mm max-w-[260px] text-[10px]' : 'max-w-[340px] text-[11px]'
            }`}
            style={{ color: '#000000', backgroundColor: '#ffffff' }}
          >
            {/* Logo & Restoran Başlığı */}
            <div className="text-center pb-2 border-b border-dashed border-black/80 space-y-0.5">
              <h2 className="font-black text-base tracking-widest uppercase">CAFE SIR</h2>
              <p className="text-[10px] font-bold text-stone-700">Sırrı Lezzetinde Gizli...</p>
              <p className="text-[9px] text-stone-600">WhatsApp: +90 (551) 065 79 07</p>
              <div className="pt-1">
                <span className="inline-block px-2 py-0.5 border border-black font-black text-[10px] uppercase">
                  {fisTuru === 'mutfak' ? '🍳 MUTFAK SİPARİŞ FİŞİ' : '🧾 ADİSYON / HESAP FİŞİ'}
                </span>
              </div>
            </div>

            {/* Masa, Garson, Tarih Bilgisi */}
            <div className="py-2 border-b border-dashed border-black/80 space-y-0.5 text-[10px]">
              <div className="flex justify-between font-bold">
                <span>MASA: {masaAdi}</span>
                <span>GARSON: {data.waiterName || 'Garson'}</span>
              </div>
              <div className="flex justify-between text-stone-700">
                <span>TARİH: {tarihSaat.toLocaleDateString('tr-TR')}</span>
                <span>SAAT: {tarihSaat.toLocaleTimeString('tr-TR')}</span>
              </div>
              <div className="text-stone-600 text-[9px]">
                FİŞ NO: {fisNo}
              </div>
            </div>

            {/* Kalemler Tablosu */}
            <table className="w-full my-2 border-collapse text-left">
              <thead>
                <tr className="border-b border-black text-[10px]">
                  <th className="py-1">ÜRÜN</th>
                  <th className="py-1 text-center w-8">AD</th>
                  {fisTuru !== 'mutfak' && <th className="py-1 text-right w-12">FİYAT</th>}
                  {fisTuru !== 'mutfak' && <th className="py-1 text-right w-14">TUTAR</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-dashed divide-stone-300">
                {aktifItems.map((item, idx) => {
                  const isIptal = item.status === 'cancelled';
                  return (
                    <tr
                      key={item.uniqueId || idx}
                      className={isIptal ? 'text-stone-400 line-through' : ''}
                    >
                      <td className="py-1 pr-1 font-bold leading-tight">
                        {item.name}
                        {item.isComplimentary && (
                          <span className="ml-1 text-[8px] font-black underline">[İKRAM]</span>
                        )}
                        {isIptal && (
                          <span className="ml-1 text-[8px] font-black text-stone-500">[İPTAL: {item.cancelReason || 'İptal'}]</span>
                        )}
                        {item.note && (
                          <div className="text-[9px] font-normal italic text-stone-600">
                            * {item.note}
                          </div>
                        )}
                      </td>
                      <td className="py-1 text-center font-bold">{item.quantity}</td>
                      {fisTuru !== 'mutfak' && (
                        <td className="py-1 text-right text-stone-700">
                          {item.isComplimentary ? '0' : item.price}
                        </td>
                      )}
                      {fisTuru !== 'mutfak' && (
                        <td className="py-1 text-right font-black">
                          {item.isComplimentary ? '0 TL' : (isIptal ? '0 TL' : `${item.price * item.quantity} TL`)}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Mali Toplamlar */}
            {fisTuru !== 'mutfak' && (
              <div className="pt-1 pb-2 border-t border-b border-dashed border-black/80 space-y-0.5 text-[10.5px]">
                <div className="flex justify-between">
                  <span>Ara Toplam:</span>
                  <span>{subtotal} TL</span>
                </div>

                {discount > 0 && (
                  <div className="flex justify-between font-bold text-stone-800">
                    <span>İndirim / İkram:</span>
                    <span>-{discount} TL</span>
                  </div>
                )}

                <div className="flex justify-between text-stone-600 text-[9.5px]">
                  <span>KDV (%10 Dahil):</span>
                  <span>{kdvTutar} TL</span>
                </div>

                <div className="flex justify-between font-black text-sm pt-1 border-t border-black">
                  <span>GENEL TOPLAM:</span>
                  <span>{total} TL</span>
                </div>

                {data.paymentMethod && (
                  <div className="pt-1 text-right font-bold text-[10px]">
                    Ödeme: {data.paymentMethod === 'nakit' ? '💵 NAKİT' : '💳 KREDİ KARTI'}
                  </div>
                )}
              </div>
            )}

            {/* Alt Mesaj */}
            <div className="pt-2 text-center text-[9px] text-stone-700 space-y-0.5">
              <p>Bizi tercih ettiğiniz için teşekkür ederiz.</p>
              <p className="font-bold">Afiyet Olsun!</p>
            </div>
          </div>
        </div>

        {/* Aksiyon Butonları */}
        <div className="space-y-2 no-print">
          <button
            onClick={handleWhatsappGonder}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-2xl text-xs transition-all flex items-center justify-center space-x-2 shadow-lg shadow-emerald-600/30 active:scale-95 border border-emerald-400/40"
          >
            <MessageSquare className="w-4 h-4 fill-white" />
            <span>WhatsApp ile Belge/Fiş Gönder (+90 551 065 79 07)</span>
          </button>

          <div className="flex space-x-2">
            <button
              onClick={onClose}
              className="flex-1 py-2 bg-stone-800 hover:bg-stone-700 text-stone-300 font-bold rounded-xl text-xs transition-colors"
            >
              Kapat
            </button>
            <button
              onClick={handlePrint}
              className="flex-1 py-2 bg-stone-800 hover:bg-stone-700 text-stone-300 font-bold rounded-xl text-xs transition-colors flex items-center justify-center space-x-1"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Fiziksel Fiş Yazdır</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
