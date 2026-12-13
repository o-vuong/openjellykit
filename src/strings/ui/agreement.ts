import { defineStrings } from '@/lib/strings';

/** The words of the document preview and its downloads, in src/ui/agreement. */
export const s = defineStrings('ui/agreement', {
  previewLabel: 'Agreement preview',
  documentPreviewLabel: 'Document preview',
  downloadWord: 'Download Word (.docx)',
  downloadPdf: 'Download PDF',
  downloadText: 'Download text',
  /** Under the preview: the paper the PDF and Word downloads use. */
  paperLetter: 'Paper: US Letter, 8.5 × 11 in',
  paperA4: 'Paper: A4, 210 × 297 mm',
  paperLegal: 'Paper: US Legal, 8.5 × 14 in',
  policyPreviewLabel: (title: string) => `${title} preview`,
  markdown: 'Markdown',
  plainText: 'Plain text',
  downloadHtml: 'Download HTML page',
});
