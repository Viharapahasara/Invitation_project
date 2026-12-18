/**
 * ============================================================================
 * INVITATION TYPES & INTERFACES
 * ============================================================================
 * Shared TypeScript types for modular HTML/CSS/JS templates and Firestore
 * purchased invitation records.
 */

export type InvitationCategory = 'Wedding' | 'Birthday' | 'Celebration' | 'Corporate';

/**
 * Describes one editable text field inside a template (maps to {{key}}).
 */
export interface TemplateField {
  /** Placeholder key used in template.html (e.g., "coupleNames" -> {{coupleNames}}) */
  key: string;
  /** Human-friendly label shown in the customer editor */
  label: string;
  /** Input control type */
  type: 'text' | 'textarea' | 'date' | 'time';
  /** Sample default text used for live preview before customization */
  defaultValue: string;
  /** Short helper hint shown below the input */
  hint?: string;
  /** Maximum character length enforced in UI & Firestore rules */
  maxLength?: number;
}

/**
 * Describes one customizable image slot inside a template (maps to {{key}}).
 */
export interface TemplateImageSlot {
  /** Placeholder key used in template.html <img src="{{key}}"> */
  key: string;
  /** Human-friendly label shown in the image uploader */
  label: string;
  /** Default preview image path */
  defaultUrl: string;
  /** Recommended aspect ratio hint for the user */
  aspectHint: string;
}

/**
 * Complete definition of a modular HTML/CSS/JS invitation template folder.
 */
export interface InvitationTemplate {
  id: string;
  title: string;
  category: InvitationCategory;
  price: number;
  shortDescription: string;
  /** Card thumbnail image shown in the marketplace grid */
  previewImage: string;
  /** Editable text placeholders */
  fields: TemplateField[];
  /** Editable photo/image placeholders */
  imageSlots: TemplateImageSlot[];
  /** Raw HTML string with {{placeholder}} tokens */
  html: string;
  /** Raw CSS string injected into the invitation <style> tag */
  css: string;
  /** Raw JS string executed inside the invitation <script> tag */
  js: string;
}

/**
 * Firestore document shape for a customer's purchased invitation.
 * Note: `canAccess` starts as `false` and is flipped to `true` by the admin
 * inside the Firebase Console after verifying the customer's payment receipt.
 */
export interface PurchasedInvitation {
  id: string;
  ownerId: string;
  ownerName: string;
  /** Short human-readable reference code (e.g., "INV-4821") */
  orderCode: string;
  templateId: string;
  templateTitle: string;
  price: number;
  /** Controls whether the invitation is unlocked for live sharing & full use */
  canAccess: boolean;
  /** Map of placeholder key -> user text (supports English, Sinhala, Tamil, etc.) */
  details: Record<string, string>;
  /** Map of image slot key -> compressed data URL or external image URL */
  images: Record<string, string>;
  createdAt?: unknown;
  updatedAt?: unknown;
}

/**
 * Firestore document shape for a guest's universal Accept / RSVP submission
 * stored under `/invitations/{invitationId}/rsvps/{rsvpId}`.
 */
export interface InvitationRsvp {
  id: string;
  guestName: string;
  guestCount: number;
  message: string;
  createdAt?: unknown;
}
