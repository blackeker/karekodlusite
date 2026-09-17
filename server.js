const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Static dosyaları public klasöründen sun
app.use(express.static(path.join(__dirname, 'public')));

// JSON verisi için API rotası (isteğe bağlı direkt JSON dosyasından da çekilebilir)
app.get('/api/menu', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'data', 'menu.json'));
});

// Tüm diğer rotaları index.html'e yönlendir (SPA desteği)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server ${PORT} portunda aktif! http://localhost:${PORT}`);
});

module.exports = app;
