# agreement-document

The shared core of documents made of a title, paragraphs, numbered clauses and signature blocks:
contracts, letters and notices. Used by the document generators in `src/tools/business/`
(`nda-generator`, `contractor-agreement-generator`, `lease-agreement-generator` and the rest).

A tool supplies the wording, in its own `strings.ts`, and the order of the blocks. The engine
supplies:

- the block model: `title`, `paragraph`, `lines`, `clause`, `signature`;
- answer helpers: `filled` and `phrase` (blanks for empty answers), `writtenDate`, `partyText`,
  `answerLines`, `checkLength`, `checkWhole`, `numberClauses`, and `notarization` (a clause that
  makes notarization in a named place a condition, plus the notary’s certificate);
- three writers: `agreementToText`, `agreementToPdf` (Times, numbered pages, pdf-lib) and
  `agreementToDocx` (docx). The last two load their libraries on first use;
- `pdfProblems`, which lists characters the PDF's standard fonts cannot draw.

The interface for these documents is `@/ui/agreement`.
