'use strict';

const http = require('node:http');
const { conflito } = require('./horarios');

const APP_VERSION = process.env.APP_VERSION || '1.0.0';
const APP_BUILD = process.env.APP_BUILD || 'local';

function createServer() {
  return http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');

    if (url.pathname === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ status: 'ok', version: APP_VERSION, build: APP_BUILD }));
      return;
    }

    if (url.pathname === '/api/conflito') {
      const a = {
        dia: Number(url.searchParams.get('diaA') || 1),
        inicio: Number(url.searchParams.get('inicioA') || 8),
        fim: Number(url.searchParams.get('fimA') || 10),
      };
      const b = {
        dia: Number(url.searchParams.get('diaB') || 1),
        inicio: Number(url.searchParams.get('inicioB') || 10),
        fim: Number(url.searchParams.get('fimB') || 12),
      };
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ a, b, conflito: conflito(a, b) }));
      return;
    }

    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(`<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Gestão de Horários</title>
  <style>
    body { font-family: sans-serif; max-width: 640px; margin: 40px auto; padding: 0 16px; color: #1e293b; }
    .badge { display: inline-block; background: #1d4ed8; color: #fff; padding: 4px 10px; border-radius: 6px; font-size: 14px; }
    .card { border: 1px solid #cbd5e1; border-radius: 8px; padding: 16px; margin-top: 20px; }
    code { background: #f1f5f9; padding: 2px 6px; border-radius: 4px; }
  </style>
</head>
<body>
  <h1>Gestão de Horários — Produção</h1>
  <p>Versão publicada: <span class="badge">v${APP_VERSION} (build #${APP_BUILD})</span></p>
  <div class="card">
    <p>Aplicação em execução com sucesso após aprovação nos testes do Jenkins.</p>
    <H1>Alteração realizada em produção pelo Jenkins</H1>
  
    <p>Health check: <a href="/health"><code>/health</code></a></p>
    <p>Teste de conflito: <a href="/api/conflito?diaA=1&inicioA=8&fimA=10&diaB=1&inicioB=9&fimB=11"><code>/api/conflito</code></a></p>
  </div>
</body>
</html>`);
  });
}

/* node:coverage disable */
if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  createServer().listen(port, '0.0.0.0', () => {
    console.log(`Aplicação v${APP_VERSION} (build #${APP_BUILD}) rodando na porta ${port}`);
  });
}
/* node:coverage enable */

module.exports = { createServer };
