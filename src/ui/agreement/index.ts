/**
 * The agreement area: the live preview of a document built with `@/engines/agreement-document`,
 * its Word, PDF and text downloads, and the notices under it.
 *
 *   import { agreementPanels } from '@/ui/agreement';
 *
 *   const panels = agreementPanels({ build: buildAgreement, fileName: () => code`lease`, … });
 *   <VisualShell fields={fields} persist="none" {...panels} />
 *
 * A website policy built with `@/engines/policy-document` has the same three props and a fourth,
 * `code`, from `policyPanels`.
 *
 * Reference: README.md beside this file.
 */
export { AgreementPreview } from './AgreementPreview';
export { agreementPanels, type AgreementPanels, type AgreementPanelsOptions } from './panels';
export { policyPanels, type PolicyPanels, type PolicyPanelsOptions } from './policy-panels';
