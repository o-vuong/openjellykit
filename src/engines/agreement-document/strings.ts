import { defineStrings } from '@/lib/strings';

export const s = defineStrings('engines/agreement-document', {
  blank: '____________________',
  partyWithAddress: (name: string, address: string) => `${name}, of ${address}`,
  signatureFor: (party: string) => `For ${party}`,
  signatureRole: (role: string, party: string) => `${role}: ${party}`,
  signatureLine: 'Signature: ____________________',
  signatureName: (name: string) => `Name and title: ${name}`,
  signatureDate: 'Date: ____________________',
  pageNumber: (page: number, total: number) => `${page} / ${total}`,
  clauseNumber: (number: number) => `${number}.`,
  itemLetter: (index: number) => `(${'abcdefghijklmnopqrstuvwxyz'[index] ?? ''})`,
  cannotWritePdf: (characters: string) =>
    `The PDF can only use Western European letters, so it cannot include ${characters}. The Word and text downloads keep every character.`,
  badDate: (text: string) => `“${text}” is not a date. Write it as YYYY-MM-DD, or leave it empty.`,
  tooLong: (field: string, max: number) => `${field} is longer than ${max} characters.`,
  notWholeNumber: (field: string, min: number, max: number) =>
    `${field} must be a whole number from ${min} to ${max}.`,
});
