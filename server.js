const { createServer } = require('http');
const { parse } = require('url');
const express = require('express');
const next = require('next');

const dev = process.env.NODE_ENV !== 'production';
const hostname = '0.0.0.0';
const port = parseInt(process.env.PORT || '3000', 10);
const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true);
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Next.js Server Error:', req.url, err);
      res.statusCode = 500;
      res.end('Internal Server Error');
    }
  }).listen(port, (err) => {
  const server = express();

  // Next.js isteklerini işle
  server.all('*', (req, res) => {
    return handle(req, res);
  });

  server.listen(port, (err) => {
    if (err) throw err;
    console.log(`> CAFE SIR Next.js Server is running on port ${port}`);
    console.log(`> CAFE SIR Express & Next.js Sunucusu ${port} portunda çalışıyor.`);
  });
}).catch((err) => {
  console.error('Sunucu başlatma hatası:', err);
});

