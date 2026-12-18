/**
 * ============================================================================
 * INVITATION TEMPLATE REGISTRY
 * ============================================================================
 * HOW TO ADD A NEW INVITATION TEMPLATE FOLDER IN 3 EASY STEPS:
 *
 * 1. Duplicate any folder inside `src/templates/` (e.g., `wedding-ivory-gold`)
 *    and rename it to your new template ID (e.g., `wedding-minimal-floral`).
 * 2. Edit `template.html`, `template.css`, and `template.js` inside that new
 *    folder using `{{placeholder}}` tags, and update `index.ts` with its
 *    title, category, price, fields, and image slots.
 * 3. Import your new template below and add it to `INVITATION_TEMPLATES`.
 * ============================================================================
 */

import type { CategoryFilter } from '../config/storeConfig';
import type { InvitationTemplate } from '../types/invitation';
import { birthdayChampagneTemplate } from './birthday-champagne';
import { celebrationGardenTemplate } from './celebration-garden';
import { corporateGalaTemplate } from './corporate-gala';
import { weddingIvoryGoldTemplate } from './wedding-ivory-gold';
import { weddingLotusTemplate } from './wedding-lotus';

  


export const INVITATION_TEMPLATES: InvitationTemplate[] = [
  weddingIvoryGoldTemplate,
  birthdayChampagneTemplate,
  celebrationGardenTemplate,
  corporateGalaTemplate,
  weddingLotusTemplate
  
 
];

/**
 * Finds a single invitation template by its unique ID.
 */
export function getTemplateById(id: string): InvitationTemplate | undefined {
  return INVITATION_TEMPLATES.find((template) => template.id === id);
}

/**
 * Returns templates matching the selected category tab ("All" returns all).
 */
export function getTemplatesByCategory(category: CategoryFilter): InvitationTemplate[] {
  if (category === 'All') {
    return INVITATION_TEMPLATES;
  }
  return INVITATION_TEMPLATES.filter((template) => template.category === category);
}
