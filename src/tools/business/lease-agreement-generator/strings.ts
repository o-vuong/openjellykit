import { defineStrings, plural } from '@/lib/strings';

const daysOf = (count: number) => plural(count, { one: `${count} day’s`, other: `${count} days’` });
const ordinal = (day: number) => {
  const tail = day % 100;
  const suffix = tail >= 11 && tail <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][day % 10] ?? 'th');
  return `${day}${suffix}`;
};

export const s = defineStrings('business/lease-agreement-generator', {
  // Controls
  landlord: 'Landlord',
  personPlaceholder: 'Name or company',
  landlordAddress: 'Landlord’s address',
  addressPlaceholder: 'Address for notices',
  tenant: 'Tenant',
  tenantPlaceholder: 'Ada Byron and Sam Lee',
  tenantHelp: 'Name every adult who will sign.',
  property: 'Property',
  propertyPlaceholder: 'Flat 2, 14 Quay Street, Bristol BS1 4DJ',
  furnished: 'Let furnished',
  term: 'Term',
  termFixed: 'Fixed term',
  termMonthly: 'Month to month',
  startDate: 'Start date',
  endDate: 'End date',
  datePlaceholder: 'YYYY-MM-DD',
  dateHelp: 'Leave empty to fill it in by hand.',
  endDateHelp: 'Only used for a fixed term.',
  noticeDays: 'Notice to end a monthly tenancy',
  daysUnit: 'days',
  noticeHelp: 'The law may require longer, and may limit when a landlord can give it.',
  rent: 'Monthly rent',
  rentPlaceholder: 'USD 1,800',
  rentHelp: 'The amount with its currency.',
  dueDay: 'Rent is due on day',
  dueDayHelp: 'Day of the month, 1 to 28.',
  lateFee: 'Late fee',
  lateFeePlaceholder: 'USD 50',
  deposit: 'Security deposit',
  depositPlaceholder: 'USD 1,800',
  optionalHelp: 'Optional. Leave empty to leave the clause out.',
  utilities: 'Utilities are paid by',
  utilitiesTenant: 'The tenant',
  utilitiesLandlord: 'The landlord',
  utilitiesSplit: 'The landlord for those listed, the tenant for the rest',
  includedUtilities: 'Utilities the landlord pays',
  includedPlaceholder: 'Water\nBuilding insurance',
  includedHelp: 'One per line. Only used with the last choice above.',
  pets: 'Pets',
  petsNo: 'Not allowed',
  petsConsent: 'With the landlord’s written consent',
  petsYes: 'Allowed',
  smoking: 'Smoking is allowed indoors',
  governingLaw: 'Governing law',
  lawPlaceholder: 'the State of New York',
  lawHelp: 'The state, province or country where the property is.',
  pageSize: 'PDF page size',
  letter: 'Letter',
  a4: 'A4',
  notAdvice:
    'This is a general template, not legal advice. Residential tenancy law is local and protective: it often sets deposit limits, required notices and disclosures, rent rules and eviction procedures that override a lease. Check the rules where the property is before anyone signs.',

  // The agreement
  title: 'Residential Lease Agreement',
  opening: (landlord: string, tenant: string) =>
    `This Residential Lease Agreement (the “Lease”) is made between ${landlord} (the “Landlord”) and ${tenant} (the “Tenant”). If more than one person signs as Tenant, each is responsible for all of the Tenant’s obligations.`,
  propertyHeading: 'Property',
  propertyText: (property: string) =>
    `The Landlord lets to the Tenant, as a private home only, the property at ${property} (the “Property”).`,
  propertyFurnished: (property: string) =>
    `The Landlord lets to the Tenant, as a private home only, the property at ${property} (the “Property”), together with the furniture and equipment listed in an inventory that both Parties sign at the start of the Lease.`,
  termHeading: 'Term',
  termFixedText: (start: string, end: string) =>
    `The Lease starts on ${start} and ends on ${end}. If the Tenant stays on with the Landlord’s consent after that date, the Lease continues from month to month on the same terms until either Party ends it as the law allows.`,
  termMonthlyText: (start: string, count: number) =>
    `The Lease starts on ${start} and runs from month to month. Either Party may end it by giving the other at least ${daysOf(count)} written notice, or any longer notice the law requires, and subject to any limits the law places on when a landlord may end a tenancy.`,
  rentHeading: 'Rent',
  rentText: (rent: string, day: number) =>
    `The Tenant shall pay rent of ${rent} per month, in advance, on or before the ${ordinal(day)} day of each month, by the method the Landlord reasonably specifies. Rent for a part month is charged in proportion. The Landlord may increase the rent only as this Lease and the law allow.`,
  lateHeading: 'Late Payment',
  lateText: (fee: string) =>
    `If rent is not paid within five days of its due date, the Tenant shall pay a late fee of ${fee}, or any lower amount that is the most the law allows.`,
  depositHeading: 'Security Deposit',
  depositText: (deposit: string) =>
    `The Tenant shall pay a security deposit of ${deposit} before moving in. The Landlord shall hold it as the law requires and may use it only for unpaid rent, damage beyond normal wear and tear, and other sums the Tenant owes under this Lease. After the Lease ends and the Tenant has left, the Landlord shall return the balance with a written account of any deductions, within the time the law sets.`,
  utilitiesHeading: 'Utilities',
  utilitiesTenantText:
    'The Tenant shall arrange and pay for all utilities and services supplied to the Property, including electricity, gas, water, internet and refuse charges, and any local tax that falls on the occupier.',
  utilitiesLandlordText:
    'The Landlord shall pay for the utilities supplied to the Property, including electricity, gas and water. The Tenant shall use them reasonably and shall arrange and pay for any telephone, internet or television service.',
  utilitiesSplitLead: 'The Landlord shall pay for the following:',
  utilitiesSplitTail:
    'The Tenant shall arrange and pay for all other utilities and services supplied to the Property.',
  useHeading: 'Use of the Property',
  use: 'The Tenant shall live in the Property as the Tenant’s home, shall not run a business from it that brings customers or deliveries to it, and shall not cause a nuisance to neighbours or use it for anything unlawful. Only the Tenant and the Tenant’s immediate household may live there. Guests may stay for short periods.',
  repairsHeading: 'Condition and Repairs',
  repairs:
    'The Landlord shall keep the Property fit to live in, and shall keep its structure, plumbing, heating, wiring and any appliances the Landlord supplies in repair, as the law requires. The Tenant shall keep the Property clean, report defects promptly, and pay for damage caused by the Tenant, the household or guests, but not for normal wear and tear. At the end of the Lease the Tenant shall leave the Property clean and in the condition it was in at the start, normal wear and tear excepted.',
  alterationsHeading: 'Alterations',
  alterations:
    'The Tenant shall not redecorate, change the locks, or make alterations to the Property without the Landlord’s written consent, which shall not be unreasonably withheld for minor changes that can be reversed.',
  petsHeading: 'Pets',
  petsNoText:
    'The Tenant shall not keep pets at the Property. This does not apply to an assistance animal that the law entitles the Tenant to keep.',
  petsConsentText:
    'The Tenant shall not keep pets at the Property without the Landlord’s written consent, which shall not be unreasonably withheld. This does not apply to an assistance animal that the law entitles the Tenant to keep.',
  petsYesText:
    'The Tenant may keep ordinary domestic pets at the Property, and is responsible for any damage or nuisance they cause.',
  smokingHeading: 'Smoking',
  smokingText: 'Smoking and vaping are not allowed inside the Property.',
  accessHeading: 'Landlord’s Access',
  access:
    'The Landlord may enter the Property at reasonable times to inspect it, carry out repairs or show it to prospective tenants or buyers, after giving the Tenant at least 24 hours’ notice or any longer notice the law requires. No notice is needed in an emergency.',
  sublettingHeading: 'Subletting',
  subletting:
    'The Tenant shall not sublet the Property, take in a lodger or transfer this Lease without the Landlord’s written consent.',
  insuranceHeading: 'Insurance',
  insurance:
    'The Landlord’s insurance does not cover the Tenant’s belongings. The Tenant is advised to insure them.',
  defaultHeading: 'Breach',
  defaultText:
    'If the Tenant does not pay rent or seriously breaches this Lease and does not put it right within a reasonable time of being asked in writing, the Landlord may take the steps the law allows to end the Lease and recover the Property. The Landlord shall not remove the Tenant, change the locks or cut off services except through the procedure the law provides.',
  lawHeading: 'Governing Law',
  law: (place: string) =>
    `This Lease is governed by the laws of ${place}. If any term of it is less favourable to the Tenant than those laws allow, the law applies instead of that term.`,
  generalHeading: 'General',
  general:
    'This Lease is the entire agreement between the Parties about the Property and may be changed only in writing signed by both. Notices must be in writing and delivered to the Property for the Tenant and to the Landlord’s address above for the Landlord. If any part of it is found unenforceable, the rest remains in force. It may be signed in counterparts and by electronic signature, where the law allows.',
  signatureLead: 'Signed by the Parties on the dates below.',
  landlordRole: 'Landlord',
  tenantRole: 'Tenant',
});
