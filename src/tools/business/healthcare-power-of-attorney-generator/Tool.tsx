'use client';

import { code } from '@/lib/strings';
import { VisualShell } from '@/shells';
import { agreementPanels } from '@/ui/agreement';
import { buildAgreement, warnings } from './logic';
import { fields, type Options } from './options';
import { s } from './strings';

const panels = agreementPanels<Options>({
  build: buildAgreement,
  fileName: () => code`health-care-power-of-attorney`,
  pageSize: (values) => values.pageSize,
  notice: s.notAdvice,
  warnings,
  previewLabel: s.previewLabel,
});

export default function HealthCarePowerOfAttorneyGenerator() {
  return <VisualShell fields={fields} persist="none" {...panels} />;
}
