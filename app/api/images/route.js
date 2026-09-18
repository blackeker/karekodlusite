import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const vdsUrl = process.env.VDS_DB_URL || 'http://111.235.150.203:5050';
const vdsToken = process.env.VDS_DB_TOKEN || 'cafesir_vds_secret_key_2026';

export async function GET() {
  try {
    // 1. VDS Sunucusundaki Görselleri Getir
    if (vdsUrl) {
      try {
        const cev = await fetch(`${vdsUrl}/api/images`, {
          headers: { Authorization: `Bearer ${vdsToken}` },
          cache: 'no-store',
        });
        if (cev.ok) {
          const veri = await cev.json();
          if (veri.basarili && Array.isArray(veri.gorseller)) {
            return NextResponse.json({ basarili: true, gorseller: veri.gorseller });
          }
        }
      } catch (hata) {}
    }

    // 2. Yerel Klasör Fallback
    const yol = path.join(process.cwd(), 'public', 'images');
    if (!fs.existsSync(yol)) {
      return NextResponse.json({ basarili: true, gorseller: [] });
    }

    const dosyalar = fs.readdirSync(yol);
    const uzantilar = ['.jpg', '.jpeg', '.png', '.webp', '.svg', '.gif'];
    
    const gorseller = dosyalar
      .filter((d) => uzantilar.includes(path.extname(d).toLowerCase()))
      .map((d) => `images/${d}`);

    return NextResponse.json({ basarili: true, gorseller });
  } catch (hata) {
    return NextResponse.json({ basarili: false, gorseller: [] }, { status: 500 });
  }
}

export async function DELETE(istek) {
  try {
    const { url } = await istek.json();
    if (!url) return NextResponse.json({ basarili: false }, { status: 400 });

    // 1. VDS Üzerinden Sil
    if (vdsUrl && url.startsWith('http')) {
      try {
        const cev = await fetch(`${vdsUrl}/api/images`, {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${vdsToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ url })
        });
        if (cev.ok) {
          return NextResponse.json({ basarili: true });
        }
      } catch (hata) {}
    }

    // 2. Yerel Dosya Silme Fallback
    const ad = path.basename(url);
    const yol = path.join(process.cwd(), 'public', 'images', ad);

    if (fs.existsSync(yol)) {
      fs.unlinkSync(yol);
      return NextResponse.json({ basarili: true });
    } else {
      return NextResponse.json({ basarili: false }, { status: 404 });
    }
  } catch (hata) {
    return NextResponse.json({ basarili: false }, { status: 500 });
  }
}
