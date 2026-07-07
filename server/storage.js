import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, 'data');
const messagesFile = path.join(dataDir, 'contact-messages.json');
const supportFile = path.join(dataDir, 'support-exchanges.json');

async function ensureJsonFile(filePath) {
  await mkdir(dataDir, { recursive: true });

  try {
    await readFile(filePath, 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }

    await writeFile(filePath, '[]\n', 'utf8');
  }
}

export async function readContactMessages() {
  await ensureJsonFile(messagesFile);
  const raw = await readFile(messagesFile, 'utf8');
  return JSON.parse(raw);
}

export async function saveContactMessage(message) {
  const messages = await readContactMessages();
  const nextMessage = {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    ...message,
  };

  messages.unshift(nextMessage);
  await writeFile(messagesFile, `${JSON.stringify(messages, null, 2)}\n`, 'utf8');

  return nextMessage;
}

export async function readSupportExchanges() {
  await ensureJsonFile(supportFile);
  const raw = await readFile(supportFile, 'utf8');
  return JSON.parse(raw);
}

export async function saveSupportExchange(exchange) {
  const exchanges = await readSupportExchanges();
  const nextExchange = {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    ...exchange,
  };

  exchanges.unshift(nextExchange);
  await writeFile(supportFile, `${JSON.stringify(exchanges, null, 2)}\n`, 'utf8');

  return nextExchange;
}
