import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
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
