'use client';

import type { ReactNode } from 'react';
import {
  agreementToDocx,
  agreementToPdf,
  agreementToText,
  DEFAULT_PAGE_SIZE,
  pdfProblemMessage,
  pdfProblems,
  type Agreement,
  type PageSize,
} from '@/engines/agreement-document';
import { code } from '@/lib/strings';
import { s } from '@/strings/ui/agreement';
import { ErrorNotice, Notice } from '../feedback';
import { AgreementPreview } from './AgreementPreview';

export type AgreementPanelsOptions<V extends object> = {
  /** The document for a set of answers. May throw a ToolError for answers it refuses. */
  build: (values: V) => Agreement;
  /** The download name without its extension: `lease-agreement`. */
  fileName: (values: V) => string;
  /** The paper of the PDF and Word downloads. Default Letter; Legal only when chosen. */
  pageSize?: (values: V) => PageSize;
  /** The standing notice under the preview: what the template is and is not. */
  notice: string;
  /** Things to know about these answers, shown above the standing notice: a state rule, say. */
  warnings?: (values: V) => string[];
  /** The preview's accessible name. Default "Agreement preview". */
  previewLabel?: string;
};

type Export = {
  label: string;
  filename: string;
  build: () => Blob | string | Promise<Blob | string>;
  mime?: string;
};

export type AgreementPanels<V extends object> = {
  preview: (values: V) => ReactNode;
  exports: (values: V) => Export[];
  footer: (values: V) => ReactNode;
};

type Attempt = { agreement: Agreement } | { error: unknown };

/**
 * The preview, downloads and notices of a document tool, as the three props a VisualShell takes.
 * Call it once, at module level, and spread the result into the shell.
 */
export function agreementPanels<V extends object>(
  options: AgreementPanelsOptions<V>,
): AgreementPanels<V> {
  // The shell calls preview and footer with the same values object; build once for both.
  const attempts = new WeakMap<V, Attempt>();
  const attempt = (values: V): Attempt => {
    const cached = attempts.get(values);
    if (cached) return cached;
    let result: Attempt;
    try {
      result = { agreement: options.build(values) };
    } catch (error) {
      result = { error };
    }
    attempts.set(values, result);
    return result;
  };
  const name = (values: V, extension: string) => code`${options.fileName(values)}.${extension}`;
  const paper = (values: V): PageSize => options.pageSize?.(values) ?? DEFAULT_PAGE_SIZE;

  return {
    preview: (values) => {
      const result = attempt(values);
      return 'agreement' in result ? (
        <AgreementPreview
          agreement={result.agreement}
          label={options.previewLabel ?? s.previewLabel}
          pageSize={paper(values)}
        />
      ) : (
        <div className="w-full">
          <ErrorNotice error={result.error} />
        </div>
      );
    },
    exports: (values) => [
      {
        label: s.downloadWord,
        filename: name(values, 'docx'),
        build: async () =>
          new Blob([(await agreementToDocx(options.build(values), paper(values))) as BlobPart], {
            type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          }),
      },
      {
        label: s.downloadPdf,
        filename: name(values, 'pdf'),
        build: async () =>
          new Blob([(await agreementToPdf(options.build(values), paper(values))) as BlobPart], {
            type: 'application/pdf',
          }),
      },
      {
        label: s.downloadText,
        filename: name(values, 'txt'),
        mime: 'text/plain',
        build: () => agreementToText(options.build(values)),
      },
    ],
    footer: (values) => {
      const result = attempt(values);
      const problems = 'agreement' in result ? pdfProblems(result.agreement) : [];
      return (
        <div className="space-y-2">
          {problems.length > 0 ? (
            <Notice tone="warn" role="status">
              {pdfProblemMessage(problems)}
            </Notice>
          ) : null}
          {(options.warnings?.(values) ?? []).map((warning) => (
            <Notice key={warning} tone="warn" role="status">
              {warning}
            </Notice>
          ))}
          <Notice tone="info">{options.notice}</Notice>
        </div>
      );
    },
  };
}
