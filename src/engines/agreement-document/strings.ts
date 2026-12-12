import { defineStrings } from '@/lib/strings';

export const s = defineStrings('engines/agreement-document', {
  blank: '____________________',
  partyWithAddress: (name: string, address: string) => `${name}, of ${address}`,
  signatureFor: (party: string) => `For ${party}`,
  signatureRole: (role: string, party: string) => `${role}: ${party}`,
  signatureLine: 'Signature: ____________________',
  signatureName: (name: string) => `Name and title: ${name}`,
  signatureDate: 'Date: ____________________',
  notaryHeading: 'Notarization',
  notaryClause: (document: string, place: string) =>
    `${document} takes effect only when every signature on it has been acknowledged before a notary public in ${place}. Until then it binds no one.`,
  notaryPlace: (county: string, state: string) => `${county}, ${state}`,
  notaryTitle: 'Notary’s Certificate',
  notaryPlaceLine: (place: string) => `Place: ${place}`,
  notaryCertificate:
    'On ____________________, before me, the notary public named below, personally appeared ____________________, proved to me on satisfactory evidence to be the person or persons whose names are signed on this document, and acknowledged that they signed it.',
  notaryRole: 'Notary Public',
  notaryCommission: 'Commission expires: ____________________',
  notarySeal: 'Seal:',
  signatureLabel: 'Signature',
  nameAndTitleLabel: 'Name and title',
  printedNameLabel: 'Printed name',
  dateLabel: 'Date',
  signatureFollows: '— Signature page follows —',
  pageLeftBlank: 'Remainder of this page intentionally left blank',
  signaturePage: 'Signature page',
  signaturePageOf: (title: string) => `to the ${title}, and its addendums, if any`,
  pageNumber: (page: number, total: number) => `Page ${page} of ${total}`,
  pageBefore: 'Page ',
  pageBetween: ' of ',
  clauseNumber: (number: number) => `${number}.`,
  itemLetter: (index: number) => `(${'abcdefghijklmnopqrstuvwxyz'[index] ?? ''})`,
  cannotWritePdf: (characters: string) =>
    `The PDF can only use Western European letters, so it cannot include ${characters}. The Word and text downloads keep every character.`,
  badDate: (text: string) => `“${text}” is not a date. Write it as YYYY-MM-DD, or leave it empty.`,
  tooLong: (field: string, max: number) => `${field} is longer than ${max} characters.`,
  notWholeNumber: (field: string, min: number, max: number) =>
    `${field} must be a whole number from ${min} to ${max}.`,
});
