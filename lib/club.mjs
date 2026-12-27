// What the assistant may know. Every fact here is public on rodeoclub.eu (checked 27 December 2026).
// There is no member data and no connection to the production app.

import { PRICE } from '../public/plus.mjs';

export { plusValue } from '../public/plus.mjs';

const SITE = 'https://www.rodeoclub.eu';

export const ACTIVITIES = {
  run: {
    name: 'RODEO RUN CLUB',
    summary: 'Saturday runs for everyone. You do not need to be a runner or know anybody.',
    where: 'Meeting point: KOI, Mlynská 10, Košice',
    steps: [
      '10:00: meet at KOI, say hello and warm up together',
      'Pick a group: 3 km at a pace where you can talk, or 5 km a bit faster. Nobody is left behind',
      'After the run: a DJ, drinks and sometimes brunch',
    ],
    firstTimer: 'Many people came alone the first time.',
    source: `${SITE}/run-club`,
  },
  padel: {
    name: 'RODEO PADEL',
    summary: 'Open Court: two to three hours, three courts and music. You do not need a partner.',
    steps: [
      'Court 1 is for complete beginners and starts with the basics, court 2 for people who can return the ball, court 3 for confident players',
      'Americano: a new teammate every few minutes',
      'King of the Court: winners stay on, the others challenge them',
    ],
    firstTimer: 'Choose court 1. The basics are explained at the start.',
    source: `${SITE}/padel`,
  },
  recovery: {
    name: 'RODEO RECOVERY',
    summary: 'A reset after hard training, held several times a month. No flexibility or experience needed.',
    steps: [
      'RODEO Reset: mobility, stretching and breathing, for everyone',
      'Pilates Club: pilates and yoga, for women only',
      'Afterwards: something good to drink and a chat',
    ],
    firstTimer: 'RODEO Reset is open to everyone and needs no experience.',
    source: `${SITE}/recovery`,
  },
  social: {
    name: 'RODEO SOCIAL CLUB',
    summary: 'Coming soon. No details have been announced yet.',
    steps: [],
    source: `${SITE}/events`,
  },
};

export const MEMBERSHIPS = {
  rodeo_id: {
    name: 'RODEO ID',
    price: 'Free',
    includes: ['Points for every checked-in visit', 'Levels, badges and the leaderboard', 'Rewards you choose with your points'],
    howPointsWork: 'Sign up for an event, show your RODEO ID on site, and staff check you in.',
    source: `${SITE}/club`,
  },
  rodeo_plus: {
    name: 'RODEO+',
    status: 'Launches in January 2027. You can join the waiting list now.',
    price: PRICE,
    includes: [
      'Sign up 48 hours before others for events with limited places',
      '20% off every paid RODEO event',
      'Every fifth paid event is free',
      'Double points to spend on rewards. Level and leaderboard points stay the same for everyone',
      '15% off RODEO clothing and early access to new collections',
      'A welcome pack after three months, and discounts at club partners',
    ],
    foundingMembers: 'The first 20 members keep the price of 7.99 EUR a month forever.',
    cancel: 'You can cancel at any time.',
    whoItIsFor: 'People who come regularly. If you come once in a while, the free RODEO ID is enough.',
    source: `${SITE}/plus`,
  },
};

export const EVENTS = {
  connectedToLiveProgramme: false,
  answer: 'This demo does not know event dates. Send the visitor to the programme, and to the club Instagram linked there, for the next one.',
  source: `${SITE}/program`,
};
