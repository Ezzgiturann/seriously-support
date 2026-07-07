import http from 'node:http';
import { createSupportResponse } from './supportEngine.js';
import { readContactMessages, readSupportExchanges, saveContactMessage, saveSupportExchange } from './storage.js';
import { validateContactMessage } from './validators.js';

const port = Number(process.env.PORT || 4000);
const host = process.env.HOST || '127.0.0.1';
const allowedOrigins = new Set([
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]);

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    ...extraHeaders,
  });
  res.end(JSON.stringify(payload));
}

function sendCorsHeaders(req, res) {
  const origin = req.headers.origin;

  if (allowedOrigins.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }

  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

async function readJsonBody(req) {
  const chunks = [];

  for await (const chunk of req) {
    chunks.push(chunk);

    if (Buffer.concat(chunks).length > 32_000) {
      const error = new Error('Request body is too large.');
      error.statusCode = 413;
      throw error;
    }
  }

  if (chunks.length === 0) {
    return {};
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch (error) {
    error.statusCode = 400;
    throw error;
  }
}

async function handleRequest(req, res) {
  sendCorsHeaders(req, res);

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === 'GET' && url.pathname === '/api/health') {
    sendJson(res, 200, {
      ok: true,
      service: 'seriously-support-api',
      timestamp: new Date().toISOString(),
    });
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/contact-messages') {
    const messages = await readContactMessages();
    sendJson(res, 200, { messages });
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/support-exchanges') {
    const exchanges = await readSupportExchanges();
    sendJson(res, 200, { exchanges });
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/contact-messages') {
    const payload = await readJsonBody(req);
    const validation = validateContactMessage(payload);

    if (!validation.valid) {
      sendJson(res, 422, {
        message: 'Formdaki bazı alanları kontrol etmelisin.',
        errors: validation.errors,
      });
      return;
    }

    const savedMessage = await saveContactMessage(validation.data);
    sendJson(res, 201, {
      message: 'Mesajın alındı. En kısa sürede dönüş yapacağız.',
      contactMessage: savedMessage,
    });
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/support-chat') {
    const payload = await readJsonBody(req);
    const supportResponse = createSupportResponse(payload);

    if (!supportResponse.valid) {
      sendJson(res, 422, {
        message: 'Mesajı anlayabilmem için biraz daha bilgi gerekiyor.',
        errors: supportResponse.errors,
      });
      return;
    }

    const savedExchange = await saveSupportExchange(supportResponse.data);
    sendJson(res, 201, {
      reply: savedExchange.assistantMessage,
      tone: savedExchange.tone,
      suggestions: savedExchange.suggestions,
      exchangeId: savedExchange.id,
    });
    return;
  }

  sendJson(res, 404, { message: 'Endpoint bulunamadı.' });
}

const server = http.createServer((req, res) => {
  handleRequest(req, res).catch((error) => {
    const statusCode = error.statusCode || 500;
    const message = statusCode === 500 ? 'Sunucuda beklenmeyen bir hata oluştu.' : error.message;
    sendJson(res, statusCode, { message });
  });
});

server.listen(port, host, () => {
  console.log(`Seriously Support API http://${host}:${port} adresinde çalışıyor.`);
});
