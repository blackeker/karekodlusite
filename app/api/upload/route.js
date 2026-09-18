import { NextResponse } from 'next/server';

export async function POST(istek) {
  try {
    const form = await istek.json ? await istek.formData() : null;
    if (!form) return NextResponse.json({ basarili: false }, { status: 400 });

    const dosya = form.get('file');
    if (!dosya) return NextResponse.json({ basarili: false }, { status: 400 });

    const bayt = await dosya.arrayBuffer();
    const tampon = Buffer.from(bayt);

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
          return NextResponse.json({ basarili: true, url: veri.data.link });
        }
      }
    } catch (hata) {}

    const tur = dosya.type || 'image/jpeg';
    const base64 = tampon.toString('base64');
    const url = `data:${tur};base64,${base64}`;

    return NextResponse.json({ basarili: true, url });
  } catch (hata) {
    return NextResponse.json({ basarili: false }, { status: 500 });
  }
}
