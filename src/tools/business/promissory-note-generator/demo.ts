import { createDemo, demoMoney, demoValues, type Demo } from '@/engines/demo-data';
import { demoStateAnswers } from '@/engines/us-contract';
import { fields, type Options } from './options';
import { s } from './strings';

/** A complete, made-up note: an amount, a rate, and payments that repay it on time. */
export function demoAnswers(demo: Demo = createDemo()): Partial<Options> {
  const state = demoStateAnswers(demo);
  const borrower = demo.party(state.usState, 0.3);
  const lender = demo.party(state.usState, 0.3);
  const noteDate = demo.date(demo.int(0, 7));
  const principal = demo.amount(2_000, 40_000, 500);
  const interestRate = demo.amount(3, 10, 0.25);
  const months = demo.pick([12, 24, 36]);
  const monthly = interestRate / 1200;
  const installment = (principal * monthly) / (1 - (1 + monthly) ** -months);
  return demoValues(fields, demo, {
    ...state,
    borrower: borrower.name,
    borrowerAddress: borrower.address,
    lender: lender.name,
    lenderAddress: lender.address,
    noteDate,
    principal: demoMoney(principal),
    interestRate,
    repayment: demo.pick(['lump', 'installments', 'installments', 'demand'] as const),
    dueDate: demo.addMonths(noteDate, months),
    installment: demoMoney(Math.ceil(installment)),
    firstPayment: demo.addMonths(noteDate, 1),
    demandDays: demo.pick([15, 30, 60]),
    graceDays: demo.pick([5, 10, 15]),
    paymentMethod: s.paymentMethodPlaceholder,
    lateCharge: demo.pick([0, 2, 5]),
    defaultRate: demo.chance(0.5) ? demo.amount(12, 18, 0.5) : 0,
    collateral: demo.chance(0.5) ? demo.pick(s.demoCollateral.split('|')) : '',
    guarantorName: demo.person(),
  });
}
