# personal-details

Finds personal details in plain text, and in text that has a place on a page. Import it as
`@/engines/personal-details`. Pure and synchronous: nothing is stored, logged or sent. Used by
`security/text-redactor`, `pdf/redact-pdf` and `image/screenshot-studio`.

| Export                                  | Does                                                                                          |
| --------------------------------------- | --------------------------------------------------------------------------------------------- |
| `detect(text, { kinds, terms, year })`  | Everything found of those kinds, in order, without overlaps.                                  |
| `detectPlaced(pages, options, measure)` | The same for runs with a place: a box for each line a detail stands on, and `left`.           |
| `leftovers(text, matches, options)`     | What was not matched but could still point to someone, for a person to look through.          |
| `HEALTH_KINDS`                          | The 18 kinds of identifier in 45 CFR 164.514(b)(2)(i), as far as they are written as text.    |
| `PERSONAL_KINDS`                        | General personal details: the same without dates of visits, ages, URLs, employers and photos. |
| `findCards`, `findEmails`, `findIps`, … | The single scanners, for a tool that wants one of them.                                       |

## What it does not do

**It does not make anything HIPAA compliant, and no tool that uses it may say so.** Safe Harbor also
requires that nobody involved knows of anything left that could identify the person, which code
cannot decide. Names without a label, a title or a place on the lists, nicknames, rare jobs or
events, text in other languages, faces and handwriting are missed. Recall on real notes has not
been measured: the tests are made-up examples. Every tool that uses it says that a person has to
read the result.

## Rules it keeps

- A ZIP code is removed whole. The rule lets three digits stay for areas of more than 20,000 people
  by current Census data, and a list of those would go out of date without anyone noticing.
- A year may stay, except one that would show an age over 89.
- Where matches overlap, what is hidden is all that either covered. `KINDS` is in order of
  precedence and decides what the joined match is called.
- A name found once is looked for everywhere else in the text, so give it a whole document.
- Time grows in step with the length of the text, hostile text included. The tests measure it.
- Only made-up people, numbers and addresses in tests, samples and screenshots.
