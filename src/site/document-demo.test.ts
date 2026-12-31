/**
 * Every document generator offers a "Demo" button that fills the form with made-up answers. This
 * checks, for many draws, that those answers fit the controls, leave no shown text box empty (the
 * point is a complete copy), never use a real-looking telephone number or email domain, and make
 * a document the generator accepts.
 */
import { describe, expect, it } from 'vitest';
import { DOCUMENT_KINDS } from '@/engines/business-docs';
import { createDemo } from '@/engines/demo-data';
import { coerceValue, defaultValues, isVisible, type FieldValue, type Fields } from '@/lib/fields';
import * as billOfSale from '@/tools/business/bill-of-sale-generator/demo';
import * as billOfSaleLogic from '@/tools/business/bill-of-sale-generator/logic';
import * as billOfSaleOptions from '@/tools/business/bill-of-sale-generator/options';
import * as amendment from '@/tools/business/contract-amendment-generator/demo';
import * as amendmentLogic from '@/tools/business/contract-amendment-generator/logic';
import * as amendmentOptions from '@/tools/business/contract-amendment-generator/options';
import * as contractor from '@/tools/business/contractor-agreement-generator/demo';
import * as contractorLogic from '@/tools/business/contractor-agreement-generator/logic';
import * as contractorOptions from '@/tools/business/contractor-agreement-generator/options';
import * as cookie from '@/tools/business/cookie-policy-generator/demo';
import * as cookieLogic from '@/tools/business/cookie-policy-generator/logic';
import * as cookieOptions from '@/tools/business/cookie-policy-generator/options';
import * as demand from '@/tools/business/demand-letter-generator/demo';
import * as demandLogic from '@/tools/business/demand-letter-generator/logic';
import * as demandOptions from '@/tools/business/demand-letter-generator/options';
import * as earningsDemo from '@/tools/business/earnings-statement-generator/demo';
import * as earningsLogic from '@/tools/business/earnings-statement-generator/logic';
import * as earningsOptions from '@/tools/business/earnings-statement-generator/options';
import * as signature from '@/tools/business/email-signature-generator/demo';
import * as signatureLogic from '@/tools/business/email-signature-generator/logic';
import * as signatureOptions from '@/tools/business/email-signature-generator/options';
import * as employment from '@/tools/business/employment-agreement-generator/demo';
import * as employmentLogic from '@/tools/business/employment-agreement-generator/logic';
import * as employmentOptions from '@/tools/business/employment-agreement-generator/options';
import * as expenseDemo from '@/tools/business/expense-report/demo';
import * as expenseLogic from '@/tools/business/expense-report/logic';
import * as expenseOptions from '@/tools/business/expense-report/options';
import * as health from '@/tools/business/healthcare-power-of-attorney-generator/demo';
import * as healthLogic from '@/tools/business/healthcare-power-of-attorney-generator/logic';
import * as healthOptions from '@/tools/business/healthcare-power-of-attorney-generator/options';
import * as invoiceDemo from '@/tools/business/invoice-generator/demo';
import * as invoiceLogic from '@/tools/business/invoice-generator/logic';
import * as lease from '@/tools/business/lease-agreement-generator/demo';
import * as leaseLogic from '@/tools/business/lease-agreement-generator/logic';
import * as leaseOptions from '@/tools/business/lease-agreement-generator/options';
import * as loan from '@/tools/business/loan-agreement-generator/demo';
import * as loanLogic from '@/tools/business/loan-agreement-generator/logic';
import * as loanOptions from '@/tools/business/loan-agreement-generator/options';
import * as ndaLogic from '@/tools/business/nda-generator/agreement';
import * as nda from '@/tools/business/nda-generator/demo';
import * as ndaOptions from '@/tools/business/nda-generator/options';
import * as offer from '@/tools/business/offer-letter-generator/demo';
import * as offerLogic from '@/tools/business/offer-letter-generator/logic';
import * as offerOptions from '@/tools/business/offer-letter-generator/options';
import * as poa from '@/tools/business/power-of-attorney-generator/demo';
import * as poaLogic from '@/tools/business/power-of-attorney-generator/logic';
import * as poaOptions from '@/tools/business/power-of-attorney-generator/options';
import * as privacy from '@/tools/business/privacy-policy-generator/demo';
import * as privacyLogic from '@/tools/business/privacy-policy-generator/logic';
import * as privacyOptions from '@/tools/business/privacy-policy-generator/options';
import * as note from '@/tools/business/promissory-note-generator/demo';
import * as noteLogic from '@/tools/business/promissory-note-generator/logic';
import * as noteOptions from '@/tools/business/promissory-note-generator/options';
import * as records from '@/tools/business/public-records-request/demo';
import * as recordsLogic from '@/tools/business/public-records-request/logic';
import * as recordsOptions from '@/tools/business/public-records-request/options';
import * as refund from '@/tools/business/refund-policy-generator/demo';
import * as refundLogic from '@/tools/business/refund-policy-generator/logic';
import * as refundOptions from '@/tools/business/refund-policy-generator/options';
import * as sow from '@/tools/business/statement-of-work-generator/demo';
import * as sowLogic from '@/tools/business/statement-of-work-generator/logic';
import * as sowOptions from '@/tools/business/statement-of-work-generator/options';
import * as termination from '@/tools/business/termination-letter-generator/demo';
import * as terminationLogic from '@/tools/business/termination-letter-generator/logic';
import * as terminationOptions from '@/tools/business/termination-letter-generator/options';
import * as terms from '@/tools/business/terms-of-service-generator/demo';
import * as termsLogic from '@/tools/business/terms-of-service-generator/logic';
import * as termsOptions from '@/tools/business/terms-of-service-generator/options';
import * as timesheetDemo from '@/tools/business/timesheet-to-invoice/demo';
import * as timesheetLogic from '@/tools/business/timesheet-to-invoice/logic';
import * as timesheetOptions from '@/tools/business/timesheet-to-invoice/options';

const TODAY = '2026-12-14';
const DRAWS = 60;

type Generator = {
  name: string;
  /** Text boxes the demo may leave empty, because empty is itself an answer ("no lien"). */
  blank?: string[];
  fields: Fields;
  demo: (demo: ReturnType<typeof createDemo>) => Record<string, FieldValue | undefined>;
  build: (values: never) => unknown;
};

const policy =
  (build: (options: never, today: Date) => unknown) =>
  (values: never): unknown =>
    build(values, new Date(`${TODAY}T12:00:00Z`));

const GENERATORS: Generator[] = [
  {
    name: 'bill of sale',
    blank: ['lienHolder'],
    ...pair(billOfSale, billOfSaleOptions, billOfSaleLogic.buildAgreement),
  },
  {
    name: 'contract amendment',
    ...pair(amendment, amendmentOptions, amendmentLogic.buildAgreement),
  },
  {
    name: 'contractor agreement',
    ...pair(contractor, contractorOptions, contractorLogic.buildAgreement),
  },
  { name: 'cookie policy', ...pair(cookie, cookieOptions, policy(cookieLogic.buildPolicy)) },
  { name: 'demand letter', ...pair(demand, demandOptions, demandLogic.buildAgreement) },
  {
    name: 'email signature',
    // Hosted pictures and most networks are left out: there is nothing made-up to point them at.
    blank: [
      'photoUrl',
      'logoUrl',
      'signatureUrl',
      'bannerUrl',
      'github',
      'instagram',
      'facebook',
      'youtube',
    ],
    ...pair(signature, signatureOptions, signatureLogic.buildSignature),
  },
  {
    name: 'employment agreement',
    blank: ['endDate'],
    ...pair(employment, employmentOptions, employmentLogic.buildAgreement),
  },
  {
    name: 'healthcare power of attorney',
    ...pair(health, healthOptions, healthLogic.buildAgreement),
  },
  { name: 'lease agreement', ...pair(lease, leaseOptions, leaseLogic.buildAgreement) },
  {
    name: 'loan agreement',
    blank: ['collateral'],
    ...pair(loan, loanOptions, loanLogic.buildAgreement),
  },
  { name: 'NDA', ...pair(nda, ndaOptions, ndaLogic.buildAgreement) },
  { name: 'offer letter', ...pair(offer, offerOptions, offerLogic.buildAgreement) },
  { name: 'power of attorney', ...pair(poa, poaOptions, poaLogic.buildAgreement) },
  { name: 'privacy policy', ...pair(privacy, privacyOptions, policy(privacyLogic.buildPolicy)) },
  {
    name: 'promissory note',
    blank: ['collateral'],
    ...pair(note, noteOptions, noteLogic.buildAgreement),
  },
  { name: 'public records request', ...pair(records, recordsOptions, recordsLogic.buildAgreement) },
  { name: 'refund policy', ...pair(refund, refundOptions, policy(refundLogic.buildPolicy)) },
  { name: 'statement of work', ...pair(sow, sowOptions, sowLogic.buildAgreement) },
  {
    name: 'termination letter',
    ...pair(termination, terminationOptions, terminationLogic.buildAgreement),
  },
  { name: 'terms of service', ...pair(terms, termsOptions, policy(termsLogic.buildPolicy)) },
];

function pair(
  demo: { demoAnswers: (demo: never) => object },
  options: { fields: Fields },
  build: (values: never) => unknown,
): Omit<Generator, 'name'> {
  return {
    fields: options.fields,
    demo: demo.demoAnswers as Generator['demo'],
    build,
  };
}

/**
 * Telephone numbers, in the common US layouts ((212) 555-0142, 212-555-0142, 212.555.0142,
 * 212 555 0142, +1 212 555 0142), that are not in the 555-0100 to 555-0199 range set aside for
 * fiction. A longer run of digits, such as a serial number, is not a telephone number.
 */
const REAL_PHONE =
  /(?<!\d)(?:\+1[\s.-]?)?\(?\d{3}\)?[\s.-]?(?!555[\s.-]?01\d\d)\d{3}[\s.-]?\d{4}(?!\d)/;
/** Email domains: only those reserved for examples (example.com, anything.example). */
const EMAIL = /[\w.+-]+@([\w-]+(?:\.[\w-]+)+)/g;
const EXAMPLE_DOMAIN = /(^|\.)example(\.(com|org|net))?$/;

describe.each(GENERATORS)(
  'demo answers for the $name generator',
  ({ fields, demo, build, blank = [] }) => {
    const draws = Array.from({ length: DRAWS }, (_, seed) => {
      const given = demo(createDemo(seed + 1, TODAY));
      return { ...defaultValues(fields), ...given } as Record<string, FieldValue>;
    });

    it('fit the controls', () => {
      for (const values of draws) {
        for (const [key, definition] of Object.entries(fields)) {
          expect(coerceValue(definition, values[key]), key).toBe(values[key]);
        }
      }
    });

    it('leave no shown text box empty', () => {
      for (const values of draws) {
        const empty = Object.entries(fields)
          .filter(([, definition]) => definition.kind === 'text' && isVisible(definition, values))
          .filter(([key]) => !blank.includes(key) && String(values[key]).trim() === '')
          .map(([key]) => key);
        expect(empty).toEqual([]);
      }
    });

    it('use only fictional contact details', () => {
      for (const values of draws) {
        for (const value of Object.values(values)) {
          if (typeof value !== 'string') continue;
          expect(value).not.toMatch(REAL_PHONE);
          for (const [, domain] of value.matchAll(EMAIL)) expect(domain).toMatch(EXAMPLE_DOMAIN);
        }
      }
    });

    it('make a document', () => {
      for (const values of draws) expect(() => build(values as never)).not.toThrow();
    });

    it('change from one draw to the next', () => {
      const texts = new Set(draws.map((values) => JSON.stringify(values)));
      expect(texts.size).toBeGreaterThan(DRAWS / 2);
    });
  },
);

describe('demo answers for the ledger-style generators', () => {
  const seeds = Array.from({ length: DRAWS }, (_, seed) => seed + 1);

  it.each(DOCUMENT_KINDS)('fill a complete %s', (kind) => {
    for (const seed of seeds) {
      const draft = invoiceDemo.demoDraft(kind, createDemo(seed, TODAY));
      const view = invoiceLogic.buildDocument({
        kind,
        taxMode: 'exclusive',
        currency: 'USD',
        draft,
      });
      expect(view).toBeTruthy();
      expect(draft.lines.length).toBeGreaterThanOrEqual(3);
      expect(JSON.stringify(draft)).not.toMatch(REAL_PHONE);
      for (const [, domain] of JSON.stringify(draft).matchAll(EMAIL)) {
        expect(domain).toMatch(EXAMPLE_DOMAIN);
      }
    }
  });

  it('fill a timesheet the invoice reads in full', () => {
    for (const seed of seeds) {
      const { values, entries } = timesheetDemo.demoTimesheet(createDemo(seed, TODAY));
      const options = { ...defaultValues(timesheetOptions.fields), ...values };
      const invoice = timesheetLogic.buildInvoice(options, entries, new Date(`${TODAY}T12:00:00Z`));
      expect(invoice.lines.length).toBeGreaterThan(0);
      expect(entries.split('\n').length - 1).toBeGreaterThanOrEqual(5);
    }
  });

  it('fill an expense report with every row counted', () => {
    for (const seed of seeds) {
      const { values, rows } = expenseDemo.demoExpenses(createDemo(seed, TODAY));
      const options = { ...defaultValues(expenseOptions.fields), ...values };
      const parsed = expenseLogic.sampleRows(rows, (index) => String(index));
      const report = expenseLogic.buildReport(options, parsed);
      expect(report.items.length).toBe(parsed.length);
      expect(report.total > 0n).toBe(true);
    }
  });

  it('fill a pay statement whose year-to-date figures cover this period', () => {
    for (const seed of seeds) {
      const { values, earnings, deductions } = earningsDemo.demoStatement(createDemo(seed, TODAY));
      const options = { ...defaultValues(earningsOptions.fields), ...values };
      let next = 0;
      const id = () => String(next++);
      const statement = earningsLogic.buildStatement(
        options,
        earningsLogic.sampleEarnings(earnings, id),
        earningsLogic.sampleDeductions(deductions, id),
      );
      expect(statement).not.toBeNull();
    }
  });
});
