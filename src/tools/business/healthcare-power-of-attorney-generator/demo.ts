import { createDemo, demoValues, type Demo } from '@/engines/demo-data';
import { demoStateAnswers } from '@/engines/us-contract';
import { fields, type Options } from './options';
import { s } from './strings';

/** A complete, made-up directive: a principal, an agent and two alternates in one state. */
export function demoAnswers(demo: Demo = createDemo()): Partial<Options> {
  const state = demoStateAnswers(demo);
  const [principal, agent, alternate, alternate2] = [0, 1, 2, 3].map(() =>
    demo.party(state.usState, 0),
  );
  const contact = (party: typeof agent) => s.demoContact(party!.address, demo.phone());
  return demoValues(fields, demo, {
    ...state,
    principal: principal!.name,
    principalAddress: principal!.address,
    agent: agent!.name,
    agentContact: contact(agent),
    alternate: alternate!.name,
    alternateContact: contact(alternate),
    alternate2: alternate2!.name,
    alternate2Contact: contact(alternate2),
    docDate: demo.date(demo.int(0, 7)),
    wishes: demo.pick(s.demoWishes.split('|')),
  });
}
