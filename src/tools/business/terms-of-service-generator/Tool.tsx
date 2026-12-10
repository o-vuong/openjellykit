'use client';

import { VisualShell } from '@/shells';
import { policyPanels } from '@/ui/agreement';
import { buildPolicy } from './logic';
import { fields, type Options } from './options';
import { s } from './strings';

const panels = policyPanels<Options>({
  build: buildPolicy,
  fileName: 'terms-of-service',
  notice: s.disclaimer,
});

export default function TermsOfServiceGenerator() {
  // The business details are not secret, but nothing is gained by putting them in the address.
  return <VisualShell fields={fields} persist="none" {...panels} />;
}
