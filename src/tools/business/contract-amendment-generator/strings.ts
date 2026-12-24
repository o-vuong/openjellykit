import { defineStrings } from '@/lib/strings';

export const s = defineStrings('business/contract-amendment-generator', {
  // Controls
  firstParty: 'First party',
  secondParty: 'Second party',
  partyPlaceholder: 'Company or person',
  agreementName: 'Agreement being amended',
  agreementPlaceholder: 'Consulting Agreement',
  agreementHelp: 'Its title, as written at the top of the original.',
  agreementDate: 'Date of that agreement',
  datePlaceholder: 'YYYY-MM-DD',
  number: 'This is',
  numberNone: 'An amendment',
  numberFirst: 'The first amendment',
  numberSecond: 'The second amendment',
  numberThird: 'The third amendment',
  effectiveDate: 'Changes take effect on',
  dateHelp: 'Leave empty to fill it in by hand.',
  changes: 'Changes',
  changesPlaceholder:
    'Clause 3 (Fees) is replaced with: “The Client shall pay the Consultant USD 95 per hour.”\nThe end date in clause 2 is changed to 31 December 2026.\nA new clause 14 is added: “The Consultant may use subcontractors with the Client’s written consent.”',
  changesHelp:
    'One change per line. Quote the new wording exactly, and name the clause it replaces or follows.',
  reason: 'Background',
  reasonPlaceholder: 'extend the term and update the hourly rate',
  reasonHelp: 'Optional. Completes “The Parties wish to amend the Agreement to…”.',
  firstSigner: 'First party signs as',
  secondSigner: 'Second party signs as',
  signerPlaceholder: 'Name, Title',
  changesEffective: 'Changes take effect on',
  changesEffectiveHelp: 'Leave empty if they take effect on the date of the amendment.',
  noWaiver: 'Keep rights over earlier breaches',
  noWaiverHelp: 'Says that signing this does not forgive anything that already went wrong.',
  pageSize: 'PDF page size',
  letter: 'Letter',
  a4: 'A4',
  notAdvice:
    'This is a general template, not legal advice. Check how the original agreement says it can be changed: some require a particular form or more signatures. Have a lawyer check changes that matter.',

  // The document
  titleNone: 'Amendment to Agreement',
  titleFirst: 'First Amendment to Agreement',
  titleSecond: 'Second Amendment to Agreement',
  titleThird: 'Third Amendment to Agreement',
  opening: (
    title: string,
    date: string,
    first: string,
    second: string,
    agreement: string,
    agreementDate: string,
  ) =>
    `This ${title} (the “Amendment”) is made on ${date} (the “Amendment Date”) between ${first} and ${second} (together the “Parties”). It amends the ${agreement} between the Parties dated ${agreementDate} (the “Agreement”).`,
  background: (reason: string) => `The Parties wish to amend the Agreement to ${reason}.`,
  definitionsHeading: 'Definitions',
  definitions:
    'Words defined in the Agreement have the same meaning in this Amendment unless this Amendment says otherwise.',
  changesHeading: 'Amendments',
  changesLead:
    'In return for the promises each Party makes in this Amendment, the receipt and sufficiency of which each Party acknowledges, the Parties agree that the Agreement is amended as follows, with effect from the Amendment Date:',
  changesLeadDated: (date: string) =>
    `In return for the promises each Party makes in this Amendment, the receipt and sufficiency of which each Party acknowledges, the Parties agree that the Agreement is amended as follows, with effect from ${date} (the “Change Date”):`,
  remainsHeading: 'Rest of the Agreement',
  remains:
    'Except as changed by this Amendment, the Agreement remains in full force and unchanged. From the Amendment Date, references to the Agreement mean the Agreement as amended by this Amendment.',
  authorityHeading: 'Authority and Confirmation',
  authority:
    'Each Party confirms that it has the power and authority to enter into this Amendment, that the person signing for it is authorized to do so, and that the Agreement as amended is its valid and binding obligation. The Parties ratify and confirm the Agreement as amended.',
  noWaiverHeading: 'No Waiver',
  noWaiverText:
    'This Amendment does not waive any breach of the Agreement that happened before the Amendment Date, or any right or remedy that arises from one, unless it says so expressly.',
  amendmentName: 'this Amendment',
  conflictHeading: 'Conflict',
  conflict:
    'If this Amendment conflicts with the Agreement, this Amendment prevails for the matters it deals with.',
  generalHeading: 'General',
  general:
    'This Amendment is governed by the same law as the Agreement, and disputes about it are resolved in the same way. It is the whole of what the Parties have agreed about the changes it makes, and may itself be changed only in the way the Agreement allows. It binds and benefits each Party’s successors and permitted assigns. It may be signed in counterparts and by electronic signature, each of which counts as an original.',
  signatureLead: 'Signed by the Parties on the dates below.',
  // Demo answers: made-up examples, `|` between entries.
  demoAgreements:
    'Consulting Agreement|Master Services Agreement|Software License Agreement|Supply Agreement|Commercial Lease',
  demoChanges:
    'Clause 3 (Fees) is replaced with: “The Client shall pay the Consultant USD 110 per hour.”\nThe end date in clause 2 is changed to 30 June 2027.|Clause 5 (Delivery) is replaced with: “The Supplier shall deliver each order within 10 business days.”\nA new clause 12 is added: “Either Party may end this Agreement on 60 days’ written notice.”|The monthly fee in Schedule A is changed to USD 4,200.\nClause 8 (Support Hours) is changed to read 8:00 a.m. to 6:00 p.m. Eastern Time, Monday to Friday.|Clause 4 (Term) is changed so that the Agreement renews for successive one-year terms.\nA new clause 15 is added: “The Consultant may use subcontractors with the Client’s written consent.”',
  demoReasons:
    'extend the term and update the hourly rate|shorten delivery times and add a right to end on notice|update the monthly fee and support hours|add automatic renewal and allow subcontracting',
});
