'use client';

import { VisualShell } from '@/shells';
import { policyPanels } from '@/ui/agreement';
import { buildPolicy } from './logic';
import { fields, type Options } from './options';
import { demoAnswers } from './demo';
import { s } from './strings';

const panels = policyPanels<Options>({
  build: buildPolicy,
  fileName: 'refund-policy',
  notice: s.disclaimer,
});

export default function RefundPolicyGenerator() {
  // The business details are not secret, but nothing is gained by putting them in the address.
  return <VisualShell demo={demoAnswers} fields={fields} persist="none" {...panels} />;
}
