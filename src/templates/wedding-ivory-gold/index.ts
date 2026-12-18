/**
 * ============================================================================
 * TEMPLATE MODULE: IVORY & GOLD WEDDING SUITE
 * ============================================================================
 * Connects the raw HTML, CSS, and JS files with editable form fields and
 * image slots for the storefront and user dashboard.
 */

import type { InvitationTemplate } from '../../types/invitation';
import html from './template.html?raw';
import css from './template.css?raw';
import js from './template.js?raw';

const previewPhoto = '/src/assets/images/template_wedding_ivory_1797581703447.jpg';

export const weddingIvoryGoldTemplate: InvitationTemplate = {
  id: 'wedding-ivory-gold',
  title: 'Ivory & Gold Wedding Suite',
  category: 'Wedding',
  price: 2500,
  shortDescription:
    'Interactive envelope-reveal wedding suite with full-bleed couple portrait, ceremony schedule, and live countdown.',
  previewImage: previewPhoto,
  fields: [
    {
      key: 'kicker',
      label: 'Header Subtitle',
      type: 'text',
      defaultValue: 'Together With Their Families',
      maxLength: 80,
    },
    {
      key: 'coupleNames',
      label: 'Couple Names',
      type: 'text',
      defaultValue: 'Kavindu & Nethmi',
      hint: 'Supports English, Sinhala, or Tamil text',
      maxLength: 100,
    },
    {
      key: 'storyMessage',
      label: 'Invitation Message',
      type: 'textarea',
      defaultValue:
        'Joyfully invite you to share in our wedding ceremony and celebrate the beginning of our new chapter together.',
      maxLength: 320,
    },
    {
      key: 'eventDate',
      label: 'Wedding Date',
      type: 'text',
      defaultValue: '2027-02-14',
      hint: 'Use YYYY-MM-DD (e.g. 2027-02-14) to enable automatic countdown',
      maxLength: 60,
    },
    {
      key: 'eventTime',
      label: 'Ceremony Time',
      type: 'text',
      defaultValue: '9:30 AM Poruwa Ceremony',
      maxLength: 80,
    },
    {
      key: 'venueName',
      label: 'Venue Name',
      type: 'text',
      defaultValue: 'Galle Face Hotel — Grand Ballroom',
      maxLength: 100,
    },
    {
      key: 'venueAddress',
      label: 'Venue Address',
      type: 'text',
      defaultValue: '2 Galle Road, Colombo 03',
      maxLength: 140,
    },
  ],
  imageSlots: [
    {
      key: 'coverPhoto',
      label: 'Couple or Cover Photo',
      defaultUrl: previewPhoto,
      aspectHint: 'Landscape 4:3 recommended',
    },
  ],
  html,
  css,
  js,
};
