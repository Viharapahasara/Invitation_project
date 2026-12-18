/**
 * ============================================================================
 * TEMPLATE MODULE: BOTANICAL GARDEN SOIRÉE
 * ============================================================================
 */

import type { InvitationTemplate } from '../../types/invitation';
import html from './template.html?raw';
import css from './template.css?raw';
import js from './template.js?raw';

const previewPhoto = '/src/assets/images/template_celebration_garden_1797581701728.jpg';

export const celebrationGardenTemplate: InvitationTemplate = {
  id: 'celebration-garden',
  title: 'Botanical Garden Soirée',
  category: 'Celebration',
  price: 2000,
  shortDescription:
    'Sunlit botanical invitation suited for engagement parties, baby showers, and outdoor family gatherings.',
  previewImage: previewPhoto,
  fields: [
    {
      key: 'occasionTag',
      label: 'Occasion Label',
      type: 'text',
      defaultValue: 'An Afternoon Garden Gathering',
      maxLength: 80,
    },
    {
      key: 'eventTitle',
      label: 'Event Title',
      type: 'text',
      defaultValue: 'Rohan & Dilani Engagement',
      maxLength: 100,
    },
    {
      key: 'welcomeMessage',
      label: 'Welcome Note',
      type: 'textarea',
      defaultValue:
        'Please join our families for high tea, live acoustic music, and an evening toast beneath the garden lights.',
      maxLength: 280,
    },
    {
      key: 'eventDate',
      label: 'Date',
      type: 'text',
      defaultValue: 'Sunday, April 11, 2027',
      maxLength: 60,
    },
    {
      key: 'eventTime',
      label: 'Time',
      type: 'text',
      defaultValue: '4:30 PM',
      maxLength: 60,
    },
    {
      key: 'venueName',
      label: 'Venue',
      type: 'text',
      defaultValue: 'Tintagel Garden Pavilion',
      maxLength: 100,
    },
  ],
  imageSlots: [
    {
      key: 'gardenPhoto',
      label: 'Event Photo',
      defaultUrl: previewPhoto,
      aspectHint: 'Landscape 4:3 recommended',
    },
  ],
  html,
  css,
  js,
};
