# agreement-document

The shared core of documents made of a title, paragraphs, numbered clauses and signature blocks:
contracts, letters and notices. Used by the document generators in `src/tools/business/`
(`nda-generator`, `contractor-agreement-generator`, `lease-agreement-generator` and the rest).

A tool supplies the wording, in its own `strings.ts`, and the order of the blocks. The engine
supplies:

- the block model: `title` (with `newPage` for a schedule that starts its own page), `paragraph`,
  `lines`, `clause`, `signature`, and `table` (columns with relative widths, figures aligned right
  with `figureColumn`, an optional bold `foot` row for totals; its header repeats on each page);
- answer helpers: `filled` and `phrase` (blanks for empty answers), `writtenDate`, `partyText`,
  `answerLines`, `checkLength`, `checkWhole`, `numberClauses`, and `notarization` (a clause that
  makes notarization in a named place a condition, plus the notary’s certificate);
- three writers: `agreementToText`, `agreementToPdf` (pdf-lib) and `agreementToDocx` (docx). The
  last two load their libraries on first use and share one layout: a centred title in capitals over
  a rule, justified Times text, clause numbers in a gutter beside Helvetica headings, lettered items
  indented under their clause, and a footer with the title and “Page N of M”. A document with
  numbered clauses that is signed after them gets a signature page: everything after the last clause
  starts a new page under “Signature page”, with signature blocks side by side in two columns.
  Letters and notices, which have no clauses, are signed where the text ends;
- paper: `PageSize` is `letter`, `a4` or `legal`, with `PAGE_POINTS` giving each size and
  `DEFAULT_PAGE_SIZE` (`letter`) used when a tool names none. The PDF and Word writers lay the
  document out on the same paper with one-inch margins. Legal (8.5 × 14 in) is never a default: a
  tool offers it only as a choice;
- `pdfProblems`, which lists characters the PDF's standard fonts cannot draw.

The interface for these documents is `@/ui/agreement`.
