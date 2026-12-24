import { createDemo, demoValues, type Demo } from '@/engines/demo-data';
import { demoStateAnswers } from '@/engines/us-contract';
import { fields, type Options } from './options';
import { s } from './strings';

/** A complete, made-up loan: two parties in one state, terms that make a sensible schedule. */
export function demoAnswers(demo: Demo = createDemo()): Partial<Options> {
  const state = demoStateAnswers(demo);
  const lender = demo.party(state.usState, 0.5);
  const borrower = demo.party(state.usState, 0.4);
  const agreementDate = demo.date(demo.int(0, 10));
  const repayment = demo.pick([
    'amortizing',
    'amortizing',
    'interestOnly',
    'lump',
    'demand',
  ] as const);
  const collateral = demo.chance(0.6) ? demo.pick(s.demoCollateral.split('|')) : '';
  const guarantor = demo.chance(0.35);
  const guarantorParty = demo.party(state.usState, 0);
  return demoValues(fields, demo, {
    ...state,
    lender: lender.name,
    lenderAddress: lender.address,
    lenderSigner: lender.signer,
    borrower: borrower.name,
    borrowerAddress: borrower.address,
    borrowerSigner: borrower.signer,
    agreementDate,
    amount: demo.amount(2_500, 75_000, 500),
    currency: 'USD',
    purpose: demo.pick(s.demoPurposes.split('|')),
    advance: demo.chance(0.7) ? 'signing' : 'date',
    advanceDate: demo.dateFrom(agreementDate, demo.int(3, 14)),
    advanceMethod: s.advanceMethodPlaceholder,
    interestRate: demo.amount(3, 12, 0.25),
    loanFee: demo.chance(0.3) ? demo.amount(0.5, 2, 0.25) : 0,
    repayment,
    termMonths: demo.pick([12, 24, 36, 48, 60]),
    firstPayment: demo.addMonths(agreementDate, 1),
    maturityDate: demo.addMonths(agreementDate, demo.pick([6, 12, 18, 24])),
    demandDays: demo.pick([15, 30, 45, 60]),
    paymentMethod: s.paymentMethodPlaceholder,
    prepaymentFee: demo.amount(0.5, 3, 0.25),
    graceDays: demo.pick([5, 10, 15]),
    lateCharge: demo.chance(0.6) ? demo.pick([2, 3, 5]) : 0,
    defaultRate: demo.chance(0.5) ? demo.amount(14, 18, 0.5) : 0,
    cureDays: demo.pick([10, 15, 30]),
    collateral,
    guarantor,
    guarantorName: guarantorParty.name,
    guarantorAddress: guarantorParty.address,
  });
}
