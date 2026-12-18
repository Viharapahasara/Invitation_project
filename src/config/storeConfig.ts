/**
 * ============================================================================
 * STORE CONFIGURATION
 * ============================================================================
 * Edit this file to update your brand name, currency, bank transfer details,
 * WhatsApp number, and invitation categories in one place.
 */

export const STORE_CONFIG = {
  brandName: 'Atelier Invite',
  tagline: 'Bespoke Digital Invitations',
  heroImage: '/src/assets/images/hero_luxury_stationery_1797581703711.jpg',

  // Currency settings used across the storefront and checkout cards
  currency: 'LKR',

  // Bank transfer details displayed to customers at checkout & pending orders
  bankAccount: {
    bankName: 'Commercial Bank of Ceylon',
    accountName: 'Atelier Invite Studio',
    accountNumber: '8001 4920 3812',
    branch: 'Colombo City Branch',
    transferNote: 'Please include your Order Code in the bank transfer reference.',
  },

  // WhatsApp number (international format without "+" or spaces, e.g., 94771234567)
  whatsappNumber: '94770000000',
};

/**
 * Available invitation categories shown in the storefront filter bar.
 * Add a new category name here whenever you introduce a new category folder.
 */
export const INVITATION_CATEGORIES = [
  'All',
  'Wedding',
  'Birthday',
  'Celebration',
  'Corporate',
] as const;

export type CategoryFilter = (typeof INVITATION_CATEGORIES)[number];

/**
 * Formats a numeric price using the configured currency symbol and tabular style.
 */
export function formatPrice(amount: number): string {
  return `${STORE_CONFIG.currency} ${amount.toLocaleString('en-US')}`;
}

/**
 * Builds a pre-filled WhatsApp URL so the customer can send their payment receipt
 * along with their Order Code and template name in one click.
 */
export function buildWhatsAppReceiptUrl(
  orderCode: string,
  templateTitle: string,
  price: number
): string {
  const message = [
    `Hello ${STORE_CONFIG.brandName},`,
    `I have completed the bank transfer for my invitation order.`,
    ``,
    `Order Code: ${orderCode}`,
    `Template: ${templateTitle}`,
    `Amount: ${formatPrice(price)}`,
    ``,
    `Please find my payment receipt attached.`,
  ].join('\n');

  return `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
