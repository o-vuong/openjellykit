'use client';

import type { StatementView, ViewRow } from './logic';
import { s } from './strings';

const NUMBER = 'px-2 py-1.5 text-right whitespace-nowrap tabular-nums last:pr-0';
const LABEL = 'px-2 py-1.5 text-left text-xs font-normal whitespace-nowrap text-ink-soft';

function LinesTable({
  view,
  title,
  label,
  rows,
  total,
  withHours,
}: {
  view: StatementView;
  title: string;
  label: string;
  rows: ViewRow[];
  total: ViewRow;
  withHours: boolean;
}) {
  const figures = (row: ViewRow) => (
    <>
      {withHours ? (
        <>
          <td className={NUMBER}>{row.hours}</td>
          <td className={NUMBER}>{row.rate}</td>
        </>
      ) : null}
      <td className={NUMBER}>{row.amount}</td>
      {view.showYtd ? <td className={NUMBER}>{row.ytd}</td> : null}
    </>
  );
  return (
    <div className="overflow-x-auto" role="region" aria-label={label} tabIndex={0}>
      <table className="w-full border-collapse text-[13px]">
        <caption className="pb-1 text-left text-sm font-semibold text-ink">{title}</caption>
        <thead>
          <tr className="border-b border-line-strong">
            <th scope="col" className={`${LABEL} pl-0`}>
              {view.columns.description}
            </th>
            {withHours ? (
              <>
                <th scope="col" className={`${LABEL} text-right`}>
                  {view.columns.hours}
                </th>
                <th scope="col" className={`${LABEL} text-right`}>
                  {view.columns.rate}
                </th>
              </>
            ) : null}
            <th scope="col" className={`${LABEL} text-right last:pr-0`}>
              {view.columns.amount}
            </th>
            {view.showYtd ? (
              <th scope="col" className={`${LABEL} pr-0 text-right`}>
                {view.columns.ytd}
              </th>
            ) : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index} className="border-b border-line">
              <th scope="row" className="min-w-32 py-1.5 pr-2 text-left font-normal break-words">
                {row.label}
              </th>
              {figures(row)}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="font-semibold">
            <th scope="row" className="py-2 pr-2 text-left font-semibold">
              {total.label}
            </th>
            {figures(total)}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

/** The statement on screen: the same words and figures the PDF draws, in the site's own colors. */
export function StatementSheet({ view }: { view: StatementView }) {
  return (
    <article aria-label={view.title} className="flex flex-col gap-5 text-sm text-ink">
      <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2 border-b border-line pb-3">
        <div className="min-w-0">
          {view.employer ? (
            <p className="text-lg font-semibold break-words">{view.employer}</p>
          ) : null}
          {view.address ? (
            <p className="text-[13px] break-words whitespace-pre-wrap text-ink-soft">
              {view.address}
            </p>
          ) : null}
        </div>
        <div className="sm:text-right">
          <h4 className="font-semibold">{view.title}</h4>
          {view.payDate ? <p className="text-ink-soft tabular-nums">{view.payDate}</p> : null}
        </div>
      </header>

      {view.facts.length > 0 ? (
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
          {view.facts.map((fact) => (
            <div key={fact.label} className="min-w-0">
              <dt className="text-xs text-ink-soft">{fact.label}</dt>
              <dd className="break-words">{fact.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      <LinesTable
        view={view}
        title={view.earningsTitle}
        label={s.earningsTable}
        rows={view.earnings}
        total={view.gross}
        withHours
      />
      <LinesTable
        view={view}
        title={view.deductionsTitle}
        label={s.deductionsTable}
        rows={view.deductions}
        total={view.totalDeductions}
        withHours={false}
      />

      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-y border-ink py-3">
        <div>
          <p className="text-base font-semibold">{view.net.label}</p>
          {view.net.ytd ? <p className="text-xs text-ink-soft">{view.net.ytd}</p> : null}
        </div>
        <p className="text-2xl font-bold tabular-nums">{view.net.amount}</p>
      </div>

      {view.notes ? (
        <div>
          <p className="text-xs text-ink-soft">{view.notesLabel}</p>
          <p className="text-[13px] break-words whitespace-pre-wrap text-ink-soft">{view.notes}</p>
        </div>
      ) : null}
    </article>
  );
}
