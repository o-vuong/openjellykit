import { defineTool } from '@/lib/tool';

export default defineTool({
  slug: 'redact-pdf',
  category: 'pdf',
  title: 'Redact PDF',
  description:
    'Black out names, numbers and whole passages in a PDF for good: redacted pages are rebuilt as pictures, so the text under a box is gone, not hidden.',
  intro:
    'A black rectangle drawn over text in a PDF hides nothing: the words are still in the file for anyone to copy out. Real redaction removes what is underneath. Draw boxes over what must go, search for a word, or have personal details marked for you: names, addresses, dates, phone numbers, emails and ID numbers, on scanned pages too. One search follows the HIPAA Safe Harbor list. It helps the person who reviews the pages and does not replace them.\n\nWhen you save, each page with a box is drawn again, the boxes are painted into its pixels, and that picture replaces the page. Nothing of the original page is carried over. Pages you did not mark keep their selectable text unless you flatten every page, and the title, author and other properties are left out by default. The file never leaves your device.',
  keywords: [
    'redact pii',
    'hipaa redaction',
    'redact phi',
    'de-identify medical records',
    'black out text',
    'blackout pdf',
    'censor pdf',
    'hide text in pdf',
    'remove sensitive information',
    'permanently remove text',
    'redaction',
    'redact document',
    'white out pdf',
    'remove personal data',
    'sanitize pdf',
    'redact ssn',
  ],
  related: [
    'pdf/pdf-editor',
    'pdf/sign-pdf',
    'pdf/remove-pdf-metadata',
    'security/text-redactor',
    'pdf/rasterize-pdf',
    'pdf/crop-pdf',
    'pdf/watermark-pdf',
    'pdf/pdf-to-text',
  ],
  flags: { heavy: true, needsWorker: true },
  howItWorks: [
    'The pages are drawn by the site’s own copy of pdf.js. You drag boxes onto them, or a search reads the positions of the text the PDF stores and places a box over each match for you to check. Scanned pages are first read by a text recogniser that runs in the page.',
    'On saving, every page with a box is drawn again at the resolution you chose, each box is painted into the picture as solid black or white, and the picture is stored as a JPEG on a new page of the same size.',
    'The result is a new document, never an edit of the old one: pages you did not mark are copied into it, each with only the pictures and forms it draws itself. A page that cannot be checked that way is flattened too.',
    'Bookmarks, attachments, scripts and links to redacted pages are not copied. With “Strip PDF metadata” on, the title, author and other properties are left out as well.',
  ],
  faq: [
    {
      q: 'Can the redacted text be recovered?',
      a: 'Not from a redacted page: it holds one picture and nothing else, so there is no text layer to select or copy and nothing under the box. What is still visible on a page is still in it, so look over each page of the saved file before you send it.',
    },
    {
      q: 'Why can I no longer select text on the redacted pages?',
      a: 'Because they are pictures now. That is what makes the redaction real. Pages without a box keep their text unless you turn on “Flatten all pages”. To make the pictures searchable again afterwards, run the saved file through an OCR tool.',
    },
    {
      q: 'Does the search find everything, and is the result HIPAA compliant?',
      a: 'No to both. The health search looks for the 18 kinds of identifier in the Safe Harbor list, 45 CFR 164.514(b)(2), and reads scanned pages in English. It can still miss unusual names, and it cannot see faces, signatures or handwriting. The rule also asks that you know of nothing left that could identify the person. Someone has to read every page and adjust the boxes, which only estimate where the letters are.',
    },
    {
      q: 'What happens to pages I did not redact?',
      a: 'They are copied into the new file as they are, with their text and links. Pictures and forms that such a page lists but never draws are left behind, so nothing from a redacted page comes along in a shared list.',
    },
    {
      q: 'Can it redact a password-protected PDF?',
      a: 'Yes, with its password. Pages of a protected file cannot be copied, so every page of the redacted copy is saved as a picture, and the copy has no password.',
    },
    {
      q: 'What are the limits?',
      a: 'PDFs up to 200 MB and up to 2,000 boxes. Flattened pages are drawn at 150, 200 or 300 DPI; a page too large for the browser to draw at that size is drawn at the highest resolution that fits, and the tool says so.',
    },
  ],
  accepts: {
    kinds: ['application/pdf'],
    maxFiles: 1,
    action: 'Redact',
    intent: 'protect',
    relevance: 55,
  },
  produces: { kinds: ['application/pdf'] },
  limits: { maxInputBytes: 200 * 1024 * 1024, warnBytes: 50 * 1024 * 1024 },
});
