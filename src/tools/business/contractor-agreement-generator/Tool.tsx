'use client';

import { code } from '@/lib/strings';
import { VisualShell } from '@/shells';
import { agreementPanels } from '@/ui/agreement';
import { buildAgreement, warnings } from './logic';
import { fields, type Options } from './options';
import { demoAnswers } from './demo';
import { s } from './strings';

const panels = agreementPanels<Options>({
  build: buildAgreement,
  fileName: (values) =>
    values.role === 'consultant' ? code`consulting-agreement` : code`contractor-agreement`,
  pageSize: (values) => values.pageSize,
  notice: s.notAdvice,
  warnings,
});

export default function ContractorAgreementGenerator() {
  return <VisualShell demo={demoAnswers} fields={fields} persist="none" {...panels} />;
}
