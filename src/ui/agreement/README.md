# The agreement area

The interface of a document built with `@/engines/agreement-document`: a scrolling preview, the
Word, PDF and text downloads, a warning when the PDF cannot hold a script, and the tool's standing
notice.

```tsx
import { agreementPanels } from '@/ui/agreement';

const panels = agreementPanels({
  build: buildAgreement, // (values) => Agreement, may throw ToolError
  fileName: () => code`lease-agreement`,
  pageSize: (values) => values.pageSize,
  notice: s.notAdvice,
  warnings, // optional: (values) => string[], cautions about these answers
});

export default function LeaseAgreementGenerator() {
  return <VisualShell fields={fields} persist="none" {...panels} />;
}
```

`warnings` is for what the answers themselves run into, such as a clause the chosen state does not
enforce. Each is shown as a caution above the standing notice, and none is written into the document.

`pageSize` sets the paper of both the PDF and the Word download, and the preview names it. Offer
it as a `letter` / `a4` / `legal` field that defaults to `letter`; `src/site/document-paper.test.ts`
holds every generator to that.

Use `persist="none"`: names, addresses and terms do not belong in the page address.
