/* eslint-disable toolbox/no-hardcoded-strings -- every string here is the citation of a statute or a figure quoted from one, which is written the same way in any language; the sentences that use them are in strings.ts. */
/**
 * The state rules the document generators apply. Each entry names its source; README.md lists them
 * all in one place for a lawyer to check. A state that is not listed gets the general wording,
 * which defers to "the law" rather than stating a rule.
 */
import type { StateCode } from './states';
import { s } from './strings';

/** States that void non-compete agreements with employees. */
const NON_COMPETE_VOID: readonly StateCode[] = [
  'CA', // Cal. Bus. & Prof. Code §§ 16600, 16600.5
  'MN', // Minn. Stat. § 181.988 (agreements made on or after July 1, 2023)
  'ND', // N.D. Cent. Code § 9-08-06
  'OK', // Okla. Stat. tit. 15, § 219A
];

/** States that also void a promise not to solicit a former employer's customers. */
const CUSTOMER_NON_SOLICIT_VOID: readonly StateCode[] = [
  'CA', // Edwards v. Arthur Andersen LLP, 44 Cal. 4th 937 (2008)
  'ND', // N.D. Cent. Code § 9-08-06
];

/** States whose courts do not enforce a jury waiver agreed before a dispute. */
const JURY_WAIVER_VOID: readonly StateCode[] = [
  'CA', // Grafton Partners v. Superior Court, 36 Cal. 4th 944 (2005)
  'GA', // Bank South, N.A. v. Howard, 264 Ga. 339 (1994)
];

/** Statutes that keep an employee's own-time inventions out of an assignment to the employer. */
const INVENTION_STATUTES: Partial<Record<StateCode, string>> = {
  CA: 'California Labor Code section 2870',
  DE: 'Delaware Code title 19, section 805',
  IL: 'the Illinois Employee Patent Act (765 ILCS 1060/2)',
  KS: 'Kansas Statutes section 44-130',
  MN: 'Minnesota Statutes section 181.78',
  NC: 'North Carolina General Statutes section 66-57.1',
  NJ: 'New Jersey Statutes section 34:1B-265',
  NY: 'New York Labor Law section 203-f',
  UT: 'Utah Code section 34-39-3',
  WA: 'Revised Code of Washington section 49.44.140',
};

/** Laws that require a written contract with a freelance worker, and how long to keep it. */
const FREELANCE_LAWS: Partial<
  Record<StateCode, { law: string; threshold: string; keepYears: number }>
> = {
  CA: {
    law: 'the California Freelance Worker Protection Act (Business and Professions Code section 18100 and following)',
    threshold: '$250',
    keepYears: 4,
  },
  IL: {
    law: 'the Illinois Freelance Worker Protection Act (820 ILCS 193)',
    threshold: '$500',
    keepYears: 2,
  },
  NY: {
    law: 'the New York Freelance Isn’t Free Act (Labor Law section 191-d)',
    threshold: '$800',
    keepYears: 6,
  },
};

export type DepositRule = {
  /** The most a landlord may usually take, in months of rent. Absent when the state sets no cap. */
  capMonths?: number;
  /** Days after the tenant leaves within which the deposit, or an account of it, is due. */
  returnDays: number;
  source: string;
};

/** Security deposit limits and return deadlines for a residential tenancy. */
const DEPOSITS: Partial<Record<StateCode, DepositRule>> = {
  CA: { capMonths: 1, returnDays: 21, source: 'California Civil Code section 1950.5' },
  MA: {
    capMonths: 1,
    returnDays: 30,
    source: 'Massachusetts General Laws chapter 186, section 15B',
  },
  NJ: {
    capMonths: 1.5,
    returnDays: 30,
    source: 'New Jersey Statutes sections 46:8-21.1 and 46:8-21.2',
  },
  NY: { capMonths: 1, returnDays: 14, source: 'New York General Obligations Law section 7-108' },
  TX: { returnDays: 30, source: 'Texas Property Code section 92.103' },
  WA: { returnDays: 30, source: 'Revised Code of Washington section 59.18.280' },
};

export type LateFeeRule = {
  /** Days the rent must be overdue before a late fee may be charged. */
  graceDays: number;
  /** A limit on the fee itself, as the lease states it. */
  cap?: string;
  source: string;
};

/** When a residential late fee may first be charged, and any limit on it. */
const LATE_FEES: Partial<Record<StateCode, LateFeeRule>> = {
  MA: { graceDays: 30, source: 'Massachusetts General Laws chapter 186, section 15B(1)(c)' },
  NY: {
    graceDays: 5,
    cap: '$50 or five percent of the monthly rent, whichever is less',
    source: 'New York Real Property Law section 238-a',
  },
  TX: { graceDays: 2, source: 'Texas Property Code section 92.019' },
};

/** Hours of notice a landlord must give before entering, where the state sets more than 24. */
const ENTRY_HOURS: Partial<Record<StateCode, { hours: number; source: string }>> = {
  AZ: { hours: 48, source: 'Arizona Revised Statutes section 33-1343' },
  MA: { hours: 48, source: '105 Code of Massachusetts Regulations 410.003(E)' },
  WA: { hours: 48, source: 'Revised Code of Washington section 59.18.150' },
};

/** A caution about one state's law on a topic, and where it comes from. */
export interface StateNote {
  note: string;
  source: string;
}

/** How each state treats a tenant who repairs and deducts. The lease clause adds to these. */
const REPAIR_AND_DEDUCT: Partial<Record<StateCode, StateNote>> = {
  CA: { note: s.repairCA, source: 'California Civil Code sections 1942 and 1942.1' },
  MA: { note: s.repairMA, source: 'Massachusetts General Laws chapter 111, section 127L' },
  NJ: { note: s.repairNJ, source: 'Marini v. Ireland, 56 N.J. 130 (1970)' },
  NY: { note: s.repairNY, source: 'New York Real Property Law sections 235-a and 235-b' },
  TX: { note: s.repairTX, source: 'Texas Property Code sections 92.056 and 92.0561' },
  WA: { note: s.repairWA, source: 'Revised Code of Washington sections 59.18.070 and 59.18.100' },
};

/** State law on assistance animals that goes further than the lease clause can show. */
const ASSISTANCE_ANIMALS: Partial<Record<StateCode, StateNote>> = {
  CA: { note: s.animalCA, source: 'California Code of Regulations title 2, section 12185' },
  FL: { note: s.animalFL, source: 'Florida Statutes section 760.27' },
  NJ: {
    note: s.animalNJ,
    source:
      'New Jersey Administrative Code section 13:13-3.4 and the Division on Civil Rights fact sheet on emotional support animals in housing (October 6, 2022)',
  },
  NY: { note: s.animalNY, source: 'New York Executive Law section 296(18)' },
  TX: { note: s.animalTX, source: 'Texas Human Resources Code sections 121.003 and 121.006' },
};

/** State law on a tenant's locks that a smart lock clause runs into. */
const TENANT_LOCKS: Partial<Record<StateCode, StateNote>> = {
  NY: { note: s.locksNY, source: 'New York Multiple Dwelling Law section 51-c' },
  TX: { note: s.locksTX, source: 'Texas Property Code sections 92.153 and 92.163' },
};

/** The general yearly interest ceiling for a loan between individuals. Exceptions are common. */
const USURY: Partial<Record<StateCode, { percent: number; source: string }>> = {
  CA: { percent: 10, source: 'California Constitution article XV, section 1' },
  FL: { percent: 18, source: 'Florida Statutes section 687.02' },
  IL: { percent: 9, source: '815 ILCS 205/4' },
  MA: { percent: 20, source: 'Massachusetts General Laws chapter 271, section 49' },
  NJ: { percent: 16, source: 'New Jersey Statutes section 31:1-1' },
  NY: { percent: 16, source: 'New York General Obligations Law section 5-501' },
  WA: { percent: 12, source: 'Revised Code of Washington section 19.52.020' },
};

export const nonCompeteVoid = (state: StateCode): boolean => NON_COMPETE_VOID.includes(state);
export const customerNonSolicitVoid = (state: StateCode): boolean =>
  CUSTOMER_NON_SOLICIT_VOID.includes(state);
export const juryWaiverVoid = (state: StateCode): boolean => JURY_WAIVER_VOID.includes(state);
export const inventionStatute = (state: StateCode): string | null =>
  INVENTION_STATUTES[state] ?? null;
export const freelanceLaw = (state: StateCode) => FREELANCE_LAWS[state] ?? null;
export const depositRule = (state: StateCode): DepositRule | null => DEPOSITS[state] ?? null;
export const lateFeeRule = (state: StateCode): LateFeeRule | null => LATE_FEES[state] ?? null;
export const entryNoticeHours = (state: StateCode): number => ENTRY_HOURS[state]?.hours ?? 24;
export const repairAndDeductNote = (state: StateCode): StateNote | null =>
  REPAIR_AND_DEDUCT[state] ?? null;
export const assistanceAnimalNote = (state: StateCode): StateNote | null =>
  ASSISTANCE_ANIMALS[state] ?? null;
export const tenantLockNote = (state: StateCode): StateNote | null => TENANT_LOCKS[state] ?? null;
export const usuryCeiling = (state: StateCode) => USURY[state] ?? null;
/** Montana ends at-will employment once the probationary period is over. Mont. Code § 39-2-904. */
export const atWillLimited = (state: StateCode): boolean => state === 'MT';
/** California prescribes the wording of a notary's acknowledgment. Cal. Civ. Code § 1189. */
export const ownNotaryCertificate = (state: StateCode): boolean => state === 'CA';
