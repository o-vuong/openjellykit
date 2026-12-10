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
});

export default function LeaseAgreementGenerator() {
  return <VisualShell fields={fields} persist="none" {...panels} />;
}
```

Use `persist="none"`: names, addresses and terms do not belong in the page address.
