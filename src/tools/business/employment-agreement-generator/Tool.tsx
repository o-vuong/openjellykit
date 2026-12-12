'use client';

import { code } from '@/lib/strings';
import { VisualShell } from '@/shells';
import { agreementPanels } from '@/ui/agreement';
import { buildAgreement, warnings } from './logic';
import { fields, type Options } from './options';
import { s } from './strings';

const panels = agreementPanels<Options>({
  build: buildAgreement,
  fileName: () => code`employment-agreement`,
  pageSize: (values) => values.pageSize,
  notice: s.notAdvice,
  warnings,
});

export default function EmploymentAgreementGenerator() {
  return <VisualShell fields={fields} persist="none" {...panels} />;
}
