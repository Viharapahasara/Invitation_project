/**
 * ============================================================================
 * INVITATION FIRESTORE SERVICE
 * ============================================================================
 * Handles all Firestore operations for user profiles and purchased invitations.
 *
 * Key Security Concept:
 * - `canAccess` is ALWAYS initialized to `false` when a user creates an order.
 * - Client updates are restricted to `details` and `images` only.
 * - The store owner verifies payment via WhatsApp and toggles `canAccess` to
 *   `true` directly inside the Firebase Console.
 */

import type { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  InvitationRsvp,
  InvitationTemplate,
  PurchasedInvitation,
} from '../types/invitation';

const INVITATIONS_COLLECTION = 'invitations';
const RSVPS_SUBCOLLECTION = 'rsvps';
const USERS_COLLECTION = 'users';

/**
 * Generates a short, easy-to-read order reference code (e.g., "INV-4829")
 * for bank transfer notes and WhatsApp receipts.
 */
function generateOrderCode(): string {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `INV-${randomDigits}`;
}

/**
 * Builds the shareable public guest link for an invitation document ID.
 */
export function buildShareableInviteUrl(invitationId: string): string {
  const baseUrl = window.location.origin;
  return `${baseUrl}/#/invite/${invitationId}`;
}

/**
 * Saves or refreshes the signed-in user's profile document in Firestore.
 */
export async function syncUserProfile(user: User): Promise<void> {
  const path = `${USERS_COLLECTION}/${user.uid}`;
  try {
    const userRef = doc(db, USERS_COLLECTION, user.uid);
    const existing = await getDoc(userRef);

    if (!existing.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        displayName: (user.displayName || 'Customer').slice(0, 120),
        email: (user.email || '').slice(0, 160),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(userRef, {
        displayName: (user.displayName || 'Customer').slice(0, 120),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Creates a new purchased invitation order in Firestore with `canAccess: false`.
 * Returns the newly created document ID and generated order code.
 */
export async function createInvitationOrder(
  user: User,
  template: InvitationTemplate,
  details: Record<string, string>,
  images: Record<string, string>
): Promise<{ id: string; orderCode: string }> {
  const orderCode = generateOrderCode();
  const payload = {
    ownerId: user.uid,
    ownerName: (user.displayName || 'Customer').slice(0, 120),
    orderCode,
    templateId: template.id,
    templateTitle: template.title.slice(0, 120),
    price: template.price,
    canAccess: false,
    details,
    images,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(collection(db, INVITATIONS_COLLECTION), payload);
    return { id: docRef.id, orderCode };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, INVITATIONS_COLLECTION);
  }
}

/**
 * Subscribes in real time to all invitations owned by the signed-in user.
 * Because `onSnapshot` is used here, flipping `canAccess: true` in Firebase
 * Console immediately unlocks the invitation inside the user's dashboard.
 */
export function subscribeUserInvitations(
  uid: string,
  onData: (items: PurchasedInvitation[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const liveQuery = query(
    collection(db, INVITATIONS_COLLECTION),
    where('ownerId', '==', uid),
    limit(50)
  );

  return onSnapshot(
    liveQuery,
    (snapshot) => {
      const records: PurchasedInvitation[] = snapshot.docs.map((snap) => {
        const data = snap.data();
        return {
          id: snap.id,
          ownerId: String(data.ownerId ?? ''),
          ownerName: String(data.ownerName ?? ''),
          orderCode: String(data.orderCode ?? ''),
          templateId: String(data.templateId ?? ''),
          templateTitle: String(data.templateTitle ?? ''),
          price: Number(data.price ?? 0),
          canAccess: Boolean(data.canAccess),
          details: (data.details as Record<string, string>) || {},
          images: (data.images as Record<string, string>) || {},
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        };
      });

      onData(records);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, INVITATIONS_COLLECTION);
      } catch (wrappedError) {
        onError(wrappedError instanceof Error ? wrappedError : new Error('Failed to load invitations.'));
      }
    }
  );
}

/**
 * Saves updated text placeholders and images for an invitation owned by the user.
 * Never modifies `canAccess` or `ownerId`.
 */
export async function updateInvitationContent(
  invitationId: string,
  details: Record<string, string>,
  images: Record<string, string>
): Promise<void> {
  const path = `${INVITATIONS_COLLECTION}/${invitationId}`;
  try {
    await updateDoc(doc(db, INVITATIONS_COLLECTION, invitationId), {
      details,
      images,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/**
 * Fetches a single invitation by ID for the public guest viewer (`/#/invite/:id`).
 * Returns `{ status: 'active', invitation }` when `canAccess` is true, or
 * `{ status: 'locked' }` when access is disabled or permission is denied.
 */
export async function fetchPublicInvitation(
  invitationId: string
): Promise<
  | { status: 'active'; invitation: PurchasedInvitation }
  | { status: 'locked' }
  | { status: 'not_found' }
> {
  const path = `${INVITATIONS_COLLECTION}/${invitationId}`;
  try {
    const snap = await getDoc(doc(db, INVITATIONS_COLLECTION, invitationId));
    if (!snap.exists()) {
      return { status: 'not_found' };
    }

    const data = snap.data();
    if (!data.canAccess) {
      return { status: 'locked' };
    }

    return {
      status: 'active',
      invitation: {
        id: snap.id,
        ownerId: String(data.ownerId ?? ''),
        ownerName: String(data.ownerName ?? ''),
        orderCode: String(data.orderCode ?? ''),
        templateId: String(data.templateId ?? ''),
        templateTitle: String(data.templateTitle ?? ''),
        price: Number(data.price ?? 0),
        canAccess: Boolean(data.canAccess),
        details: (data.details as Record<string, string>) || {},
        images: (data.images as Record<string, string>) || {},
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      },
    };
  } catch (error) {
    // Permission denied happens naturally when a guest visits a pending (`canAccess: false`) link
    if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
      return { status: 'locked' };
    }
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/**
 * Submits a guest's universal "Accept Invitation" (RSVP) response under
 * `/invitations/{invitationId}/rsvps`. Works for any template without needing
 * RSVP code inside the template itself.
 */
export async function submitInvitationRsvp(
  invitationId: string,
  guestName: string,
  guestCount: number,
  message: string
): Promise<string> {
  const path = `${INVITATIONS_COLLECTION}/${invitationId}/${RSVPS_SUBCOLLECTION}`;
  const cleanName = guestName.trim().slice(0, 100);
  const cleanCount = Math.min(20, Math.max(1, Math.round(guestCount)));
  const cleanMessage = message.trim().slice(0, 300);

  if (!cleanName) {
    throw new Error('Please enter your name before accepting.');
  }

  try {
    const docRef = await addDoc(
      collection(db, INVITATIONS_COLLECTION, invitationId, RSVPS_SUBCOLLECTION),
      {
        guestName: cleanName,
        guestCount: cleanCount,
        message: cleanMessage,
        createdAt: serverTimestamp(),
      }
    );
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/**
 * Subscribes in real time to guest Accept / RSVP responses for an invitation
 * owned by the signed-in user.
 */
export function subscribeInvitationRsvps(
  invitationId: string,
  onData: (rsvps: InvitationRsvp[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = `${INVITATIONS_COLLECTION}/${invitationId}/${RSVPS_SUBCOLLECTION}`;
  const rsvpQuery = query(
    collection(db, INVITATIONS_COLLECTION, invitationId, RSVPS_SUBCOLLECTION),
    limit(100)
  );

  return onSnapshot(
    rsvpQuery,
    (snapshot) => {
      const items: InvitationRsvp[] = snapshot.docs.map((snap) => {
        const data = snap.data();
        return {
          id: snap.id,
          guestName: String(data.guestName ?? ''),
          guestCount: Number(data.guestCount ?? 1),
          message: String(data.message ?? ''),
          createdAt: data.createdAt,
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrappedError) {
        onError(
          wrappedError instanceof Error ? wrappedError : new Error('Failed to load RSVPs.')
        );
      }
    }
  );
}
