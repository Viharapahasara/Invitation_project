/**
 * ============================================================================
 * FIREBASE INITIALIZATION & ERROR HANDLING
 * ============================================================================
 * Initializes Firebase Auth (Google Sign-In) and Cloud Firestore using the
 * project's explicit `firestoreDatabaseId`, plus startup connectivity testing
 * and structured Firestore error reporting.
 */

import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { doc, getDocFromServer, initializeFirestore } from 'firebase/firestore';

// Client Firebase configuration for project: invitation-lk-96b2e
const firebaseConfig = {
  apiKey: 'AIzaSyDU5Oz9V6Pk-7ukqrMhvyXINPF4oUUO43M',
  authDomain: 'invitation-lk-96b2e.firebaseapp.com',
  projectId: 'invitation-lk-96b2e',
  storageBucket: 'invitation-lk-96b2e.firebasestorage.app',
  messagingSenderId: '67337851441',
  appId: '1:67337851441:web:efefda87342e44b1213b10',
  measurementId: 'G-LSBD2DJ3CG',
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// Force long-polling so Firestore connects reliably inside sandboxed iframes
// and proxied browsers using the project's (default) Firestore database.
export const db = initializeFirestore(app, { experimentalForceLongPolling: true });
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

/**
 * Signs the user in with Google using a popup (required inside AI Studio iframe).
 */
export async function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

/**
 * Signs out the current authenticated user.
 */
export async function signOutUser() {
  return signOut(auth);
}

/**
 * Verifies Firestore connectivity once at startup to catch offline or
 * misconfigured database errors early.
 */
async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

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

/**
 * Wraps Firestore permission/network errors with structured context for
 * reliable debugging and ErrorBoundary surfacing.
 */
export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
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
