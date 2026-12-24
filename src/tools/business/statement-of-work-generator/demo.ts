import { createDemo, demoValues, type Demo } from '@/engines/demo-data';
import { writtenDate } from '@/engines/agreement-document';
import { demoStateAnswers } from '@/engines/us-contract';
import { fields, type Options } from './options';
import { s } from './strings';

/** A complete, made-up statement of work: a project, its milestones, a fee and the leads. */
export function demoAnswers(demo: Demo = createDemo()): Partial<Options> {
  const state = demoStateAnswers(demo);
  const client = demo.party(state.usState, 1);
  const provider = demo.party(state.usState, 1);
  const project = demo.int(0, s.demoProjects.split('|').length - 1);
  const effectiveDate = demo.date(demo.int(3, 14));
  const weeks = demo.pick([6, 8, 10, 12]);
  const endDate = demo.dateFrom(effectiveDate, weeks * 7);
  const names = s.demoMilestoneNames.split('|');
  const milestones = [0, Math.round(weeks / 2) * 7, weeks * 7]
    .map((days, i) => s.demoMilestone(names[i]!, writtenDate(demo.dateFrom(effectiveDate, days))))
    .join('\n');
  const lead = (firm: string) => {
    const person = demo.person();
    return s.demoLead(person, demo.email(person, demo.website(firm)));
  };
  const at = (joined: string) => joined.split('|')[project]!;
  return demoValues(fields, demo, {
    ...state,
    masterAgreement: s.masterPlaceholder,
    masterDate: demo.date(-demo.int(90, 600)),
    sowNumber: s.demoSowNumber(demo.int(1, 24)),
    project: at(s.demoProjects),
    client: client.name,
    provider: provider.name,
    effectiveDate,
    endDate,
    scope: at(s.demoScope),
    deliverables: at(s.demoDeliverables),
    milestones,
    outOfScope: at(s.demoOutOfScope),
    assumptions: at(s.demoAssumptions),
    fee: s.demoFee(demo.amount(6_000, 60_000, 500).toLocaleString('en-US')),
    paymentDays: demo.pick([15, 30, 45]),
    acceptanceDays: demo.pick([5, 10]),
    acceptanceCriteria: demo.pick(s.demoCriteria.split('|')),
    revisionRounds: demo.pick([1, 2, 3]),
    warrantyDays: demo.pick([30, 60, 90]),
    clientLead: lead(client.name),
    providerLead: lead(provider.name),
    cancelDays: demo.pick([10, 15, 30]),
    clientSigner: client.signer,
    providerSigner: provider.signer,
  });
}
