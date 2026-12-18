/**
 * ============================================================================
 * TEMPLATE MODULE: FOUNDERS' EXECUTIVE GALA
 * ============================================================================
 */

import type { InvitationTemplate } from '../../types/invitation';
import html from './template.html?raw';
import css from './template.css?raw';
import js from './template.js?raw';

const previewPhoto = '/src/assets/images/template_corporate_gala_1797581704030.jpg';

export const corporateGalaTemplate: InvitationTemplate = {
  id: 'corporate-gala',
  title: "Founders' Executive Gala",
  category: 'Corporate',
  price: 3200,
  shortDescription:
    'Formal black-and-gold invitation designed for corporate galas, award ceremonies, and annual summits.',
  previewImage: previewPhoto,
  fields: [
    {
      key: 'organizationName',
      label: 'Organization / Host',
      type: 'text',
      defaultValue: 'Ceylon Heritage Group',
      maxLength: 80,
    },
    {
      key: 'galaTitle',
      label: 'Event Title',
      type: 'text',
      defaultValue: 'Annual Leadership & Founders Gala',
      maxLength: 100,
    },
    {
      key: 'invitationCopy',
      label: 'Invitation Statement',
      type: 'textarea',
      defaultValue:
        'You are cordially invited to join our executive leadership and partners for an evening celebrating innovation and excellence.',
      maxLength: 300,
    },
    {
      key: 'eventDate',
      label: 'Date',
      type: 'text',
      defaultValue: 'Friday, May 14, 2027',
      maxLength: 60,
    },
    {
      key: 'eventTime',
      label: 'Time',
      type: 'text',
      defaultValue: '7:00 PM Cocktails · 8:00 PM Dinner',
      maxLength: 80,
    },
    {
      key: 'venueName',
      label: 'Venue',
      type: 'text',
      defaultValue: 'Shangri-La Grand Ballroom, Colombo',
      maxLength: 100,
    },
    {
      key: 'attire',
      label: 'Dress Code',
      type: 'text',
      defaultValue: 'Black Tie / Formal',
      maxLength: 60,
    },
  ],
  imageSlots: [
    {
      key: 'galaPhoto',
      label: 'Event Banner Photo',
      defaultUrl: previewPhoto,
      aspectHint: 'Landscape 4:3 recommended',
    },
  ],
  html,
  css,
  js,
};
