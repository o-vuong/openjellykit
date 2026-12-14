import { createDemo, type Demo } from '@/engines/demo-data';
import type { Options } from './options';
import { s } from './strings';

/** Rows in the `|`-separated forms `sampleEarnings` and `sampleDeductions` read. */
export type DemoStatement = { values: Partial<Options>; earnings: string; deductions: string };

const cents = (value: number) => value.toFixed(2);

/**
 * A complete, made-up pay statement: a two-week period that ended a few days ago, hourly wages with
 * some overtime, the usual US deductions, and year-to-date figures for the periods so far this year.
 */
export function demoStatement(demo: Demo = createDemo()): DemoStatement {
  const employer = demo.party(undefined, 1);
  const payDate = demo.date(-demo.int(0, 5));
  const periodEnd = demo.dateFrom(payDate, -5);
  const periodStart = demo.dateFrom(periodEnd, -13);
  const dayOfYear = Math.floor(
    (Date.parse(`${payDate}T00:00:00Z`) - Date.parse(`${payDate.slice(0, 4)}-01-01T00:00:00Z`)) /
      86_400_000,
  );
  const periods = Math.max(1, Math.floor(dayOfYear / 14) + 1);

  const hours = demo.pick([72, 76, 80]);
  const rate = demo.amount(18, 46, 0.25);
  const overtimeHours = demo.chance(0.5) ? demo.amount(1, 8, 0.5) : 0;
  const wages = hours * rate;
  const overtime = overtimeHours * rate * 1.5;
  const gross = wages + overtime;
  const ytd = (amount: number) => cents(Math.round(amount * periods * 100) / 100);

  const earnings = [`${s.demoWages}|${hours}|${cents(rate)}||${ytd(wages)}`];
  if (overtimeHours > 0) {
    earnings.push(`${s.demoOvertime}|${overtimeHours}|${cents(rate * 1.5)}||${ytd(overtime)}`);
  }
  const federal = Math.round(gross * demo.amount(0.08, 0.14, 0.005) * 100) / 100;
  const stateTax = Math.round(gross * demo.amount(0.02, 0.05, 0.005) * 100) / 100;
  const deductions = [
    `${s.demoSocialSecurity}|6.2||${ytd(gross * 0.062)}`,
    `${s.demoMedicare}|1.45||${ytd(gross * 0.0145)}`,
    `${s.demoFederalTax}||${cents(federal)}|${ytd(federal)}`,
    `${s.demoStateTax}||${cents(stateTax)}|${ytd(stateTax)}`,
  ];
  if (demo.chance(0.5)) {
    const percent = demo.pick([3, 4, 5, 6]);
    deductions.push(`${s.demoRetirement}|${percent}||${ytd((gross * percent) / 100)}`);
  }
  return {
    values: {
      employer: employer.name,
      employerAddress: s.demoAddress(
        employer.place.street,
        employer.place.town,
        employer.place.state,
        employer.place.zip,
      ),
      employee: demo.person(),
      employeeId: `E-${String(demo.int(1, 9999)).padStart(4, '0')}`,
      periodStart,
      periodEnd,
      payDate,
      currency: 'USD',
      notes: demo.pick(s.demoNotes.split('|')),
    },
    earnings: earnings.join('\n'),
    deductions: deductions.join('\n'),
  };
}
