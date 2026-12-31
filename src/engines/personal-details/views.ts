/**
 * The text as it reads, not as its lines break. Both changes swap one character for another, so
 * whatever is found in the result stands at the same place in the text.
 */

/** A line shorter than this ended because its writer ended it, not because it was full. */
const FULL_LINE = 45;
/** A form's label is short. */
const LONGEST_LABEL = 40;

const LABEL_SHAPE = /^[\p{L}\s'’/()#.&-]{2,}:?$/u;
const LABEL_WORD =
  /(?:^|[^\p{L}])(?:names?|patient|dob|birth(?:date|day)?|address|street|city|zip|phone|mobile|cell|fax|e-?mail|ssn|mrn|npi|numbers?|no\.|#|ids?|keys?|tokens?|passwords?|passcode|pin|secret|user ?name|login|signed in as|account|policy|member|subscriber|insured|guarantor|physician|provider|surgeon|therapist|employer|contact|spouse|guardian|mother|father|license|licence|passport|serial|record|chart|prepared by|signed by)(?![\p{L}])/iu;

/** Whether a line, or a cell of a form, only says what stands under it: "Patient name". */
export function isLabel(line: string): boolean {
  const words = line.trim();
  return words.length <= LONGEST_LABEL && LABEL_SHAPE.test(words) && LABEL_WORD.test(words);
}

/**
 * A break that only wraps a full line becomes a space, so that a name or a date that goes on in
 * the next line is seen whole. One between a label and what stands under it becomes a colon.
 */
export function asRead(text: string): string {
  let start = 0;
  return text.replace(/\n/g, (mark, at: number) => {
    const from = start;
    start = at + 1;
    if (!/^[\p{L}\d]/u.test(text.slice(at + 1, at + 3))) return mark;
    const length = at - from;
    if (length >= FULL_LINE) {
      const goesOn = /[\p{L},]$|(?:^|[^\p{L}])\p{L}{1,4}\.$/u;
      return goesOn.test(text.slice(at - 8, at)) ? ' ' : mark;
    }
    const line = text.slice(from, at);
    if (length > LONGEST_LABEL || !isLabel(line)) return mark;
    // A label under a label is a list of them, with nothing to read into.
    const next = text.slice(at + 1, at + 2 + LONGEST_LABEL).split('\n', 1)[0] ?? '';
    if (isLabel(next)) return mark;
    return /:\s*$/.test(line) ? ' ' : ':';
  });
}
