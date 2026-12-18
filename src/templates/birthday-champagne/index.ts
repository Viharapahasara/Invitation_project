/**
 * ============================================================================
 * TEMPLATE MODULE: CHAMPAGNE MILESTONE BIRTHDAY
 * ============================================================================
 */

import type { InvitationTemplate } from '../../types/invitation';
import html from './template.html?raw';
import css from './template.css?raw';
import js from './template.js?raw';

const previewPhoto = '/src/assets/images/template_birthday_champagne_1797581702053.jpg';

export const birthdayChampagneTemplate: InvitationTemplate = {
  id: 'birthday-champagne',
  title: 'Champagne Milestone Birthday',
  category: 'Birthday',
  price: 1800,
  shortDescription:
    'Candlelit evening birthday invitation featuring dark espresso tones, gold accents, and dinner details.',
  previewImage: previewPhoto,
  fields: [
    {
      key: 'milestoneLabel',
      label: 'Milestone Header',
      type: 'text',
      defaultValue: 'Celebrating 25 Years',
      maxLength: 60,
    },
    {
      key: 'honoreeName',
      label: 'Honoree Name',
      type: 'text',
      defaultValue: 'Senuri Perera',
      maxLength: 100,
    },
    {
      key: 'subtitle',
      label: 'Event Subtitle',
      type: 'text',
      defaultValue: 'An Intimate Candlelit Dinner & Toast',
      maxLength: 120,
    },
    {
      key: 'eventDate',
      label: 'Date',
      type: 'text',
      defaultValue: 'Saturday, March 20, 2027',
      maxLength: 60,
    },
    {
      key: 'eventTime',
      label: 'Time',
      type: 'text',
      defaultValue: '7:30 PM Onwards',
      maxLength: 60,
    },
    {
      key: 'venueName',
      label: 'Venue',
      type: 'text',
      defaultValue: 'The Barnhouse Terrace, Colombo',
      maxLength: 100,
    },
    {
      key: 'dressCode',
      label: 'Dress Code',
      type: 'text',
      defaultValue: 'Evening Smart Casual',
      maxLength: 60,
    },
    {
      key: 'hostNote',
      label: 'Host Note',
      type: 'textarea',
      defaultValue: 'Join us for dinner, music, and memories as we celebrate another wonderful year.',
      maxLength: 260,
    },
  ],
  imageSlots: [
    {
      key: 'portraitPhoto',
      label: 'Celebration Photo',
      defaultUrl: previewPhoto,
      aspectHint: 'Landscape 4:3 recommended',
    },
  ],
  html,
  css,
  js,
};
