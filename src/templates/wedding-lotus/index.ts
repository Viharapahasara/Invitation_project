import type { InvitationTemplate } from '../../types/invitation';
import html from './template.html?raw';
import css from './template.css?raw';
import js from './template.js?raw';

export const weddingLotusTemplate: InvitationTemplate = {
  id: 'wedding-lotus',
  title: 'Lotus Heritage Suite',
  category: 'Wedding',
  price: 2500,
  shortDescription: 'Traditional floral wedding invitation with gold accents and live countdown.',
  previewImage: '/src/assets/images/template_wedding_ivory_1797581703447.jpg',
  fields: [
    { key: 'inviteHeading', label: 'Invitation Heading', type: 'text', defaultValue: 'Together with their families', maxLength: 80 },
    { key: 'coupleNames', label: 'Couple Names', type: 'text', defaultValue: 'Kasun & Amaya', maxLength: 100 },
    { key: 'weddingDate', label: 'Wedding Date (Display)', type: 'text', defaultValue: 'Saturday, August 14, 2027', maxLength: 60 },
    { key: 'eventDateISO', label: 'Countdown Target Date (ISO)', type: 'text', defaultValue: '2027-08-14T09:30:00+05:30', maxLength: 40 },
    { key: 'inviteMessage', label: 'Invitation Message', type: 'textarea', defaultValue: 'We joyfully invite you to celebrate our love and share in the beginning of our new chapter together.', maxLength: 300 },
    { key: 'venueName', label: 'Venue Name', type: 'text', defaultValue: 'The Kingsbury Hotel', maxLength: 80 },
    { key: 'venueAddress', label: 'Venue Address', type: 'text', defaultValue: '48 Janadhipathi Mawatha, Colombo 01', maxLength: 120 },
    { key: 'eventTime', label: 'Event Time', type: 'text', defaultValue: 'Poruwa Ceremony at 9:30 AM | Reception to follow', maxLength: 100 },
    { key: 'dressCode', label: 'Dress Code', type: 'text', defaultValue: 'Formal / Traditional Sri Lankan Attire', maxLength: 80 },
    { key: 'rsvpNote', label: 'RSVP Note', type: 'text', defaultValue: 'Kindly confirm your presence on or before July 31, 2027.', maxLength: 150 },
  ],
  imageSlots: [
    { key: 'coverPhoto', label: 'Cover Photo', defaultUrl: '/src/assets/images/template_wedding_ivory_1797581703447.jpg', aspectHint: '4:3' },
  ],
  html,
  css,
  js,
};
