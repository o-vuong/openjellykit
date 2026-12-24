'use client';

import { Dices, Eraser, FileText, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { downloadBlob } from '@/lib/download';
import { isAbortError } from '@/lib/errors';
import { createWorkerClient } from '@/lib/worker';
import {
  Button,
  DownloadButton,
  EmptyState,
  ErrorNotice,
  FieldsForm,
  IconButton,
  Pane,
  ReadoutStatus,
  Spinner,
  TextInput,
  ToolLayout,
  useFieldValues,
} from '@/ui';
import {
  MAX_DEDUCTIONS,
  MAX_EARNINGS,
  assertWritable,
  buildStatement,
  fileStem,
  firstDeductions,
  firstEarnings,
  sampleDeductions,
  sampleEarnings,
  statementCsv,
  statementView,
  type DeductionRow,
  type EarningRow,
  type Statement,
  type StatementView,
} from './logic';
import { fields } from './options';
import type { PdfWorkerApi } from './pdf.worker';
import { StatementSheet } from './StatementSheet';
import { demoStatement } from './demo';
import { s } from './strings';

/*
 * Two growing lists of rows beside a live statement: no shell holds that, so
 * the tool is composed from the kit. The figures are worked out as the person
 * types; only the PDF, whose library is large and synchronous, is built in a
 * worker, and only when it is asked for.
 */

const worker = createWorkerClient<PdfWorkerApi>(
  () => new Worker(new URL('./pdf.worker.ts', import.meta.url), { type: 'module' }),
);

let lastId = 0;
const newId = () => String((lastId += 1));

const emptyEarning = (): EarningRow => ({
  id: newId(),
  description: '',
  hours: '',
  rate: '',
  amount: '',
  yearToDate: '',
});

const emptyDeduction = (): DeductionRow => ({
  id: newId(),
  label: '',
  percent: '',
  amount: '',
  yearToDate: '',
});

type Outcome =
  | { ok: true; statement: Statement; view: StatementView; pdfProblem: unknown }
  | { ok: false; error: unknown };

export default function EarningsStatementGenerator() {
  // Names and pay stay out of the address bar.
  const { values, set, patch, reset } = useFieldValues(fields, { persist: 'none' });
  const [earnings, setEarnings] = useState<EarningRow[]>(() => firstEarnings(newId));
  const [deductions, setDeductions] = useState<DeductionRow[]>(() => firstDeductions(newId));
  const [building, setBuilding] = useState(false);
  const [buildError, setBuildError] = useState<unknown>(null);
  const buildJob = useRef<AbortController | null>(null);

  useEffect(
    () => () => {
      buildJob.current?.abort();
      buildJob.current = null;
    },
    [],
  );

  const outcome = useMemo((): Outcome | null => {
    try {
      const statement = buildStatement(values, earnings, deductions);
      if (!statement) return null;
      const view = statementView(statement, values);
      let pdfProblem: unknown = null;
      try {
        assertWritable(view);
      } catch (problem) {
        pdfProblem = problem;
      }
      return { ok: true, statement, view, pdfProblem };
    } catch (error) {
      return { ok: false, error };
    }
  }, [values, earnings, deductions]);
  const ready = outcome?.ok ? outcome : null;

  function editEarning(id: string, change: Partial<EarningRow>) {
    setBuildError(null);
    setEarnings((rows) => rows.map((row) => (row.id === id ? { ...row, ...change } : row)));
  }
  function editDeduction(id: string, change: Partial<DeductionRow>) {
    setBuildError(null);
    setDeductions((rows) => rows.map((row) => (row.id === id ? { ...row, ...change } : row)));
  }

  function loadSample() {
    patch({
      employer: s.sampleEmployer,
      employerAddress: s.sampleEmployerAddress,
      employee: s.sampleEmployee,
      employeeId: s.sampleEmployeeId,
      periodStart: s.samplePeriodStart,
      periodEnd: s.samplePeriodEnd,
      payDate: s.samplePayDate,
      currency: 'USD',
      notes: s.sampleNotes,
    });
    setEarnings(sampleEarnings(s.sampleEarnings, newId));
    setDeductions(sampleDeductions(s.sampleDeductions, newId));
    setBuildError(null);
  }

  function loadDemo() {
    const demo = demoStatement();
    patch(demo.values);
    setEarnings(sampleEarnings(demo.earnings, newId));
    setDeductions(sampleDeductions(demo.deductions, newId));
    setBuildError(null);
  }

  function clearAll() {
    reset();
    setEarnings(firstEarnings(newId));
    setDeductions(firstDeductions(newId));
    setBuildError(null);
  }

  async function downloadPdf() {
    if (!ready) return;
    buildJob.current?.abort();
    const controller = new AbortController();
    buildJob.current = controller;
    const { signal } = controller;
    setBuilding(true);
    setBuildError(null);
    try {
      const { view, statement } = ready;
      const bytes = await worker.run((api) => api.build(view), signal);
      if (buildJob.current !== controller || signal.aborted) return;
      downloadBlob(
        new Blob([bytes as Uint8Array<ArrayBuffer>], { type: 'application/pdf' }),
        `${fileStem(statement)}.pdf`,
      );
    } catch (error) {
      if (buildJob.current !== controller || signal.aborted || isAbortError(error)) return;
      setBuildError(error);
    } finally {
      if (buildJob.current === controller) {
        buildJob.current = null;
        setBuilding(false);
      }
    }
  }

  return (
    <ToolLayout>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-4">
          <Pane
            title={s.details}
            actions={
              <div className="flex items-center gap-0.5">
                <IconButton
                  label={s.loadSample}
                  icon={<Sparkles aria-hidden="true" />}
                  onClick={loadSample}
                />
                <IconButton label={s.demo} icon={<Dices aria-hidden="true" />} onClick={loadDemo} />
                <IconButton
                  label={s.clearAll}
                  icon={<Eraser aria-hidden="true" />}
                  onClick={clearAll}
                />
              </div>
            }
          >
            <FieldsForm fields={fields} values={values} onChange={set} layout="grid" />
          </Pane>

          <Pane
            title={s.earnings}
            footer={earnings.length >= MAX_EARNINGS ? s.earningsFull(MAX_EARNINGS) : s.earningsHint}
          >
            <div className="flex flex-col gap-3">
              {earnings.map((row, index) => (
                <fieldset key={row.id} className="min-w-0 rounded-md border border-line p-3">
                  <legend className="px-1 text-xs font-medium text-ink-soft">
                    {s.earningLegend(index + 1)}
                  </legend>
                  <div className="flex items-end gap-2">
                    <TextInput
                      label={s.description}
                      value={row.description}
                      maxLength={120}
                      onChange={(description) => editEarning(row.id, { description })}
                      className="min-w-0 flex-1"
                    />
                    <IconButton
                      label={s.removeEarning(index + 1)}
                      icon={<Trash2 aria-hidden="true" />}
                      onClick={() =>
                        setEarnings((rows) =>
                          rows.length > 1
                            ? rows.filter((item) => item.id !== row.id)
                            : [emptyEarning()],
                        )
                      }
                    />
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <TextInput
                      label={s.hours}
                      inputMode="decimal"
                      value={row.hours}
                      onChange={(hours) => editEarning(row.id, { hours })}
                    />
                    <TextInput
                      label={s.rate}
                      inputMode="decimal"
                      value={row.rate}
                      onChange={(rate) => editEarning(row.id, { rate })}
                    />
                    <TextInput
                      label={s.amount}
                      inputMode="decimal"
                      value={row.amount}
                      onChange={(amount) => editEarning(row.id, { amount })}
                    />
                    <TextInput
                      label={s.yearToDate}
                      inputMode="decimal"
                      value={row.yearToDate}
                      onChange={(yearToDate) => editEarning(row.id, { yearToDate })}
                    />
                  </div>
                </fieldset>
              ))}
              <div>
                <Button
                  icon={<Plus aria-hidden="true" />}
                  disabled={earnings.length >= MAX_EARNINGS}
                  onClick={() => setEarnings((rows) => [...rows, emptyEarning()])}
                >
                  {s.addEarning}
                </Button>
              </div>
            </div>
          </Pane>

          <Pane
            title={s.deductions}
            footer={
              deductions.length >= MAX_DEDUCTIONS
                ? s.deductionsFull(MAX_DEDUCTIONS)
                : s.deductionsHint
            }
          >
            <div className="flex flex-col gap-3">
              {deductions.map((row, index) => (
                <fieldset key={row.id} className="min-w-0 rounded-md border border-line p-3">
                  <legend className="px-1 text-xs font-medium text-ink-soft">
                    {s.deductionLegend(index + 1)}
                  </legend>
                  <div className="flex items-end gap-2">
                    <TextInput
                      label={s.deductionLabel}
                      value={row.label}
                      maxLength={120}
                      onChange={(label) => editDeduction(row.id, { label })}
                      className="min-w-0 flex-1"
                    />
                    <IconButton
                      label={s.removeDeduction(index + 1)}
                      icon={<Trash2 aria-hidden="true" />}
                      onClick={() =>
                        setDeductions((rows) =>
                          rows.length > 1
                            ? rows.filter((item) => item.id !== row.id)
                            : [emptyDeduction()],
                        )
                      }
                    />
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    <TextInput
                      label={s.percent}
                      inputMode="decimal"
                      suffix={s.percentSuffix}
                      value={row.percent}
                      onChange={(percent) => editDeduction(row.id, { percent })}
                    />
                    <TextInput
                      label={s.amount}
                      inputMode="decimal"
                      value={row.amount}
                      onChange={(amount) => editDeduction(row.id, { amount })}
                    />
                    <TextInput
                      label={s.yearToDate}
                      inputMode="decimal"
                      value={row.yearToDate}
                      onChange={(yearToDate) => editDeduction(row.id, { yearToDate })}
                    />
                  </div>
                </fieldset>
              ))}
              <div>
                <Button
                  icon={<Plus aria-hidden="true" />}
                  disabled={deductions.length >= MAX_DEDUCTIONS}
                  onClick={() => setDeductions((rows) => [...rows, emptyDeduction()])}
                >
                  {s.addDeduction}
                </Button>
              </div>
            </div>
          </Pane>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <Pane
            title={s.preview}
            actions={
              ready ? (
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    icon={building ? <Spinner /> : <FileText aria-hidden="true" />}
                    disabled={building || Boolean(ready.pdfProblem)}
                    onClick={downloadPdf}
                  >
                    {building ? s.building : s.downloadPdf}
                  </Button>
                  <DownloadButton
                    label={s.downloadCsv}
                    filename={`${fileStem(ready.statement)}.csv`}
                    type="text/csv"
                    content={() => statementCsv(ready.view)}
                  />
                </div>
              ) : null
            }
          >
            <ReadoutStatus
              summary={
                ready
                  ? { tone: 'ok', text: s.ready(ready.view.net.amount, values.currency) }
                  : undefined
              }
            />
            {outcome && !outcome.ok ? (
              <ErrorNotice error={outcome.error} />
            ) : ready ? (
              <div className="flex flex-col gap-3">
                {ready.pdfProblem ? <ErrorNotice error={ready.pdfProblem} /> : null}
                {buildError ? <ErrorNotice error={buildError} /> : null}
                <StatementSheet view={ready.view} />
              </div>
            ) : (
              <EmptyState icon={<FileText aria-hidden="true" />} title={s.nothingYet}>
                {s.nothingYetHint}
              </EmptyState>
            )}
          </Pane>
        </div>
      </div>
    </ToolLayout>
  );
}
