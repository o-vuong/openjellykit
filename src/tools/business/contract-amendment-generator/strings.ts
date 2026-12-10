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
  changesLead: 'From the Amendment Date, the Agreement is amended as follows:',
  remainsHeading: 'Rest of the Agreement',
  remains:
    'Except as changed by this Amendment, the Agreement remains in full force and unchanged. From the Amendment Date, references to the Agreement mean the Agreement as amended by this Amendment.',
  conflictHeading: 'Conflict',
  conflict:
    'If this Amendment conflicts with the Agreement, this Amendment prevails for the matters it deals with.',
  generalHeading: 'General',
  general:
    'This Amendment is governed by the same law as the Agreement, and disputes about it are resolved in the same way. It may be signed in counterparts and by electronic signature, each of which counts as an original.',
  signatureLead: 'Signed by the Parties on the dates below.',
});
