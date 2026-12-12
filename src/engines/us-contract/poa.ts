/* eslint-disable toolbox/no-hardcoded-strings -- every string here is the citation of a statute, which is written the same way in any language; the sentences that use them are in strings.ts. */
/**
 * State rules for powers of attorney: how each state wants one signed, and the state law a general
 * template runs into. Each entry names its source; README.md lists them for a lawyer to check.
 * A state that is not listed gets a caution that its rule was not checked.
 */
import type { StateNote } from './rules';
import type { StateCode } from './states';
import { s } from './strings';

/**
 * How a state wants a power of attorney signed.
 * `notary`: `required` for validity; `either` when a notary or the witnesses will do; `presumed`
 * when it is not needed but makes the signature presumed genuine; `none` when the law is silent.
 */
export type SigningRule = {
  /** Witness lines the document prints for this state. */
  witnesses: number;
  notary: 'required' | 'either' | 'presumed' | 'none';
  /** Who may not witness or notarize, as a sentence. Empty when the statute names no one. */
  who: string;
  source: string;
};

const rule = (
  witnesses: number,
  notary: SigningRule['notary'],
  who: string,
  source: string,
): SigningRule => ({ witnesses, notary, who, source });

/** Signing rules for a power of attorney over money and property. */
const POA_SIGNING: Partial<Record<StateCode, SigningRule>> = {
  AZ: rule(1, 'required', s.whoPoaAZ, 'Arizona Revised Statutes section 14-5501'),
  CA: rule(2, 'either', s.whoAgent, 'California Probate Code sections 4121 and 4122'),
  CO: rule(0, 'presumed', '', 'Colorado Revised Statutes section 15-14-705'),
  CT: rule(2, 'presumed', '', 'Connecticut General Statutes section 1-350d'),
  DC: rule(0, 'required', '', 'D.C. Code section 21-2601.05'),
  DE: rule(1, 'required', s.whoPoaDE, 'Delaware Code title 12, section 49A-105'),
  FL: rule(2, 'required', s.whoPoaFL, 'Florida Statutes section 709.2105'),
  GA: rule(1, 'required', s.whoPoaGA, 'O.C.G.A. section 10-6B-5'),
  IL: rule(1, 'required', s.whoPoaIL, '755 ILCS 45/3-3.6'),
  IN: rule(2, 'either', '', 'Indiana Code sections 30-5-4-1 and 30-5-4-1.5'),
  KY: rule(0, 'presumed', '', 'Kentucky Revised Statutes section 457.050'),
  MA: rule(0, 'none', '', 'Massachusetts General Laws chapter 190B, section 5-501'),
  MD: rule(2, 'required', s.whoPoaMD, 'Maryland Code, Estates and Trusts section 17-110'),
  MI: rule(2, 'either', s.whoPoaMI, 'Michigan Compiled Laws section 556.205'),
  MN: rule(0, 'required', '', 'Minnesota Statutes section 523.01'),
  MO: rule(0, 'required', '', 'Missouri Revised Statutes section 404.705'),
  NC: rule(0, 'required', '', 'North Carolina General Statutes section 32C-1-105'),
  NJ: rule(0, 'required', '', 'New Jersey Statutes section 46:2B-8.9'),
  NY: rule(2, 'required', s.whoPoaNY, 'New York General Obligations Law section 5-1501B'),
  OH: rule(0, 'presumed', '', 'Ohio Revised Code section 1337.25'),
  OK: rule(0, 'presumed', '', 'Oklahoma Statutes title 58, section 3005'),
  PA: rule(2, 'required', s.whoPoaPA, '20 Pa.C.S. section 5601(b)'),
  SC: rule(2, 'required', s.whoPoaSC, 'South Carolina Code section 62-8-105'),
  TX: rule(0, 'required', '', 'Texas Estates Code section 751.0021'),
  VA: rule(0, 'presumed', '', 'Code of Virginia section 64.2-1603'),
  WA: rule(2, 'either', s.whoWA, 'Revised Code of Washington section 11.125.050'),
  WI: rule(0, 'presumed', '', 'Wisconsin Statutes section 244.05'),
};

/** Signing rules for a health care power of attorney. */
const HEALTH_SIGNING: Partial<Record<StateCode, SigningRule>> = {
  AZ: rule(1, 'either', s.whoHealthAZ, 'Arizona Revised Statutes section 36-3221'),
  CA: rule(2, 'either', s.whoHealthCA, 'California Probate Code sections 4673 and 4674'),
  DE: rule(1, 'none', s.whoHealthDE, 'Delaware Code title 16, section 2508'),
  FL: rule(2, 'none', s.whoHealthFL, 'Florida Statutes section 765.202'),
  GA: rule(2, 'none', s.whoHealthGA, 'O.C.G.A. section 31-32-5'),
  IL: rule(1, 'none', s.whoHealthIL, '755 ILCS 45/4-5.1'),
  MA: rule(2, 'none', s.whoAgent, 'Massachusetts General Laws chapter 201D, section 2'),
  MI: rule(2, 'none', s.whoHealthMI, 'Michigan Compiled Laws section 700.5506'),
  NC: rule(2, 'required', s.whoHealthNC, 'North Carolina General Statutes section 32A-16'),
  NJ: rule(2, 'either', s.whoAgent, 'New Jersey Statutes section 26:2H-56'),
  NY: rule(2, 'none', s.whoAgent, 'New York Public Health Law section 2981'),
  OH: rule(2, 'either', s.whoHealthOH, 'Ohio Revised Code section 1337.12'),
  PA: rule(2, 'none', s.whoHealthPA, '20 Pa.C.S. section 5452'),
  TX: rule(2, 'either', s.whoHealthTX, 'Texas Health and Safety Code sections 166.003 and 166.154'),
  VA: rule(2, 'none', '', 'Code of Virginia sections 54.1-2982 and 54.1-2983'),
  WA: rule(2, 'either', s.whoWA, 'Revised Code of Washington section 11.125.050'),
};

/** A power that waits for a future event is ineffective here. Fla. Stat. § 709.2108. */
const SPRINGING_VOID: readonly StateCode[] = ['FL'];

/** States where the agent must sign an acknowledgment or certification before acting. */
const AGENT_MUST_SIGN: Partial<Record<StateCode, string>> = {
  DE: 'Delaware Code title 12, section 49A-105',
  MI: 'Michigan Compiled Laws section 556.213',
  NY: 'New York General Obligations Law section 5-1501B',
  PA: '20 Pa.C.S. section 5601(d)',
};

/** State law a general power of attorney over money and property runs into. */
const POA_NOTES: Partial<Record<StateCode, StateNote>> = {
  AZ: { note: s.poaAZ, source: 'Arizona Revised Statutes section 14-5501' },
  CA: { note: s.poaCA, source: 'California Probate Code sections 4124 and 4128' },
  DE: { note: s.poaDE, source: 'Delaware Code title 12, section 49A-105' },
  FL: {
    note: s.poaFL,
    source: 'Florida Statutes sections 709.2105, 709.2112, 709.2201 and 709.2202',
  },
  IL: { note: s.poaIL, source: '755 ILCS 45/2-8 and 45/3-3' },
  LA: { note: s.poaLA, source: 'Louisiana Civil Code articles 2993 and 2997' },
  MA: { note: s.poaMA, source: 'Massachusetts General Laws chapter 190B, section 5-501' },
  MI: { note: s.poaMI, source: 'Michigan Compiled Laws sections 556.205 and 556.213' },
  MO: { note: s.poaMO, source: 'Missouri Revised Statutes section 404.705' },
  NY: {
    note: s.poaNY,
    source: 'New York General Obligations Law sections 5-1501B, 5-1504 and 5-1513',
  },
  PA: { note: s.poaPA, source: '20 Pa.C.S. section 5601(c) and (d)' },
  SC: { note: s.poaSC, source: 'South Carolina Code section 62-8-109' },
  TX: { note: s.poaTX, source: 'Texas Estates Code sections 751.133 and 752.051' },
};

/** What a state asks before an agent may sign a deed or mortgage. */
const POA_RECORDING: Partial<Record<StateCode, StateNote>> = {
  NC: { note: s.recordNC, source: 'North Carolina General Statutes section 47-28' },
  OH: { note: s.recordOH, source: 'Ohio Revised Code section 1337.04' },
  TX: { note: s.recordTX, source: 'Texas Estates Code section 751.151' },
};

/** States where a health care agent may act only once the principal lacks capacity. */
const HEALTH_IMMEDIATE_VOID: Partial<Record<StateCode, string>> = {
  MA: 'Massachusetts General Laws chapter 201D, sections 4 and 6',
  MI: 'Michigan Compiled Laws section 700.5506',
  NC: 'North Carolina General Statutes section 32A-20',
  NY: 'New York Public Health Law section 2981',
  OH: 'Ohio Revised Code section 1337.13',
  TX: 'Texas Health and Safety Code section 166.152',
  VA: 'Code of Virginia section 54.1-2983.2',
};

/** States checked to let a health care agent act from signing when the document says so. */
const HEALTH_IMMEDIATE_OK: Partial<Record<StateCode, string>> = {
  CA: 'California Probate Code section 4682',
  FL: 'Florida Statutes section 765.202(6)',
  IL: '755 ILCS 45/4-10',
  PA: '20 Pa.C.S. section 5454',
};

/**
 * States where no witness to a health care power may be related to the principal or stand to
 * inherit. Elsewhere it is enough that one witness is neither. Sources are in HEALTH_SIGNING.
 */
const HEALTH_WITNESSES_UNRELATED: readonly StateCode[] = ['MI', 'NC', 'OH', 'WA'];

/** State law a general health care power of attorney runs into. */
const HEALTH_NOTES: Partial<Record<StateCode, StateNote>> = {
  CA: { note: s.healthCA, source: 'California Probate Code sections 4674, 4675 and 4695' },
  FL: { note: s.healthFL, source: 'Florida Statutes section 765.113' },
  GA: { note: s.healthGA, source: 'O.C.G.A. section 31-32-6' },
  IL: { note: s.healthIL, source: '755 ILCS 45/4-10' },
  MI: { note: s.healthMI, source: 'Michigan Compiled Laws sections 700.5506 to 700.5509' },
  NY: { note: s.healthNY, source: 'New York Public Health Law sections 2981 and 2982' },
  OH: { note: s.healthOH, source: 'Ohio Revised Code sections 1337.13 and 1337.17' },
  PA: { note: s.healthPA, source: '20 Pa.C.S. sections 5429 and 5456' },
  TX: { note: s.healthTX, source: 'Texas Health and Safety Code section 166.164' },
  VA: { note: s.healthVA, source: 'Code of Virginia section 54.1-2985' },
};

/** Michigan calls the document a patient advocate designation and sets its wording. */
export const patientAdvocateState = (state: StateCode): boolean => state === 'MI';

export const poaSigning = (state: StateCode): SigningRule | null => POA_SIGNING[state] ?? null;
export const healthSigning = (state: StateCode): SigningRule | null =>
  HEALTH_SIGNING[state] ?? null;
export const springingPoaVoid = (state: StateCode): boolean => SPRINGING_VOID.includes(state);
export const agentMustSign = (state: StateCode): string | null => AGENT_MUST_SIGN[state] ?? null;
export const poaNote = (state: StateCode): StateNote | null => POA_NOTES[state] ?? null;
export const poaRecordingNote = (state: StateCode): StateNote | null =>
  POA_RECORDING[state] ?? null;
export const healthImmediateVoid = (state: StateCode): string | null =>
  HEALTH_IMMEDIATE_VOID[state] ?? null;
export const healthImmediateAllowed = (state: StateCode): boolean => state in HEALTH_IMMEDIATE_OK;
export const healthWitnessesUnrelated = (state: StateCode): boolean =>
  HEALTH_WITNESSES_UNRELATED.includes(state);
export const healthNote = (state: StateCode): StateNote | null => HEALTH_NOTES[state] ?? null;
