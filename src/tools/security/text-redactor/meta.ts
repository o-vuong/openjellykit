import { defineTool } from '@/lib/tool';

export default defineTool({
  slug: 'text-redactor',
  category: 'security',
  title: 'Text Redactor',
  description:
    'Hide names, addresses, dates, ID numbers and other personal details in text, including the 18 kinds of identifier on the HIPAA Safe Harbor list.',
  intro:
    'Paste a visit note, a support ticket, a log excerpt or an email thread and get back a copy with personal details hidden. Look for general personal details, for the 18 kinds of identifier that the HIPAA Safe Harbor method names, or only for the kinds you choose. Each one is replaced with a label such as [NAME], solid blocks, asterisks or a partial mask.\n\nDetection uses patterns and word lists and runs entirely on this page, so the text is never uploaded. It misses some names and unusual details, and no tool can decide on its own that a text is de-identified: a person has to read the result, add what was missed, and make that call.',
  keywords: [
    'redact',
    'anonymize',
    'de-identify',
    'deidentification',
    'mask personal data',
    'pii',
    'phi',
    'hipaa',
    'safe harbor',
    'medical records',
    'hide names',
    'hide email',
    'hide phone number',
    'ssn',
    'credit card mask',
    'scrub logs',
    'censor',
    'gdpr',
    'sanitize text',
  ],
  related: [
    'pdf/redact-pdf',
    'security/exif-remover',
    'security/encrypt-text',
    'text/find-and-replace',
    'security/luhn-card-validator',
    'security/hash-generator',
  ],
  howItWorks: [
    'Details with a shape of their own are found by it and checked where they carry a check digit: emails, cards, bank accounts, Social Security numbers, Medicare numbers, vehicle numbers, IP and web addresses.',
    'Other numbers are found by the words before them, such as “MRN”, “Member ID”, “Policy number” or “Serial no.”. In the health list, any other number of six digits or more is hidden as well.',
    'Names are found after words such as “Patient:” or “Dr.”, from lists of common given names and surnames, and then wherever else the same name stands. Conditions named after people, such as Parkinson’s disease, are left alone.',
    'The health list also hides every date, ages over 89, and places smaller than a state. The whole ZIP code goes, since the rule on keeping three digits depends on current census figures. Years can be kept if you ask.',
    'With the health list, words and numbers that were not hidden but could still point to someone are listed under the result for you to check.',
    'Your own words are matched anywhere, ignoring case. Matches that overlap are hidden together as one, so no fragment of either is left showing.',
  ],
  faq: [
    {
      q: 'Does this make my text HIPAA compliant?',
      a: 'No tool can do that by itself. The Safe Harbor method (45 CFR 164.514(b)(2)) asks for 18 kinds of identifier to be removed, and also that you do not know of a way the rest could identify the person. This tool looks for those 18 kinds and misses some. A person has to read the result, remove what is left, and decide with whoever is responsible for privacy where you work.',
    },
    {
      q: 'What is it likely to miss?',
      a: 'Uncommon names with nothing before them to give them away, nicknames, small towns named in passing, misspellings, a job or an event that only one person fits, and details in languages other than English. Add those to the list of words to hide.',
    },
    {
      q: 'Is the text sent anywhere?',
      a: 'No. Matching and masking run in your browser, and nothing you paste is stored. Only your choice of settings is remembered on this device, never the text or your list of words. The browser’s spelling check is off in these boxes, because some browsers send what they check to a server.',
    },
    {
      q: 'What does the partial mask keep?',
      a: 'For card and phone numbers it keeps the last four digits, and for an email address the first character and the domain. Everything else is hidden completely. With the health list nothing is kept, because part of an identifier still counts as one.',
    },
    {
      q: 'How much text can it handle?',
      a: 'Up to 5 MB of text at a time, which is roughly a thousand pages. You can list up to 200 words or phrases to hide, each up to 200 characters long.',
    },
  ],
  accepts: {
    kinds: ['text/plain'],
    maxFiles: 1,
    action: 'Redact personal details',
    intent: 'protect',
    relevance: 40,
    text: ['prose'],
  },
  produces: { kinds: ['text/plain'] },
  limits: { maxTextBytes: 5 * 1024 * 1024 },
});
