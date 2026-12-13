'use client';

import {
  clauseLabel,
  itemLabel,
  signatureLines,
  type Agreement,
} from '@/engines/agreement-document';

/** The document as it will read, in a scrolling sheet. */
export function AgreementPreview({ agreement, label }: { agreement: Agreement; label: string }) {
  return (
    <article
      aria-label={label}
      tabIndex={0}
      className="max-h-[34rem] w-full max-w-2xl scrollbar-slim overflow-auto rounded-md border border-line bg-surface p-6 font-serif text-sm leading-relaxed text-ink shadow-lift"
    >
      {agreement.blocks.map((block, index) => {
        switch (block.kind) {
          case 'title':
            return block.newPage ? (
              <h3
                key={index}
                className="mt-8 mb-4 border-t border-line pt-6 text-center text-base font-semibold tracking-wide uppercase"
              >
                {block.text}
              </h3>
            ) : (
              <h3 key={index} className="mb-4 text-center text-lg font-semibold">
                {block.text}
              </h3>
            );
          case 'table':
            return (
              <div key={index} className="mb-4 overflow-x-auto">
                <table className="w-full border-collapse text-xs tabular-nums">
                  <thead>
                    <tr className="border-b border-ink">
                      {block.columns.map((column) => (
                        <th
                          key={column.label}
                          scope="col"
                          className={`px-1.5 py-1 font-sans font-semibold tracking-wide text-ink-soft uppercase ${column.align === 'right' ? 'text-right' : 'text-left'}`}
                        >
                          {column.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, at) => (
                      <tr key={at} className="border-b border-line">
                        {row.map((cell, column) => (
                          <td
                            key={column}
                            className={`px-1.5 py-1 align-top ${block.columns[column]?.align === 'right' ? 'text-right whitespace-nowrap' : 'text-left'}`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                  {block.foot ? (
                    <tfoot>
                      <tr className="border-t border-b border-ink font-semibold">
                        {block.foot.map((cell, column) => (
                          <td
                            key={column}
                            className={`px-1.5 py-1 ${block.columns[column]?.align === 'right' ? 'text-right whitespace-nowrap' : 'text-left'}`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    </tfoot>
                  ) : null}
                </table>
              </div>
            );
          case 'paragraph':
            return (
              <p key={index} className="mb-3">
                {block.text}
              </p>
            );
          case 'lines':
            return (
              <p key={index} className="mb-3">
                {block.lines.map((line, at) => (
                  <span key={at} className="block">
                    {line}
                  </span>
                ))}
              </p>
            );
          case 'clause':
            return (
              <section key={index} className="mb-3">
                <h4 className="font-semibold">
                  {clauseLabel(block.number)} {block.heading}
                </h4>
                {block.text ? <p>{block.text}</p> : null}
                {block.items ? (
                  <ol className="my-1 space-y-1 pl-6">
                    {block.items.map((item, at) => (
                      <li key={at} className="flex gap-2">
                        <span aria-hidden="true">{itemLabel(at)}</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ol>
                ) : null}
                {block.after ? <p>{block.after}</p> : null}
              </section>
            );
          case 'signature': {
            const [heading, ...rest] = signatureLines(block);
            return (
              <div key={index} className="mt-5">
                <p className="font-semibold">{heading}</p>
                {rest.map((line) => (
                  <p key={line} className="mt-2">
                    {line}
                  </p>
                ))}
              </div>
            );
          }
        }
      })}
    </article>
  );
}
