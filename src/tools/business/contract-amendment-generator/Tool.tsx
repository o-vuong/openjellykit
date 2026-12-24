'use client';

import { code } from '@/lib/strings';
import { VisualShell } from '@/shells';
import { agreementPanels } from '@/ui/agreement';
import { buildAgreement } from './logic';
import { fields, type Options } from './options';
import { demoAnswers } from './demo';
import { s } from './strings';

const panels = agreementPanels<Options>({
  build: buildAgreement,
  fileName: () => code`contract-amendment`,
  pageSize: (values) => values.pageSize,
  notice: s.notAdvice,
});

export default function ContractAmendmentGenerator() {
  return <VisualShell demo={demoAnswers} fields={fields} persist="none" {...panels} />;
}
