const express = require('express');
const next = require('next');

const dev = process.env.NODE_ENV !== 'production';
const hostname = '0.0.0.0';
const port = parseInt(process.env.PORT || '3000', 10);
const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = express();

  // Next.js isteklerini işle
  server.all('*', (req, res) => {
    return handle(req, res);
  });

  server.listen(port, (err) => {
    if (err) throw err;
    console.log(`> CAFE SIR Express & Next.js Sunucusu ${port} portunda çalışıyor.`);
  });
}).catch((err) => {
  console.error('Sunucu başlatma hatası:', err);
});
