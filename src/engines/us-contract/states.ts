/* eslint-disable toolbox/no-hardcoded-strings -- the names of the states are proper nouns that a United States legal document always writes in English; every sentence they appear in is in strings.ts. */
import { s } from './strings';

/** The fifty states and the District of Columbia, by postal code. */
export const STATE_NAMES = {
  AL: 'Alabama',
  AK: 'Alaska',
  AZ: 'Arizona',
  AR: 'Arkansas',
  CA: 'California',
  CO: 'Colorado',
  CT: 'Connecticut',
  DE: 'Delaware',
  DC: 'District of Columbia',
  FL: 'Florida',
  GA: 'Georgia',
  HI: 'Hawaii',
  ID: 'Idaho',
  IL: 'Illinois',
  IN: 'Indiana',
  IA: 'Iowa',
  KS: 'Kansas',
  KY: 'Kentucky',
  LA: 'Louisiana',
  ME: 'Maine',
  MD: 'Maryland',
  MA: 'Massachusetts',
  MI: 'Michigan',
  MN: 'Minnesota',
  MS: 'Mississippi',
  MO: 'Missouri',
  MT: 'Montana',
  NE: 'Nebraska',
  NV: 'Nevada',
  NH: 'New Hampshire',
  NJ: 'New Jersey',
  NM: 'New Mexico',
  NY: 'New York',
  NC: 'North Carolina',
  ND: 'North Dakota',
  OH: 'Ohio',
  OK: 'Oklahoma',
  OR: 'Oregon',
  PA: 'Pennsylvania',
  RI: 'Rhode Island',
  SC: 'South Carolina',
  SD: 'South Dakota',
  TN: 'Tennessee',
  TX: 'Texas',
  UT: 'Utah',
  VT: 'Vermont',
  VA: 'Virginia',
  WA: 'Washington',
  WV: 'West Virginia',
  WI: 'Wisconsin',
  WY: 'Wyoming',
} as const;

export type StateCode = keyof typeof STATE_NAMES;
/** A state, or `none` for a document that is not tied to one. */
export type StateChoice = StateCode | 'none';

const COMMONWEALTHS: readonly StateCode[] = ['KY', 'MA', 'PA', 'VA'];

export const isState = (choice: string): choice is StateCode =>
  Object.prototype.hasOwnProperty.call(STATE_NAMES, choice);

/** "Texas", "the District of Columbia": the state as a sentence names it. */
export const stateName = (state: StateCode): string =>
  state === 'DC' ? s.district(STATE_NAMES.DC) : STATE_NAMES[state];

/** "the State of Texas", "the Commonwealth of Virginia", "the District of Columbia". */
export function stateLaw(state: StateCode): string {
  if (state === 'DC') return s.district(STATE_NAMES.DC);
  return COMMONWEALTHS.includes(state)
    ? s.commonwealthOf(STATE_NAMES[state])
    : s.stateOf(STATE_NAMES[state]);
}
