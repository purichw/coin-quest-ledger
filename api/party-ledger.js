import { adminAuth, adminDb, json, readBody, SUPER_ADMIN_EMAIL } from './account-recovery-core.js';
import { runPartyLedger } from '../server/party-ledger.js';

async function emulatorDb() {
  const projectId = process.env.GCLOUD_PROJECT;
  if (projectId !== 'demo-coin-quest' || !process.env.FIRESTORE_EMULATOR_HOST || !process.env.FIREBASE_AUTH_EMULATOR_HOST) return null;
  const { getApps, initializeApp } = await import('firebase-admin/app');
  const { getFirestore } = await import('firebase-admin/firestore');
  if (!getApps().length) initializeApp({ projectId });
  return getFirestore();
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('allow', 'POST');
    return json(res, 405, { error: 'method-not-allowed' });
  }
  const match = /^Bearer\s+(\S+)$/i.exec(String(req.headers.authorization || ''));
  if (!match) return json(res, 401, { error: 'auth-required' });

  try {
    const db = await emulatorDb() || await adminDb();
    if (!db) return json(res, 503, { error: 'ledger-unavailable' });
    let token;
    try {
      token = await (await adminAuth()).verifyIdToken(match[1], true);
    } catch (_) {
      return json(res, 401, { error: 'auth-required' });
    }
    let body;
    try { body = await readBody(req, 1_150_000); }
    catch (_) { return json(res, 400, { error: 'invalid-request' }); }
    const superAdmin = token.email_verified === true && token.email?.toLowerCase() === SUPER_ADMIN_EMAIL;
    const result = await runPartyLedger(db, { uid: token.uid, superAdmin }, body);
    return json(res, 200, result);
  } catch (error) {
    if (error.status) return json(res, error.status, { error: error.message });
    if (error.code === 'VALIDATION') return json(res, 400, { error: error.message });
    console.error('Party Ledger operation failed', { code: error.code, name: error.name });
    return json(res, 500, { error: 'ledger-unavailable' });
  }
}
