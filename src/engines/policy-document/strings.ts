import { defineStrings } from '@/lib/strings';

export const s = defineStrings('engines/policy-document', {
  effective: (date: string) => `Effective date: ${date}`,
  badEmail: (value: string) =>
    `“${value}” does not look like an email address, so check the contact details.`,
});
