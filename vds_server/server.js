const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5050;
const VDS_SECRET_TOKEN = process.env.VDS_DB_TOKEN || 'cafesir_vds_secret_key_2026';

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Serve static image uploads
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// Data storage directories
const dataDir = path.join(__dirname, 'data');
const backupDir = path.join(__dirname, 'data', 'backups');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });

// Security token validation middleware
function authCheck(req, res, next) {
  const authHeader = req.headers['authorization'] || '';
  const token = authHeader.replace('Bearer ', '').trim();
  if (token && token === VDS_SECRET_TOKEN) {
    return next();
  }
  return res.status(401).json({ error: 'Yetkisiz Erisim - Gecersiz VDS Token' });
}

// 1. Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', server: 'CAFE SIR VDS Database Server', time: new Date().toISOString() });
});

// 2. Menu DB API
const menuFilePath = path.join(dataDir, 'menu.json');

app.get('/api/menu', authCheck, (req, res) => {
  try {
    if (fs.existsSync(menuFilePath)) {
      const content = fs.readFileSync(menuFilePath, 'utf-8');
      return res.json(JSON.parse(content));
    }
    res.status(404).json({ error: 'Menu verisi bulunamadi' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/menu', authCheck, (req, res) => {
  try {
    const data = req.body;
    if (!data) return res.status(400).json({ error: 'Veri bos' });

    // Save menu data
    fs.writeFileSync(menuFilePath, JSON.stringify(data, null, 2), 'utf-8');

    // Rotation backup
    const timeStr = new Date().toISOString().slice(0,19).replace(/[:T]/g, '_');
    fs.writeFileSync(path.join(backupDir, `menu_backup_${timeStr}.json`), JSON.stringify(data, null, 2));

    res.json({ basarili: true, mesaj: 'VDS Menü Verisi Başarıyla Kaydedildi' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. POS & Adisyon DB API
const posFilePath = path.join(dataDir, 'pos.json');

app.get('/api/pos', authCheck, (req, res) => {
  try {
    if (fs.existsSync(posFilePath)) {
      const content = fs.readFileSync(posFilePath, 'utf-8');
      return res.json(JSON.parse(content));
    }
    res.status(404).json({ error: 'POS verisi bulunamadi' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/pos', authCheck, (req, res) => {
  try {
    const data = req.body;
    if (!data) return res.status(400).json({ error: 'Veri bos' });

    // Save POS data
    fs.writeFileSync(posFilePath, JSON.stringify(data, null, 2), 'utf-8');

    // Rotation backup
    const timeStr = new Date().toISOString().slice(0,19).replace(/[:T]/g, '_');
    fs.writeFileSync(path.join(backupDir, `pos_backup_${timeStr}.json`), JSON.stringify(data, null, 2));

    res.json({ basarili: true, mesaj: 'VDS POS Verisi Başarıyla Kaydedildi' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Base64 Image Upload API
app.post('/api/upload', authCheck, (req, res) => {
  try {
    const { filename, base64 } = req.body;
    if (!base64) return res.status(400).json({ error: 'Base64 icerigi bos' });

    const ext = path.extname(filename || 'image.jpg') || '.jpg';
    const cleanName = `vds_${Date.now()}_${Math.random().toString(36).substring(7)}${ext}`;
    const targetPath = path.join(uploadsDir, cleanName);

    const buffer = Buffer.from(base64, 'base64');
    fs.writeFileSync(targetPath, buffer);

    const protocol = req.headers['x-forwarded-proto'] || req.protocol;
    const host = req.headers['host'];
    const imageUrl = `${protocol}://${host}/uploads/${cleanName}`;

    res.json({ basarili: true, url: imageUrl });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start Server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 CAFE SIR VDS Database Server running on port ${PORT}`);
  console.log(`🔑 Security Token: ${VDS_SECRET_TOKEN}`);
});
