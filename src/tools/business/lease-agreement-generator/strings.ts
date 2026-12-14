import { defineStrings, plural } from '@/lib/strings';

const days = (count: number) => plural(count, { one: `${count} day`, other: `${count} days` });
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
  occupants: 'Other people living there',
  occupantsPlaceholder: 'Sam Lee and two children',
  occupantsHelp: 'Leave empty to allow the Tenant’s immediate household.',
  parking: 'Parking and storage',
  parkingPlaceholder: 'parking space 12 and storage locker B',
  earlyTermination: 'Tenant may end the lease early for a fee',
  earlyTerminationHelp: 'With 30 days’ written notice.',
  earlyFee: 'Early termination fee',
  earlyFeePlaceholder: 'two months’ rent',
  rentersInsurance: 'Require renter’s insurance',
  insuranceAmount: 'Minimum liability cover',
  insurancePlaceholder: 'USD 100,000',
  leadPaint: 'The home was built before 1978',
  leadPaintHelp:
    'Adds the lead warning United States law requires. You must also attach the signed disclosure form and give the tenant the EPA pamphlet.',
  guarantor: 'Add a guarantor',
  guarantorHelp: 'Someone who promises to pay if the Tenant does not, and signs the lease.',
  guarantorName: 'Guarantor',
  petComplaints: 'Noise complaints that end pet permission',
  petComplaintsHelp:
    'Two or more written complaints on different days within three months. Does not apply to assistance animals.',
  petRemovalDays: 'Time to rehome the pet',
  assistanceAnimals: 'Add an assistance animal clause',
  assistanceAnimalsHelp:
    'Covers service animals and emotional support animals: they are not pets, and no pet charges apply.',
  repairDeduct: 'Tenant may repair and deduct',
  repairDeductHelp:
    'Only for defects that make the home unsafe or unfit to live in, and only after the landlord has had notice and time.',
  repairDays: 'Landlord must start repairs within',
  repairDaysHelp: 'For defects that are not emergencies. Emergencies are always 24 hours.',
  repairCap: 'Most the tenant may deduct per repair',
  repairCapDefault: 'one month’s rent',
  repairCapHelp: 'A larger repair needs the landlord’s written approval.',
  smartLock: 'Tenant may fit a smart lock',
  smartLockHelp: 'The landlord must always be given a working way in.',
  governingLaw: 'Governing law',
  lawPlaceholder: 'the State of New York',
  lawHelp: 'The state, province or country where the property is.',
  notarize: 'Valid only when notarized',
  notarizeHelp:
    'Adds a clause that makes notarization a condition, and a certificate for the notary to complete. Some places require the notary’s own certificate wording instead.',
  notaryState: 'Notarized in (state or country)',
  notaryStatePlaceholder: 'Texas',
  notaryCounty: 'County or city',
  notaryCountyPlaceholder: 'Travis County',
  notaryOnly: 'Only used when notarization is switched on.',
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
    `The Landlord leases to the Tenant, as a private home only, the property at ${property} (the “Property”).`,
  propertyFurnished: (property: string) =>
    `The Landlord leases to the Tenant, as a private home only, the property at ${property} (the “Property”), together with the furniture and equipment listed in an inventory that both Parties sign at the start of the Lease.`,
  termHeading: 'Term',
  termFixedText: (start: string, end: string) =>
    `The Lease starts on ${start} and ends on ${end}. If the Tenant stays on with the Landlord’s consent after that date, the Lease continues from month to month on the same terms until either Party ends it as the law allows.`,
  termMonthlyText: (start: string, count: number) =>
    `The Lease starts on ${start} and runs from month to month. Either Party may end it by giving the other at least ${daysOf(count)} written notice, or any longer notice the law requires, and subject to any limits the law places on when a landlord may end a tenancy.`,
  rentHeading: 'Rent',
  rentText: (rent: string, day: number, increase: string) =>
    `The Tenant shall pay rent of ${rent} per month, in advance, on or before the ${ordinal(day)} day of each month, by the method the Landlord reasonably specifies. Rent for a part month is charged in proportion. ${increase}`,
  rentIncreaseFixed:
    'The rent does not change before the end date above. After that date the Landlord may increase it only by giving the Tenant at least one month’s written notice, or any longer notice the law requires, and only as far as the law allows.',
  rentIncreaseMonthly:
    'The Landlord may increase the rent only by giving the Tenant at least one month’s written notice, or any longer notice the law requires, and only as far as the law allows.',
  lateHeading: 'Late Payment',
  lateText: (fee: string, grace: number) =>
    `If rent is not paid within ${grace} days of its due date, the Tenant shall pay a late fee of ${fee}, or any lower amount that is the most the law allows.`,
  depositHeading: 'Security Deposit',
  depositText: (deposit: string, returnBy: string) =>
    `The Tenant shall pay a security deposit of ${deposit} before moving in. The Landlord shall hold it as the law requires and may use it only for unpaid rent, damage beyond normal wear and tear, and other sums the Tenant owes under this Lease. After the Lease ends and the Tenant has left, the Landlord shall return the balance with a written account of any deductions, ${returnBy}. The deposit is not rent, and the Tenant may not use it to pay the last month’s rent unless the Landlord agrees in writing.`,
  depositReturnLaw: 'within the time the law sets',
  depositReturnDays: (count: number, source: string) =>
    `within ${count} days, as ${source} requires`,
  utilitiesHeading: 'Utilities',
  utilitiesTenantText:
    'The Tenant shall arrange and pay for all utilities and services supplied to the Property, including electricity, gas, water, internet and trash collection, and any local tax that falls on the occupier.',
  utilitiesLandlordText:
    'The Landlord shall pay for the utilities supplied to the Property, including electricity, gas and water. The Tenant shall use them reasonably and shall arrange and pay for any telephone, internet or television service.',
  utilitiesSplitLead: 'The Landlord shall pay for the following:',
  utilitiesSplitTail:
    'The Tenant shall arrange and pay for all other utilities and services supplied to the Property.',
  useHeading: 'Use of the Property',
  use: 'The Tenant shall live in the Property as the Tenant’s home, shall not run a business from it that brings customers or deliveries to it, and shall not cause a nuisance to neighbors, unreasonably interfere with a neighbor’s quiet enjoyment of their home, or use it for anything unlawful.',
  occupantsDefault: ' Only the Tenant and the Tenant’s immediate household may live there.',
  occupantsNamed: (people: string) =>
    ` Only the Tenant and the following people may live there: ${people}.`,
  guests:
    ' A guest may stay for up to 14 days in any six months. A longer stay needs the Landlord’s written consent.',
  parkingHeading: 'Parking and Storage',
  parkingText: (parking: string) =>
    `The Tenant may use ${parking} for as long as this Lease runs, at the Tenant’s own risk and only for a roadworthy private vehicle or household belongings. It is part of the Property for the purposes of this Lease.`,
  repairsHeading: 'Condition and Repairs',
  repairs:
    'The Landlord shall keep the Property fit to live in, and shall keep its structure, plumbing, heating, wiring and any appliances the Landlord supplies in repair, as the law requires. The Tenant shall keep the Property clean, report defects promptly, and pay for damage caused by the Tenant, the household or guests, but not for normal wear and tear. At the end of the Lease the Tenant shall leave the Property clean and in the condition it was in at the start, normal wear and tear excepted.',
  repairDeductHeading: 'Habitability Repairs by the Tenant',
  repairDeductLead:
    'This clause applies only to a defect that makes the Property unsafe, unhealthy or unfit to live in (a “Habitability Defect”), such as the loss of heat, hot or cold running water, electricity or gas, a sewage backup, a serious leak, unsafe wiring, an infestation, or an outside door, window or lock that cannot be secured. It does not apply to cosmetic work or improvements, to a defect caused by the Tenant, the household, guests or animals, to a fault in anything the Tenant fitted, or to a defect the Landlord could not repair because the Tenant unreasonably refused access. The Tenant may not deduct the cost of any other repair from the rent unless the Landlord agrees in writing or the law gives the Tenant that right. If the Landlord does not repair a Habitability Defect, the Tenant may have it repaired and deduct the cost from the rent by taking these steps:',
  repairStepNotice:
    'Notice. The Tenant gives the Landlord written notice that describes the defect, delivered to the Landlord’s address above or to the person who collects the rent, and keeps a copy.',
  repairStepTime: (count: number) =>
    `Time to repair. The Landlord shall start the repair within 24 hours of the notice if the defect is an emergency, meaning no heat in cold weather, no running water, no electricity, a sewage backup, a gas leak, flooding, or a home that cannot be locked, and within ${days(count)} of the notice in any other case, and shall then finish it without delay.`,
  repairStepEstimate:
    'Estimate. If the Landlord has not started the repair in that time, or has started it but not finished it without delay, the Tenant sends the Landlord a written estimate from the person who will do the work. The Landlord then has two business days from receiving the estimate to start the repair, or carry on with it, or to object in writing with reasons. If the Landlord does neither, the estimate is approved, up to the limit in step (e). If the Landlord objects but does not start or carry on with the repair within those two business days, the Tenant may still have the repair done, and the objection is dealt with as a dispute about the amount of the deduction. In an emergency the Tenant need not send an estimate or wait the two business days. If the Landlord has not started the repair within 24 hours of the notice, or if the Tenant has tried and failed to reach the Landlord and waiting would put people or the Property at risk, the Tenant may have done only the work needed to end the emergency, and shall give the Landlord written notice of it as soon as possible.',
  repairStepWork:
    'The work. The repair must be done by a contractor who is not the Tenant, a member of the household, or a relative or business of either, and who holds every license the law requires for that work, and the work must meet the building codes. The Tenant acts for the Tenant alone, may not contract in the Landlord’s name, and shall not let a lien be placed on the Property. The Landlord may inspect the finished work. A repair done as this clause allows does not need consent under the Alterations clause. If a lock is repaired or replaced, the Tenant shall give the Landlord a key or other means of entry on the same day.',
  repairStepDeduct: (cap: string) =>
    `Deduction. The Tenant pays for the repair and deducts the amount actually paid, which may not be more than the estimate unless extra work was needed that could not have been foreseen and is itemized on the invoice, from the next rent that falls due, giving the Landlord with that rent a copy of the itemized invoice and proof of payment. The Tenant may not deduct more than ${cap} for one repair unless the Landlord agrees to a higher amount in writing; an estimate approved by the Landlord’s silence under step (c) is not that agreement. If the amount the Tenant may deduct is more than the rent due for a month, the rest is deducted from the following months’ rent until it is recovered.`,
  repairDeductAfter:
    'A deduction made as this clause allows is not a failure to pay rent: no late fee is due on it, and it is not a ground for ending this Lease or for eviction. A dispute about the amount of a deduction is settled as a claim for money. This clause adds to, and does not limit or replace, any right the law gives the Tenant to repair and deduct, to withhold rent or to claim any other remedy, and where the law is more favorable to the Tenant, the law applies.',
  alterationsSmartLock:
    'Except as the Locks and Smart Locks clause allows, the Tenant shall not redecorate, change the locks, or make alterations to the Property without the Landlord’s written consent, which shall not be unreasonably withheld for minor changes that can be reversed.',
  locksHeading: 'Locks and Smart Locks',
  locksLead:
    'The Tenant may, at the Tenant’s own cost, fit one electronic or smart lock to the entry door of the Property, and this clause is the Landlord’s permission to do so. The lock must open from the inside in a single movement without a key, code or phone, must be at least as secure as the lock it replaces, and must leave the door with every lock, latch and door viewer that the law requires. It may not be fitted to a shared or building entrance. The permission is given on these terms:',
  locksAccess:
    'Landlord’s way in. On or before the day the lock is fitted, the Tenant shall tell the Landlord in writing its make and model and give the Landlord a working means of entry that needs no app, account or fingerprint, such as a code of the Landlord’s own or a key, card or fob. The Tenant shall keep that means of entry working, shall give the Landlord a new one before changing or replacing it, and shall not delete it, disable it or put a time limit on it.',
  locksUse:
    'Use by the Landlord. Holding a means of entry gives the Landlord no wider right to enter. The Landlord may use it only in an emergency, with the Tenant’s consent, or for an entry that the Landlord’s Access clause allows and of which the Landlord has given the notice that clause requires, and shall not share it except with a person making such an entry for the Landlord. The Landlord shall not use the lock, or any record it keeps, to monitor when the Tenant or the Tenant’s guests come and go, and shall not change a code, disable the Tenant’s access or remove the lock as a way of enforcing this Lease.',
  locksFailure:
    'Failure. The Tenant bears the risk of the lock’s batteries, connection and software, including the cost of the Tenant’s own lockout. If the Landlord cannot enter in an emergency because the means of entry does not work, the Landlord may force entry, and the Tenant shall pay the reasonable cost of the entry and of repairing the door. If it does not work for an entry on notice, the Tenant shall pay the Landlord’s reasonable wasted costs.',
  locksMoveOut:
    'Moving out. The Tenant shall keep the original lock undamaged, and when the Lease ends shall refit it and make good the door. If the Landlord agrees in writing to keep the smart lock instead, the Tenant shall reset it and hand over every code, key and administrator right.',
  locksAfter:
    'This clause does not limit any right the law gives a tenant to change or add a lock, or to ask for a change to the Property that is needed because of a disability.',
  alterationsHeading: 'Alterations',
  alterations:
    'The Tenant shall not redecorate, change the locks, or make alterations to the Property without the Landlord’s written consent, which shall not be unreasonably withheld for minor changes that can be reversed.',
  petsHeading: 'Pets',
  petsNoText:
    'The Tenant shall not keep pets at the Property. This does not apply to an assistance animal that the law entitles the Tenant or a member of the household to keep.',
  petsConsentText:
    'The Tenant shall not keep pets at the Property without the Landlord’s written consent, which shall not be unreasonably withheld. This does not apply to an assistance animal that the law entitles the Tenant or a member of the household to keep.',
  petsYesText:
    'The Tenant may keep ordinary domestic pets at the Property, and is responsible for any damage or nuisance they cause.',
  petsRevoke: (complaints: number, removal: number) =>
    ` The Landlord may withdraw permission for a pet, by written notice to the Tenant, if the pet unreasonably interferes with a neighbor’s quiet enjoyment of their home, or if the Landlord receives ${complaints} or more written complaints about noise from the pet, made on different days, in any period of three months. The notice shall say which of these grounds applies and describe each complaint or disturbance the Landlord relies on, with its date. The Tenant shall then remove that pet from the Property within ${days(removal)} of the notice, and shall not bring a new pet to the Property without the Landlord’s written consent. The Landlord may not withdraw permission in this way for an assistance animal that the law entitles the Tenant or a member of the household to keep.`,
  animalsHeading: 'Assistance Animals',
  animals:
    'A service animal that is trained to do work or perform tasks for a person with a disability, and an emotional support animal or other assistance animal that the law entitles the Tenant or a member of the household to keep because of a disability (each an “Assistance Animal”), is not a pet under this Lease. The Pets clause, and any limit on the breed, size, weight or number of pets, does not apply to an Assistance Animal, and the Landlord shall not charge pet rent, a pet fee or an extra deposit for one, or require extra insurance for one. The Tenant may ask to keep an Assistance Animal at any time, in writing or not. If it is not obvious that an animal is a service animal, the Landlord may ask only whether it is needed because of a disability and what work or task it has been trained to do, and shall not ask for a demonstration. For any other Assistance Animal, if the disability or the need for the animal is not obvious or already known to the Landlord, the Landlord may ask for reliable information that confirms it, from a health professional or another reliable person who knows the circumstances; a certificate, registration or identity card bought online is not enough on its own. The Landlord shall not ask about the nature or severity of a disability or for medical records, and shall not require the animal to be certified or registered or to wear a vest. The Landlord shall answer a request promptly.',
  animalsAfter:
    'The Tenant shall keep an Assistance Animal under control, clean up after it, comply with the licensing and vaccination laws that apply to it, and pay for any damage it causes beyond normal wear and tear. The Landlord may refuse an Assistance Animal, or require one to be removed, only as the law allows: where that particular animal is a direct threat to the health or safety of others, or would cause substantial damage to the property of others, and the threat or damage cannot be removed or sufficiently reduced by another reasonable step, or where keeping it would be an undue burden on the Landlord. The number of complaints made about an animal is not by itself such a ground. Nothing in this clause limits a right under any federal, state or local fair housing or disability law, and where one of those laws gives more protection, it applies.',
  smokingHeading: 'Smoking',
  smokingText: 'Smoking and vaping are not allowed inside the Property.',
  quietHeading: 'Quiet Enjoyment',
  quiet:
    'While the Tenant pays the rent and keeps to this Lease, the Tenant may live in the Property without interference from the Landlord or anyone acting for the Landlord, except as this Lease allows.',
  accessHeading: 'Landlord’s Access',
  access: (hours: number) =>
    `The Landlord may enter the Property at reasonable times to inspect it, carry out repairs or show it to prospective tenants or buyers, after giving the Tenant at least ${hours} hours’ written notice or any longer notice the law requires. No notice is needed in an emergency.`,
  sublettingHeading: 'Subletting',
  subletting:
    'The Tenant shall not sublet the Property, take in a lodger or transfer this Lease without the Landlord’s written consent.',
  insuranceHeading: 'Insurance',
  insurance:
    'The Landlord’s insurance does not cover the Tenant’s belongings. The Tenant is advised to insure them.',
  insuranceRequired: (amount: string) =>
    `The Landlord’s insurance does not cover the Tenant’s belongings. The Tenant shall keep a renter’s insurance policy in force for the whole of this Lease, with personal liability cover of at least ${amount}, and shall show the Landlord proof of it when asked.`,
  earlyHeading: 'Early Termination',
  earlyText: (fee: string) =>
    `The Tenant may end this Lease before its end date by giving the Landlord at least 30 days’ written notice and paying an early termination fee of ${fee} with the notice. The Tenant shall pay the rent up to the day the Tenant leaves. Once the fee and that rent are paid, the Tenant owes no rent for any later period, and the security deposit is dealt with under the Security Deposit clause. This fee is a fair estimate of the Landlord’s loss, not a penalty.`,
  leadHeading: 'Lead-Based Paint Disclosure',
  leadWarning:
    'Housing built before 1978 may contain lead-based paint. Lead from paint, paint chips, and dust can pose health hazards if not managed properly. Lead exposure is especially harmful to young children and pregnant women. Before renting pre-1978 housing, lessors must disclose the presence of known lead-based paint and/or lead-based paint hazards in the dwelling. Lessees must also receive a federally approved pamphlet on lead poisoning prevention.',
  leadAfter:
    'The Property was built before 1978. The Landlord has told the Tenant what the Landlord knows about lead-based paint and lead-based paint hazards in the Property, has given the Tenant every record and report the Landlord has about them, and has given the Tenant the pamphlet “Protect Your Family From Lead in Your Home”. The disclosure form signed by both Parties is attached to this Lease and forms part of it.',
  militaryHeading: 'Military Service',
  military:
    'A Tenant who enters military service after signing this Lease, or who receives military orders for a permanent change of station or a deployment of 90 days or more, may end this Lease as the Servicemembers Civil Relief Act allows.',
  moveOutHeading: 'Moving Out',
  moveOut:
    'When the Lease ends, the Tenant shall remove all belongings, return every key and access device, and give the Landlord a forwarding address in writing. Anything left behind may be dealt with as the law allows. If the Tenant stays on without the Landlord’s consent, the Tenant shall pay rent for each day of the stay and any loss the stay causes the Landlord, as far as the law allows.',
  guarantyHeading: 'Guaranty',
  guaranty: (guarantor: string) =>
    `${guarantor} (the “Guarantor”) guarantees to the Landlord that the Tenant will pay the rent and every other sum due under this Lease and will keep to the Tenant’s other obligations. The Landlord may claim from the Guarantor without first claiming from the Tenant or the security deposit. The guaranty covers any period the Tenant stays on after the end date, and is not released by a change to this Lease that the Guarantor has agreed to in writing.`,
  guarantorRole: 'Guarantor',
  leaseName: 'this Lease',
  lawTail:
    ' If any term of it is less favorable to the Tenant than those laws allow, the law applies instead of that term.',
  defaultHeading: 'Breach',
  defaultText:
    'If the Tenant does not pay rent or seriously breaches this Lease and does not put it right within a reasonable time of being asked in writing, the Landlord may take the steps the law allows to end the Lease and recover the Property. The Landlord shall not remove the Tenant, change the locks or cut off services except through the procedure the law provides.',
  notaryDocument: 'This Lease',
  generalHeading: 'General',
  general:
    'This Lease is the entire agreement between the Parties about the Property and may be changed only in writing signed by both. Unless this Lease says otherwise, notices must be in writing and delivered to the Property for the Tenant and to the Landlord’s address above for the Landlord. It may be signed in counterparts and by electronic signature, where the law allows.',
  signatureLead: 'Signed by the Parties on the dates below.',
  landlordRole: 'Landlord',
  tenantRole: 'Tenant',
  // Demo answers: made-up examples, `|` between entries.
  demoTenants: (first: string, second: string) => `${first} and ${second}`,
  demoOccupants: (tenants: string, children: string) => `${tenants} and ${children}`,
  demoChildren: 'one child|two children|a teenage child',
  demoParking:
    'parking space 12 and storage locker B|one assigned parking space|garage bay 3|street parking permit for one car',
  demoIncluded: 'Water\nTrash collection|Water\nSewer\nBuilding insurance|Heat\nWater',
  demoEarlyFees: 'two months’ rent|one month’s rent|USD 1,500',
  demoInsurance: 'USD 100,000|USD 300,000|USD 50,000',
});
