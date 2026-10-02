// scripts/verify-firebase.mjs
// Local verification script to test Firebase credentials in .env.local
// CRITICAL: NEVER prints or logs secret keys or credentials.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const envPath = path.join(rootDir, '.env.local');

console.log('\n========================================');
console.log(' PlacementPilot — Firebase Config Check');
console.log('========================================\n');

if (!fs.existsSync(envPath)) {
  console.error('❌ .env.local file not found in project root.');
  console.log('   Please copy .env.example to .env.local and fill in your values.\n');
  process.exit(1);
}

// Basic parse of .env.local (avoiding external dependencies)
const envContent = fs.readFileSync(envPath, 'utf8');
const envVars = {};

const lines = envContent.split(/\r?\n/);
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

// 1. Verify Client Variables
console.log('--- 1. Client Web SDK Variables ---');
const clientKeys = [
  'NEXT_PUBLIC_FIREBASE_API_KEY',
  'NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN',
  'NEXT_PUBLIC_FIREBASE_PROJECT_ID',
  'NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET',
  'NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID',
  'NEXT_PUBLIC_FIREBASE_APP_ID'
];

let clientAllPresent = true;
for (const key of clientKeys) {
  const val = envVars[key];
  if (val && val.length > 0 && !val.includes('your-')) {
    console.log(`  ✓ ${key}: Configured (${val.length} chars)`);
  } else {
    console.log(`  ❌ ${key}: Missing or contains placeholder`);
    clientAllPresent = false;
  }
}

// 2. Verify Admin SDK Variables
console.log('\n--- 2. Server Admin SDK Variables ---');
const adminProjectId = envVars['FIREBASE_PROJECT_ID'];
const adminClientEmail = envVars['FIREBASE_CLIENT_EMAIL'];
let adminPrivateKey = envVars['FIREBASE_PRIVATE_KEY'];

let adminVarsPresent = true;

if (adminProjectId && adminProjectId.length > 0 && !adminProjectId.includes('your-')) {
  console.log(`  ✓ FIREBASE_PROJECT_ID: Configured`);
} else {
  console.log(`  ❌ FIREBASE_PROJECT_ID: Missing or contains placeholder`);
  adminVarsPresent = false;
}

if (adminClientEmail && adminClientEmail.includes('@') && !adminClientEmail.includes('your-')) {
  console.log(`  ✓ FIREBASE_CLIENT_EMAIL: Configured`);
} else {
  console.log(`  ❌ FIREBASE_CLIENT_EMAIL: Missing or contains placeholder`);
  adminVarsPresent = false;
}

if (adminPrivateKey) {
  if ((adminPrivateKey.startsWith('"') && adminPrivateKey.endsWith('"')) || 
      (adminPrivateKey.startsWith("'") && adminPrivateKey.endsWith("'"))) {
    adminPrivateKey = adminPrivateKey.slice(1, -1);
  }
  adminPrivateKey = adminPrivateKey.replace(/\\n/g, '\n');

  const hasHeader = adminPrivateKey.includes('-----' + 'BEGIN PRIVATE KEY' + '-----');
  const hasFooter = adminPrivateKey.includes('-----' + 'END PRIVATE KEY' + '-----');
  const hasSufficientLength = adminPrivateKey.length > 100;

  if (hasHeader && hasFooter && hasSufficientLength) {
    console.log(`  ✓ FIREBASE_PRIVATE_KEY: Valid PEM structure detected`);
  } else {
    console.log(`  ❌ FIREBASE_PRIVATE_KEY: Invalid structure (must contain BEGIN/END PRIVATE KEY markers)`);
    adminVarsPresent = false;
  }
} else {
  console.log(`  ❌ FIREBASE_PRIVATE_KEY: Missing or empty`);
  adminVarsPresent = false;
}

// 3. Test Admin SDK Initialization
console.log('\n--- 3. Testing Firebase Admin SDK Initialization ---');
if (adminVarsPresent) {
  try {
    const { initializeApp, cert, getApps, deleteApp } = await import('firebase-admin/app');
    
    // Clear any previous test apps
    for (const app of getApps()) {
      await deleteApp(app);
    }

    const testApp = initializeApp({
      credential: cert({
        projectId: adminProjectId,
        clientEmail: adminClientEmail,
        privateKey: adminPrivateKey,
      }),
      projectId: adminProjectId,
    }, 'test-init-app');

    const { getAuth } = await import('firebase-admin/auth');
    const { getFirestore } = await import('firebase-admin/firestore');
    
    const auth = getAuth(testApp);
    const firestore = getFirestore(testApp);

    if (auth && firestore) {
      console.log('  ✅ SUCCESS: Firebase Admin SDK initialized successfully with your service account!');
    }
    
    await deleteApp(testApp);
  } catch (err) {
    console.error('  ❌ FAILED to initialize Firebase Admin SDK.');
    console.error(`     Error reason: ${err.message}`);
    console.log('\n  Tip: Ensure the private key was copied with newlines intact, or with \\n escapes inside double quotes.');
  }
} else {
  console.log('  ⚠️  Skipping Admin SDK init test until all 3 admin variables are filled in .env.local.');
}

console.log('\n========================================\n');
