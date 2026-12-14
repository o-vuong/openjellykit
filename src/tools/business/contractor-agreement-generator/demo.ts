import { createDemo, demoValues, type Demo } from '@/engines/demo-data';
import { demoStateAnswers } from '@/engines/us-contract';
import { fields, type Options } from './options';
import { s } from './strings';

/** A complete, made-up engagement: a firm hiring a contractor in one state, with a fee and term. */
export function demoAnswers(demo: Demo = createDemo()): Partial<Options> {
  const state = demoStateAnswers(demo);
  const client = demo.party(state.usState, 1);
  const provider = demo.party(state.usState, 0.5);
  const effectiveDate = demo.date(demo.int(0, 14));
  return demoValues(fields, demo, {
    ...state,
    client: client.name,
    clientAddress: client.address,
    provider: provider.name,
    providerAddress: provider.address,
    effectiveDate,
    endDate: demo.addMonths(effectiveDate, demo.pick([3, 6, 9, 12])),
    services: demo.pick(s.demoServices.split('|')),
    fee: demo.pick(s.demoFees.split('|')),
    paymentDays: demo.pick([14, 15, 30, 45]),
    noticeDays: demo.pick([7, 14, 30]),
    latePercent: demo.pick([0, 1, 1.5]),
    insuranceAmount: demo.pick(s.demoInsurance.split('|')),
    clientSigner: client.signer,
    providerSigner: provider.signer,
  });
}
