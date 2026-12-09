'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { conflito } = require('../src/horarios');
const { createServer } = require('../src/server');

test('horários sobrepostos conflitam', () => {
  assert.equal(conflito({ dia: 1, inicio: 8, fim: 10 }, { dia: 1, inicio: 9, fim: 11 }), true);
});

test('horários separados não conflitam', () => {
  assert.equal(conflito({ dia: 1, inicio: 8, fim: 10 }, { dia: 1, inicio: 11, fim: 12 }), false);
});

test('horários adjacentes não conflitam', () => {
  assert.equal(conflito({ dia: 1, inicio: 8, fim: 10 }, { dia: 1, inicio: 10, fim: 12 }), false);
});

test('dias distintos não conflitam', () => {
  assert.equal(conflito({ dia: 1, inicio: 8, fim: 10 }, { dia: 2, inicio: 8, fim: 10 }), false);
});

test('endpoint /health responde 200 ok', async () => {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();

  try {
    const res = await fetch(`http://127.0.0.1:${port}/health`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.status, 'ok');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

async function comServidor(fn) {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  try {
    await fn(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('endpoint /api/conflito detecta conflito com os parâmetros informados', async () => {
  await comServidor(async (base) => {
    const res = await fetch(`${base}/api/conflito?diaA=1&inicioA=8&fimA=10&diaB=1&inicioB=9&fimB=11`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.conflito, true);
  });
});

test('endpoint /api/conflito usa valores padrão quando não há parâmetros', async () => {
  await comServidor(async (base) => {
    const res = await fetch(`${base}/api/conflito`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.deepEqual(body.a, { dia: 1, inicio: 8, fim: 10 });
    assert.equal(body.conflito, false);
  });
});

test('página inicial responde com HTML', async () => {
  await comServidor(async (base) => {
    const res = await fetch(`${base}/`);
    const html = await res.text();
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type'), /text\/html/);
    assert.match(html, /Gestão de Horários/);
  });
});