import { createDemo, demoValues, type Demo } from '@/engines/demo-data';
import { demoStateAnswers } from '@/engines/us-contract';
import { fields, type Options } from './options';
import { s } from './strings';

/** A complete, made-up power of attorney: a principal, an agent, a successor and a monitor. */
export function demoAnswers(demo: Demo = createDemo()): Partial<Options> {
  const state = demoStateAnswers(demo);
  const [principal, agent, successor] = [0, 1, 2].map(() => demo.party(state.usState, 0));
  const docDate = demo.date(demo.int(0, 7));
  return demoValues(fields, demo, {
    ...state,
    principal: principal!.name,
    principalAddress: principal!.address,
    agent: agent!.name,
    agentAddress: agent!.address,
    successor: successor!.name,
    successorAddress: successor!.address,
    docDate,
    scope: demo.chance(0.7) ? 'general' : 'limited',
    // Every power on reads most like the form people usually sign.
    allPowers: demo.chance(0.6),
    task: s.demoTasks(demo.place(state.usState).address, demo.pick(s.demoBanks.split('|'))),
    expires: demo.addMonths(docDate, demo.pick([3, 6, 12])),
    monitor: demo.person(),
  });
}
