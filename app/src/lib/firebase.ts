import { initializeApp, getApps, cert } from 'firebase-admin/app';

export function ensureFirebaseApp() {
    if (getApps().length === 0) {
        const credentialsJson = process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON;
        if (credentialsJson) {
            initializeApp({ credential: cert(JSON.parse(credentialsJson)) });
        } else {
            initializeApp();
        }
    }
}
