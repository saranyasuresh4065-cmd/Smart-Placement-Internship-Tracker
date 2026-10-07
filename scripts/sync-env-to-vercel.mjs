// scripts/sync-env-to-vercel.mjs
// Safely uploads all required environment variables to the linked Vercel project via stdin.
// CRITICAL: NEVER logs or prints secret values.

import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const envPath = path.join(rootDir, '.env.local');

if (!fs.existsSync(envPath)) {
  console.error('❌ .env.local not found.');
  process.exit(1);
}

const envContent = fs.readFileSync(envPath, 'utf8');
const lines = envContent.split(/\r?\n/);
const envVars = {};

let currentKey = null;
let currentValue = '';
let inMultiLine = false;

for (const line of lines) {
  const trimmed = line.trim();
  if (!inMultiLine && (trimmed.startsWith('#') || trimmed === '')) continue;

  if (!inMultiLine) {
    const eqIdx = line.indexOf('=');
    if (eqIdx !== -1) {
      const key = line.slice(0, eqIdx).trim();
      let val = line.slice(eqIdx + 1).trim();

      if (val.startsWith('"') && !val.endsWith('"')) {
        inMultiLine = true;
        currentKey = key;
        currentValue = val.slice(1);
      } else {
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        }
        envVars[key] = val;
      }
    }
  } else {
    if (line.endsWith('"')) {
      currentValue += '\n' + line.slice(0, -1);
      envVars[currentKey] = currentValue;
      inMultiLine = false;
      currentKey = null;
      currentValue = '';
    } else {
      currentValue += '\n' + line;
    }
  }
}

const keysToSync = [
  'NEXT_PUBLIC_FIREBASE_API_KEY',
  'NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN',
  'NEXT_PUBLIC_FIREBASE_PROJECT_ID',
  'NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET',
  'NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID',
  'NEXT_PUBLIC_FIREBASE_APP_ID',
  'FIREBASE_PROJECT_ID',
  'FIREBASE_CLIENT_EMAIL',
  'FIREBASE_PRIVATE_KEY',
  'PAYMENT_PROVIDER',
  'NEXT_PUBLIC_APP_URL'
];

// Optional keys if present
if (envVars['RAZORPAY_KEY_ID']) keysToSync.push('RAZORPAY_KEY_ID');
if (envVars['RAZORPAY_KEY_SECRET']) keysToSync.push('RAZORPAY_KEY_SECRET');
if (envVars['OPENAI_API_KEY']) keysToSync.push('OPENAI_API_KEY');

const vercelBin = path.join(rootDir, 'node_modules', '.bin', process.platform === 'win32' ? 'vercel.cmd' : 'vercel');

function uploadVar(key, value) {
  return new Promise((resolve, reject) => {
    // For FIREBASE_PRIVATE_KEY, ensure formatted with literal newlines
    let formattedVal = value;
    if (key === 'FIREBASE_PRIVATE_KEY') {
      formattedVal = formattedVal.replace(/\\n/g, '\n');
    }

    const isPublic = key.startsWith('NEXT_PUBLIC_');
    const typeArg = isPublic ? ['--type', 'config'] : ['--type', 'secret'];

    const proc = spawn(vercelBin, ['env', 'add', key, 'production,preview', ...typeArg, '--yes', '--force'], {
      cwd: rootDir,
      stdio: ['pipe', 'pipe', 'pipe'],
      shell: true
    });

    let output = '';
    proc.stdout?.on('data', (d) => { output += d.toString(); });
    proc.stderr?.on('data', (d) => { output += d.toString(); });

    proc.on('close', (code) => {
      if (code === 0) {
        console.log(`  ✓ Synced to Vercel: ${key}`);
        resolve();
      } else {
        console.error(`  ❌ Failed to sync ${key}: ${output}`);
        reject(new Error(`Failed with code ${code}`));
      }
    });

    proc.stdin.write(formattedVal);
    proc.stdin.end();
  });
}

console.log('\n--- Syncing Environment Variables to Vercel Project ---');
for (const key of keysToSync) {
  const val = envVars[key];
  if (!val) {
    console.log(`  ⚠️  Skipping ${key} (not set in .env.local)`);
    continue;
  }
  await uploadVar(key, val);
}
console.log('--- All Environment Variables Synced Successfully! ---\n');
