# placed-text

Text as a page or a picture shows it, for tools that find words and then cover them. Import it as
`@/engines/placed-text`. Used by `@/engines/personal-details`, `pdf/redact-pdf` and
`image/screenshot-studio`.

| Export                                    | Does                                                                                       |
| ----------------------------------------- | ------------------------------------------------------------------------------------------ |
| `linesOf(runs, { columns })`              | Runs on one baseline joined into lines. `columns` keeps wide gaps, so cells do not merge.  |
| `edgesOf(line, from, to, measure)`        | The box around part of a line, and the size of the type in it.                             |
| `uniformMeasure`                          | One unit a character, where there is no canvas to measure text with.                       |
| `createPictureReader(signal, onProgress)` | The site's own Tesseract (English), started once for several pictures. `close()` it after. |
| `runsFromRecognition(data, scale)`        | Its answer as runs, one a word. Anything of another shape is skipped.                      |

The picture never leaves the device: the recogniser and its model are fetched from this site. An
aborted `signal` stops it in the middle of a picture. A box from it is an estimate: tools that
cover text with one add room around it and ask for the result to be checked.
