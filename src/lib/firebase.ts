import { Capacitor } from '@capacitor/core';
import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  browserLocalPersistence,
  getAuth,
  indexedDBLocalPersistence,
  initializeAuth,
  GoogleAuthProvider,
  setPersistence,
  type Auth,
} from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentSingleTabManager,
  type Firestore,
} from 'firebase/firestore';

function normalizeAuthDomain(rawAuthDomain: string, projectId: string): string {
  const stripped = rawAuthDomain.replace(/^https?:\/\//i, '').replace(/\/+$/, '').trim();
  if (!stripped || stripped === 'firebaseapp.com' || stripped === 'web.app') {
    return projectId ? `${projectId}.firebaseapp.com` : '';
  }
  return stripped;
}

const RAW_PROJECT_ID =
  import.meta.env.VITE_FIREBASE_PROJECT_ID || 'study-all-in-one';

export const firebaseConfig = {
  apiKey:
    import.meta.env.VITE_FIREBASE_API_KEY ||
    'AIzaSyAJXDAGB7XecElij61yuYOywV0M4T6xbNo',
  authDomain: normalizeAuthDomain(
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ||
      'study-all-in-one.firebaseapp.com',
    RAW_PROJECT_ID
  ),
  projectId: RAW_PROJECT_ID,
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ||
    'study-all-in-one.firebasestorage.app',
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '575752678296',
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID ||
    '1:575752678296:web:b64eea030c185daa1d99ed',
  measurementId:
    import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-9KJ3QWJZGX',
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId
);

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;

if (isFirebaseConfigured) {
  try {
    appInstance = getApps().length ? getApp() : initializeApp(firebaseConfig);
    // Inside the Android app, getAuth() can leave sign-in hanging, so set persistence up directly
    authInstance = Capacitor.isNativePlatform()
      ? initializeAuth(appInstance, { persistence: indexedDBLocalPersistence })
      : getAuth(appInstance);

    if (typeof window !== 'undefined' && !Capacitor.isNativePlatform()) {
      void setPersistence(authInstance, browserLocalPersistence).catch(() => {
        // Fallback gracefully if IndexedDB persistence is restricted
      });
    }

    try {
      dbInstance = initializeFirestore(appInstance, {
        experimentalAutoDetectLongPolling: true,
        localCache: persistentLocalCache({
          tabManager: persistentSingleTabManager(undefined),
        }),
      });
    } catch {
      dbInstance = getFirestore(appInstance);
    }
  } catch (error) {
    console.warn('Firebase initialization skipped:', error);
    appInstance = null;
    authInstance = null;
    dbInstance = null;
  }
}

export const app = appInstance;
export const auth = authInstance;
export const db = dbInstance;

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid,
      email: auth?.currentUser?.email,
      emailVerified: auth?.currentUser?.emailVerified,
      isAnonymous: auth?.currentUser?.isAnonymous,
      tenantId: auth?.currentUser?.tenantId,
      providerInfo:
        auth?.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionCheckStarted = false;

export async function validateFirestoreConnection(): Promise<void> {
  if (!db || connectionCheckStarted || typeof window === 'undefined') return;
  connectionCheckStarted = true;
  if (typeof navigator !== 'undefined' && !navigator.onLine) return;

  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
