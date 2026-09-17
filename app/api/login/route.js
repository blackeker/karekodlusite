import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const menuFilePath = path.join(process.cwd(), 'public', 'data', 'menu.json');

function hashPassword(pwd) {
  return crypto.createHash('sha256').update(pwd).digest('hex');
}

export async function POST(request) {
  try {
    const { sifre } = await request.json();
    if (!sifre) {
      return NextResponse.json({ basarili: false, mesaj: 'Şifre girilmedi.' }, { status: 400 });
    }

    const content = fs.readFileSync(menuFilePath, 'utf-8');
    const data = JSON.parse(content);
    const storedHash = data.admin?.sifreHash || hashPassword('sir1234');
    const inputHash = hashPassword(sifre);

    if (inputHash === storedHash) {
      const token = crypto.randomBytes(16).toString('hex');
      return NextResponse.json({ basarili: true, token, mesaj: 'Giriş başarılı.' });
    } else {
      return NextResponse.json({ basarili: false, mesaj: 'Hatalı şifre!' }, { status: 401 });
    }
  } catch (error) {
    return NextResponse.json({ basarili: false, mesaj: 'Sunucu hatası.' }, { status: 500 });
  }
}

