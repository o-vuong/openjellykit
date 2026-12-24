# demo-data

Made-up but believable answers for the document generators, so a person can press **Demo** and
see a complete copy of the document before typing their own.

```ts
import { createDemo, demoValues, type Demo } from '@/engines/demo-data';
import { demoStateAnswers } from '@/engines/us-contract';

export function demoAnswers(demo: Demo = createDemo()): Partial<Options> {
  const state = demoStateAnswers(demo); // a state, its law, a county, the notary's place
  const lender = demo.party(state.usState, 0.5); // a person, or half the time a firm and its signer
  return demoValues(fields, demo, {
    ...state,
    lender: lender.name,
    lenderAddress: lender.address,
    lenderSigner: lender.signer,
    agreementDate: demo.date(3),
  });
}
```

A tool keeps its factory in `demo.ts` beside `logic.ts` and hands it to the shell:
`<VisualShell demo={demoAnswers} … />`. The shell shows a **Demo** button beside **Reset**; each
press is a new draw, and a preset route's own values (a credit note, a consultant) are kept.

- `createDemo(seed?, today?)`: the source of answers. No seed is a new draw; a seed repeats one,
  for tests. Every date is counted from `today` (this device's date by default).
- `demoValues(fields, demo, given)`: a value for every field. `given` first; otherwise menus and
  toggles at random, numbers near their default within range (a default of 0 stays 0), and
  `pageSize` left alone because the paper is the person's choice. Every value is forced into its
  field's type and range.
- `demo.party`, `demo.person`, `demo.company`, `demo.place`, `demo.phone`, `demo.email`,
  `demo.website`, and the date helpers `date`, `dateFrom`, `addMonths`, `monthStart`.
- `demoMoney`, `demoLongDate`, `demoBusiness` for the free-text amounts, policy dates and the
  business behind a policy.

The people, firms, places and contact details are invented; the goods and services in the
samples (a Toyota, Google Analytics) are real kinds of things people buy and use. First and family names are paired at random from lists in `strings.ts`;
firm and town names are made up; telephone numbers are in 555-0100 to 555-0199, the range set
aside for fiction; email addresses and websites use example.com, example.org, example.net or the
`.example` top-level domain (RFC 2606). Bank details, where a document needs them, are marked
`(demo)`.

`src/site/document-demo.test.ts` draws 60 sets for every generator and checks that the answers fit
the controls, leave no shown text box empty, use only fictional contact details, and make a
document the generator accepts.
