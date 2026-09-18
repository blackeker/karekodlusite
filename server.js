const express = require('express');
const next = require('next');

const dev = process.env.NODE_ENV !== 'production';
const hostname = '0.0.0.0';
const port = parseInt(process.env.PORT || '3000', 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();
const server = express();

server.all('*', (req, res) => {
  return handle(req, res);
});

app.prepare()
  .then(() => {
    server.listen(port, (err) => {
      if (err) throw err;
      console.log(`> CAFE SIR Next.js Server is running on port ${port}`);
      console.log(`> CAFE SIR Express & Next.js Sunucusu ${port} portunda çalışıyor.`);
    });
  })
  .catch((err) => {
    console.error('Sunucu başlatma hatası:', err);
  });