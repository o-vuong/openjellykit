import { defineStrings } from '@/lib/strings';

/** The words of the document preview and its downloads, in src/ui/agreement. */
export const s = defineStrings('ui/agreement', {
  previewLabel: 'Agreement preview',
  documentPreviewLabel: 'Document preview',
  downloadWord: 'Download Word (.docx)',
  downloadPdf: 'Download PDF',
  downloadText: 'Download text',
  policyPreviewLabel: (title: string) => `${title} preview`,
  markdown: 'Markdown',
  plainText: 'Plain text',
  downloadHtml: 'Download HTML page',
});
