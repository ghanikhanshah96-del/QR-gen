/**
 * Remove an uploaded file after a valid removal request.
 *
 *   npm run remove-upload -- "<QR link or file id>"            (shows what would be removed)
 *   npm run remove-upload -- "<QR link or file id>" --confirm  (removes it)
 *
 * Accepts the full QR link (https://generateqrfast.com/f/<id>/#<key>) or just the id.
 * The key after # is ignored and never printed. Needs FIREBASE_SERVICE_ACCOUNT_KEY in .env.local.
 * Google Cloud keeps a recoverable copy for 7 days (bucket soft delete), then it is gone.
 */
import { cert, initializeApp } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';

const arg = process.argv[2] || '';
const confirm = process.argv.includes('--confirm');
const id = (arg.split('#')[0].match(/(?:\/f\/)?([A-Za-z0-9_-]{22})\/?$/) || [])[1];

if (!id) {
  console.error('Give the QR link or the 22-character file id. Example:\n  npm run remove-upload -- "https://generateqrfast.com/f/<id>/"');
  process.exit(1);
}

const app = initializeApp({
  credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)),
  storageBucket: 'generateqrfast.firebasestorage.app',
});
const db = getFirestore(app);
const file = getStorage(app).bucket().file(`uploads/${id}`);

const record = await db.doc(`files/${id}`).get();
const [exists] = await file.exists();

if (!record.exists && !exists) {
  console.log(`No upload found with id ${id}.`);
  process.exit(0);
}

const size = record.get('size') || 0;
const created = record.get('createdAt')?.toDate?.().toISOString() || 'unknown';
console.log(`File ${id}: ${record.get('kind') || 'unknown type'}, ${(size / 1048576).toFixed(2)} MB, uploaded ${created}, stored: ${exists ? 'yes' : 'no'}`);

if (!confirm) {
  console.log('Nothing removed. Run again with --confirm to remove it.');
  process.exit(0);
}

if (exists) await file.delete();
if (record.exists) {
  await db.doc(`files/${id}`).delete();
  await db.doc('limits/total').set({ bytes: FieldValue.increment(-size) }, { merge: true });
}
console.log('Removed. The QR link now shows "This file does not exist."');
