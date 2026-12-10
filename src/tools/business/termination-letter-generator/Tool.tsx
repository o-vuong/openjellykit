'use client';

import { code } from '@/lib/strings';
import { VisualShell } from '@/shells';
import { agreementPanels } from '@/ui/agreement';
import { buildAgreement } from './logic';
import { fields, type Options } from './options';
import { s } from './strings';

const panels = agreementPanels<Options>({
  build: buildAgreement,
  fileName: () => code`termination-letter`,
  pageSize: (values) => values.pageSize,
  notice: s.notAdvice,
  previewLabel: s.previewLabel,
});

export default function TerminationLetterGenerator() {
  return <VisualShell fields={fields} persist="none" {...panels} />;
}
