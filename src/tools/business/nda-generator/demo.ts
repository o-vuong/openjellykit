import { createDemo, demoValues, type Demo } from '@/engines/demo-data';
import { demoStateAnswers } from '@/engines/us-contract';
import { fields, type Options } from './options';
import { s } from './strings';

/** A complete, made-up NDA: two firms in one state talking about a deal. */
export function demoAnswers(demo: Demo = createDemo()): Partial<Options> {
  const state = demoStateAnswers(demo);
  const first = demo.party(state.usState, 1);
  const second = demo.party(state.usState, 0.8);
  return demoValues(fields, demo, {
    ...state,
    firstParty: first.name,
    firstAddress: first.address,
    secondParty: second.name,
    secondAddress: second.address,
    effectiveDate: demo.date(demo.int(0, 7)),
    purpose: demo.pick(s.demoPurposes.split('|')),
    termYears: demo.pick([1, 2, 3]),
    survivalYears: demo.pick([2, 3, 5]),
    individual: !second.isCompany,
    firstSigner: first.signer,
    secondSigner: second.signer,
  });
}
