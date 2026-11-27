import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

/** On Vercel the writable dir is /tmp; locally we use bot/data */
const dataDir =
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
    ? path.join(os.tmpdir(), 'avanti-wheel')
    : path.join(process.cwd(), 'data');

const spinsFile = path.join(dataDir, 'spins.json');

function ensure() {
  fs.mkdirSync(dataDir, { recursive: true });
  if (!fs.existsSync(spinsFile)) fs.writeFileSync(spinsFile, '[]', 'utf8');
}

export function loadSpins() {
  try {
    ensure();
    return JSON.parse(fs.readFileSync(spinsFile, 'utf8'));
  } catch {
    return [];
  }
}

export function saveSpins(rows) {
  ensure();
  fs.writeFileSync(spinsFile, JSON.stringify(rows, null, 2), 'utf8');
}

export function weekKey(date = new Date()) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${week}`;
}
