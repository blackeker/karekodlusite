import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const menuFilePath = path.join(process.cwd(), 'public', 'data', 'menu.json');

function hashPassword(pwd) {
  return crypto.createHash('sha256').update(pwd).digest('hex');
}

const DEFAULT_HASH = hashPassword('sir1234');

function readMenu() {
  const content = fs.readFileSync(menuFilePath, 'utf-8');
  const data = JSON.parse(content);
  if (!data.admin) {
    data.admin = { sifreHash: DEFAULT_HASH };
  }
  return data;
}

function saveMenu(data) {
  fs.writeFileSync(menuFilePath, JSON.stringify(data, null, 2), 'utf-8');
}

// GET: Public Menu JSON
export async function GET() {
  try {
    const data = readMenu();
    const publicData = JSON.parse(JSON.stringify(data));
    delete publicData.admin;
    return NextResponse.json(publicData);
  } catch (error) {
    return NextResponse.json({ error: 'Menü verisi okunamadı.' }, { status: 500 });
  }
}

// POST: Update Menu (Admin Auth Required)
export async function POST(request) {
  try {
    const body = await request.json();
    const { sifre, yeniVeri, yeniSifre } = body;

    const currentData = readMenu();
    const inputHash = hashPassword(sifre || '');

    if (inputHash !== currentData.admin.sifreHash) {
      return NextResponse.json({ basarili: false, mesaj: 'Yetkisiz erişim! Hatalı şifre.' }, { status: 403 });
    }

    if (yeniSifre && yeniSifre.trim().length >= 4) {
      yeniVeri.admin = { sifreHash: hashPassword(yeniSifre) };
    } else {
      yeniVeri.admin = currentData.admin;
    }

    saveMenu(yeniVeri);
    return NextResponse.json({ basarili: true, mesaj: 'Menü başarıyla güncellendi!' });
  } catch (error) {
    return NextResponse.json({ basarili: false, mesaj: 'Güncelleme sırasında hata oluştu.' }, { status: 500 });
  }
}

