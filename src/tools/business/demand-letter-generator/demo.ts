import { createDemo, demoMoney, demoValues, type Demo } from '@/engines/demo-data';
import { writtenDate } from '@/engines/agreement-document';
import { fields, type Options } from './options';
import { s } from './strings';

/** A complete, made-up demand: a debt that fell due some weeks ago and two reminders since. */
export function demoAnswers(demo: Demo = createDemo()): Partial<Options> {
  const sender = demo.party(undefined, 0.7);
  const recipient = demo.party(undefined, 0.6);
  const dueDate = demo.date(-demo.int(35, 120));
  const firstReminder = demo.dateFrom(dueDate, demo.int(7, 14));
  const secondReminder = demo.dateFrom(firstReminder, demo.int(10, 20));
  return demoValues(fields, demo, {
    sender: sender.name,
    senderAddress: sender.address,
    recipient: recipient.name,
    recipientAddress: recipient.address,
    letterDate: demo.today,
    amount: demoMoney(demo.amount(450, 12_000, 25)),
    owedFor: demo.pick(s.demoOwedFor.split('|')),
    dueDate,
    history: s.demoHistory(writtenDate(firstReminder), writtenDate(secondReminder)),
    deadlineDays: demo.pick([7, 10, 14, 21]),
    payTo: s.demoPayTo(sender.name, s.demoReference(demo.int(1000, 9999))),
    signer: sender.signer,
  });
}
