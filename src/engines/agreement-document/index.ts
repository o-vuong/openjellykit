/**
 * Agreement-document engine: the shared core of documents made of a title, paragraphs, numbered
 * clauses and signature blocks (contracts, letters, notices), and their plain-text, PDF and Word
 * forms.
 *
 * A tool supplies the wording and the order of the blocks; the engine supplies the block model,
 * the helpers that turn answers into text (blanks, dates, lengths) and the three writers. The PDF
 * and Word writers load their libraries, and their own code, on first use.
 */
import { DEFAULT_PAGE_SIZE, type Agreement, type PageSize } from './document';

export {
  BLANK,
  DEFAULT_PAGE_SIZE,
  PAGE_POINTS,
  agreementToText,
  answerLines,
  checkLength,
  checkWhole,
  clauseLabel,
  contractDate,
  figureColumn,
  filled,
  itemLabel,
  notarization,
  numberClauses,
  partyText,
  pdfProblemMessage,
  pdfProblems,
  phrase,
  signatureLines,
  tableToText,
  writtenDate,
  type Agreement,
  type Block,
  type Clause,
  type ClauseDraft,
  type PageSize,
  type TableColumn,
} from './document';

/** The document as a PDF, in Times, with numbered pages. */
export async function agreementToPdf(
  agreement: Agreement,
  pageSize: PageSize,
): Promise<Uint8Array> {
  const { agreementToPdf: write } = await import('./export');
  return write(agreement, pageSize);
}

/** The document as a Word file, on the same paper as the PDF. */
export async function agreementToDocx(
  agreement: Agreement,
  pageSize: PageSize = DEFAULT_PAGE_SIZE,
): Promise<Uint8Array> {
  const { agreementToDocx: write } = await import('./export');
  return write(agreement, pageSize);
}
