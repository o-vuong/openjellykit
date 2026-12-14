'use client';

import { code } from '@/lib/strings';
import { VisualShell } from '@/shells';
import { agreementPanels } from '@/ui/agreement';
import { demoAnswers } from './demo';
import { buildAgreement, warnings } from './logic';
import { fields, type Options } from './options';
import { s } from './strings';

const panels = agreementPanels<Options>({
  build: buildAgreement,
  fileName: () => code`loan-agreement`,
  pageSize: (values) => values.pageSize,
  notice: s.notAdvice,
  warnings,
  previewLabel: s.previewLabel,
});

export default function LoanAgreementGenerator() {
  return <VisualShell fields={fields} persist="none" demo={demoAnswers} {...panels} />;
}
