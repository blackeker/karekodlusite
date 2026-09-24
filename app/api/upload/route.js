import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const vdsUrl = process.env.VDS_DB_URL || 'http://111.235.150.203:5050';
const vdsToken = process.env.VDS_DB_TOKEN || 'cafesir_vds_secret_key_2026';

export async function POST(istek) {
  try {
    const form = await istek.formData();
    if (!form) return NextResponse.json({ basarili: false }, { status: 400 });

    const dosya = form.get('file');
    if (!dosya) return NextResponse.json({ basarili: false }, { status: 400 });

    const bayt = await dosya.arrayBuffer();
    const tampon = Buffer.from(bayt);
    const base64 = tampon.toString('base64');

    // 1. Imgur'a Yükle (Birincil Hızlı Yükleme)
    try {
      const imgurForm = new FormData();
      const nesne = new Blob([tampon], { type: dosya.type || 'image/jpeg' });
      imgurForm.append('image', nesne);

      const cev = await fetch('https://api.imgur.com/3/image', {
        method: 'POST',
        headers: { Authorization: 'Client-ID 54477642c1b5780' },
        body: imgurForm,
      });

      if (cev.ok) {
        const veri = await cev.json();
        if (veri.success && veri.data?.link) {
          return NextResponse.json({ basarili: true, url: veri.data.link, imgur: true });
        }
      }
    } catch (hata) {}

    // 2. VDS Sunucu (Yedek)
    if (vdsUrl) {
      try {
        const cev = await fetch(`${vdsUrl}/api/upload`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${vdsToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            filename: dosya.name || 'gorsel.jpg',
            base64
          }),
        });

        if (cev.ok) {
          const veri = await cev.json();
          if (veri.basarili && veri.url) {
            return NextResponse.json({ basarili: true, url: veri.url, vds: true });
          }
        }
      } catch (hata) {}
    }

    // 3. Yerel Dosya Fallback (Son Çare)
    const uzanti = path.extname(dosya.name || 'gorsel.jpg') || '.jpg';
    const dosyaAdi = `yuklenen_${Date.now()}${uzanti}`;
    const hedefKlasor = path.join(process.cwd(), 'public', 'images');

    if (!fs.existsSync(hedefKlasor)) {
      fs.mkdirSync(hedefKlasor, { recursive: true });
    }

    const hedefYol = path.join(hedefKlasor, dosyaAdi);
    fs.writeFileSync(hedefYol, tampon);

    const dosyaUrl = `images/${dosyaAdi}`;
    return NextResponse.json({ basarili: true, url: dosyaUrl });
  } catch (hata) {
    return NextResponse.json({ basarili: false }, { status: 500 });
  }
}
