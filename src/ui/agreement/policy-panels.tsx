'use client';

import type { ReactNode } from 'react';
import {
  toHtmlDocument,
  toMarkdown,
  toPlainText,
  type PolicyResult,
} from '@/engines/policy-document';
import { code } from '@/lib/strings';
import { s } from '@/strings/ui/agreement';
import { Notice } from '../feedback';

export type PolicyPanelsOptions<V extends object> = {
  /** The policy for a set of answers, and what to check before publishing it. */
  build: (values: V, today: Date) => PolicyResult;
  /** The download name without its extension: `terms-of-service`. */
  fileName: string;
  /** The standing notice under the preview: what the template is and is not. */
  notice: string;
};

export type PolicyPanels<V extends object> = {
  preview: (values: V) => ReactNode;
  code: (values: V) => { label: string; text: string; filename: string }[];
  exports: (values: V) => { label: string; filename: string; mime: string; build: () => string }[];
  footer: (values: V) => ReactNode;
};

/**
 * The preview, copyable text, HTML download and notices of a website policy tool, as the four
 * props a VisualShell takes. Call it once, at module level, and spread the result into the shell.
 */
export function policyPanels<V extends object>(options: PolicyPanelsOptions<V>): PolicyPanels<V> {
  // The shell calls every panel with the same values object; build once for all of them.
  const results = new WeakMap<V, PolicyResult>();
  const result = (values: V): PolicyResult => {
    let made = results.get(values);
    if (!made) {
      made = options.build(values, new Date());
      results.set(values, made);
    }
    return made;
  };

  return {
    preview: (values) => {
      const { policy } = result(values);
      return (
        <article
          aria-label={s.policyPreviewLabel(policy.title)}
          className="max-h-[36rem] w-full scrollbar-slim overflow-y-auto rounded-md border border-line bg-surface p-5 text-sm leading-relaxed text-ink"
          tabIndex={0}
        >
          <h4 className="text-xl font-semibold">{policy.title}</h4>
          <p className="mt-1 text-ink-soft italic">{policy.effective}</p>
          {policy.sections.map((section, index) => (
            <section key={section.heading} className="mt-5">
              <h5 className="text-base font-semibold">
                {index + 1}. {section.heading}
              </h5>
              {section.blocks.map((block, blockIndex) =>
                block.kind === 'p' ? (
                  <p key={blockIndex} className="mt-2">
                    {block.text}
                  </p>
                ) : (
                  <ul key={blockIndex} className="mt-2 list-disc space-y-1 pl-5">
                    {block.items.map((item, itemIndex) => (
                      <li key={itemIndex}>{item}</li>
                    ))}
                  </ul>
                ),
              )}
            </section>
          ))}
        </article>
      );
    },
    code: (values) => {
      const { policy } = result(values);
      return [
        { label: s.markdown, text: toMarkdown(policy), filename: code`${options.fileName}.md` },
        { label: s.plainText, text: toPlainText(policy), filename: code`${options.fileName}.txt` },
      ];
    },
    exports: (values) => [
      {
        label: s.downloadHtml,
        filename: code`${options.fileName}.html`,
        mime: 'text/html',
        build: () => toHtmlDocument(result(values).policy),
      },
    ],
    footer: (values) => (
      <div className="flex flex-col gap-3">
        {result(values).warnings.map((warning) => (
          <Notice key={warning} tone="warn">
            {warning}
          </Notice>
        ))}
        <Notice tone="info">{options.notice}</Notice>
      </div>
    ),
  };
}
