import { defineStrings } from '@/lib/strings';

export const s = defineStrings('engines/us-contract', {
  district: (name: string) => `the ${name}`,
  stateOf: (name: string) => `the State of ${name}`,
  commonwealthOf: (name: string) => `the Commonwealth of ${name}`,
  // Controls the generators share
  state: 'State',
  stateNone: 'Other, or outside the United States',
  stateHelp:
    'Applies that state’s law and courts, and the state rules this template knows about. Other places use the governing law you type.',
  county: 'County for court cases',
  countyPlaceholder: 'Travis County',
  countyHelp: 'Where a lawsuit or arbitration takes place. Leave empty to name only the state.',
  disputes: 'Disputes are settled by',
  disputesCourts: 'The courts',
  disputesMediation: 'Mediation first, then the courts',
  disputesArbitration: 'Binding arbitration',
  disputesHelp: 'Arbitration is private and final, with very limited rights of appeal.',
  attorneyFees: 'The winner recovers legal fees',
  attorneyFeesHelp: 'Without this, each side normally pays its own lawyers in the United States.',
  juryWaiver: 'Both sides give up a jury trial',
  juryWaiverHelp: 'Not enforceable in California or Georgia, where it is left out.',
  forceMajeure: 'Excuse delays outside either side’s control',
  forceMajeureHelp: 'Does not excuse a duty to pay money.',

  // Clauses
  disputeHeading: 'Dispute Resolution',
  mediation: (document: string) =>
    `If a dispute arises from ${document}, the Parties shall first try in good faith to settle it by talks between people with authority to settle. If it is not settled within 30 days of one Party’s written request for talks, the Parties shall try to settle it by mediation with a mediator they agree on, and shall share the mediator’s fees equally. Neither Party may start a lawsuit until the mediation has ended or 60 days have passed since that written request, except to ask a court for an urgent order to prevent harm that money cannot repair or to stop a limitation period from running out.`,
  arbitration: (document: string, place: string) =>
    `Any dispute arising from ${document}, including whether it is valid and whether a claim must be arbitrated, shall be decided by binding arbitration administered by the American Arbitration Association under its Commercial Arbitration Rules, before one arbitrator, in ${place}. The arbitrator shall apply the governing law of ${document} and give a written, reasoned award, and judgment on the award may be entered in any court with jurisdiction. Either Party may still bring a claim in small claims court where it qualifies, and may ask a court for an urgent order to protect confidential information or intellectual property. Each Party may bring claims only in its own name and not as part of a class or representative action. By agreeing to arbitration, each Party gives up the right to have its dispute decided by a judge or a jury.`,
  feesHeading: 'Attorneys’ Fees',
  fees: (document: string) =>
    `In any lawsuit or arbitration to enforce or interpret ${document}, the Party that prevails is entitled to recover its reasonable attorneys’ fees and costs from the other Party, in addition to any other relief.`,
  juryHeading: 'Waiver of Jury Trial',
  jury: (document: string) =>
    `TO THE EXTENT THE LAW ALLOWS, EACH PARTY KNOWINGLY AND VOLUNTARILY WAIVES ITS RIGHT TO A TRIAL BY JURY IN ANY LAWSUIT ARISING FROM ${document.toUpperCase()}.`,
  lawHeading: 'Governing Law',
  lawHeadingVenue: 'Governing Law and Venue',
  lawOther: (document: string, place: string) => `${document} is governed by the laws of ${place}.`,
  lawOtherCourts: (document: string, place: string) =>
    `${document} is governed by the laws of ${place}, and the courts of ${place} have exclusive jurisdiction over any dispute arising from it.`,
  lawState: (document: string, law: string) =>
    `${document} is governed by the laws of ${law}, without regard to its rules on conflicts of law.`,
  venue: (document: string, place: string) =>
    ` Any lawsuit arising from ${document} must be brought in the state or federal courts located in ${place}, and each Party consents to the jurisdiction of those courts and waives any objection that they are an inconvenient place to be sued.`,
  venueArbitration: (document: string, place: string) =>
    ` A lawsuit that ${document} allows, including one to enforce an arbitration award, may be brought in the state or federal courts located in ${place}.`,
  countyPlace: (county: string, state: string) => `${county}, ${state}`,
  forceHeading: 'Events Outside a Party’s Control',
  force: (document: string) =>
    `Neither Party is in breach of ${document} for a delay or failure caused by something outside its reasonable control, such as a natural disaster, fire, epidemic, war, terrorism, civil unrest, a government order, or a failure of power or the internet that is not its fault. The Party affected shall tell the other promptly, do what it reasonably can to limit the effect, and resume as soon as it can. If the delay lasts more than 30 days, either Party may end ${document} by written notice. This clause does not excuse a duty to pay money that is already due.`,
  noticesHeading: 'Notices',
  notices: (document: string) =>
    `A notice under ${document} must be in writing. It may be delivered by hand, by a nationally recognized overnight courier, or by certified mail with a return receipt, to the address of the other Party given above or a later address that Party gives by notice. It may also be sent by email to an address the other Party has given for notices, and then takes effect when the recipient acknowledges it or, if sooner, on the next business day, unless the sender learns it was not delivered. A notice otherwise takes effect when it is received or delivery is refused.`,

  // California's acknowledgment, in the wording Civil Code section 1189 prescribes
  caNotaryBox:
    'A notary public or other officer completing this certificate verifies only the identity of the individual who signed the document to which this certificate is attached, and not the truthfulness, accuracy, or validity of that document.',
  caNotaryState: 'State of California',
  caNotaryCounty: (county: string) => `County of ${county}`,
  caNotaryBody:
    'On ____________________ before me, ____________________ (insert name and title of the officer), personally appeared ____________________, who proved to me on the basis of satisfactory evidence to be the person(s) whose name(s) is/are subscribed to the within instrument and acknowledged to me that he/she/they executed the same in his/her/their authorized capacity(ies), and that by his/her/their signature(s) on the instrument the person(s), or the entity upon behalf of which the person(s) acted, executed the instrument.',
  caNotaryPerjury:
    'I certify under PENALTY OF PERJURY under the laws of the State of California that the foregoing paragraph is true and correct.',
  caNotaryWitness: 'WITNESS my hand and official seal.',
  caNotarySignature: 'Signature ____________________',
  caNotarySeal: '(Seal)',

  // Warnings shown beside the document, never inside it
  warnJury: (state: string) =>
    `${state} courts do not enforce a jury waiver agreed before a dispute, so that clause is left out.`,
  warnNonCompete: (state: string) =>
    `${state} law makes a non-compete agreement with a worker void, so that clause is left out.`,
  warnCustomerNonSolicit: (state: string) =>
    `${state} law makes a promise not to solicit a former employer’s customers void, so that clause is left out.`,
  warnNonCompeteGeneral:
    'Non-compete rules differ sharply between states: many limit them by pay level, length or type of job, and some require advance notice or extra pay. Have this clause checked.',
  warnAtWill:
    'Montana does not allow at-will dismissal once the probationary period is over: after it, an employer needs good cause. The at-will wording here may not hold.',
  warnFreelance: (law: string, threshold: string, years: number) =>
    `If this work is worth ${threshold} or more, ${law} requires a written contract that states the services, the pay and the payment date, and the hiring party must keep it for ${years} years.`,
  warnDepositCap: (state: string, months: string, source: string) =>
    `${state} usually limits a security deposit to ${months} rent (${source}). Check the amount you entered.`,
  warnLateFee: (state: string, cap: string, source: string) =>
    `${state} limits a late fee to ${cap} (${source}).`,
  severabilityHeading: 'Severability',
  severability: (document: string) =>
    `If a court or other authority finds any part of ${document} illegal, invalid or unenforceable, that part shall be enforced as far as the law allows and is otherwise treated as removed, and the rest of ${document} remains in full force.`,
  // Powers of attorney: who may not witness or notarize
  whoAgent: 'The agent may not be a witness.',
  whoWA:
    'A witness may not be related to the principal or the agent by blood, marriage or registered domestic partnership, or be a home care provider or a care provider at a home or facility where the principal lives.',
  whoPoaAZ:
    'The witness may not be the agent, the agent’s spouse or child, or the notary, and swears before the notary.',
  whoPoaDE:
    'The witness may not be related to the principal by blood, marriage or adoption, or stand to receive anything under the principal’s will or trust.',
  whoPoaFL:
    'The statute does not say whether the notary may be a witness, so use two other people.',
  whoPoaGA:
    'The witness and the notary must be different people, and neither may be named as an agent.',
  whoPoaIL:
    'Neither the witness nor the notary may be an agent, the principal’s physician or mental health provider, an owner or operator of a care facility where the principal lives, a parent, sibling or descendant of the principal or of an agent, or a spouse or relative of any of these. The notary may not also sign as the witness.',
  whoPoaMD: 'The notary may be one of the witnesses.',
  whoPoaMI: 'An agent may not be a witness. The notary may be one of the witnesses.',
  whoPoaNY:
    'A witness may not be an agent or a person who may receive gifts under the document. The notary may be one of the two witnesses.',
  whoPoaPA:
    'The witnesses must be 18 or older and may not be the agent, the notary or anyone who signed for the principal. The notary may not be the agent.',
  whoPoaSC:
    'The witnesses sign as they would for a will. The statute does not say whether the notary may be a witness, so use two other people.',

  whoHealthAZ:
    'The witness or notary may not be the agent or anyone providing the principal’s health care. A sole witness may not be related to the principal or stand to inherit.',
  whoHealthCA:
    'A witness may not be the agent, the principal’s health care provider or its employee, or the operator or an employee of a care facility. One witness must be unrelated to the principal and not stand to inherit.',
  whoHealthDE:
    'The witness may not be the agent, the agent’s spouse or partner, or staff of a facility where the principal lives.',
  whoHealthFL:
    'The agent may not be a witness, and one witness must be neither the principal’s spouse nor a blood relative.',
  whoHealthGA:
    'A witness may not be the agent, stand to inherit or gain from the principal’s death, or be directly involved in the principal’s care, and only one may work for the facility treating the principal.',
  whoHealthIL:
    'The witness may not be the agent, the principal’s physician or other health professional, an owner or operator of a facility where the principal is a patient, a parent, sibling or descendant of the principal or of an agent, or a spouse or relative of any of these.',
  whoHealthMI:
    'A witness may not be the principal’s spouse, parent, child, grandchild, sibling or heir, the principal’s physician, the patient advocate, or an employee of the principal’s insurer or of a facility treating or housing the principal.',
  whoHealthNC:
    'A witness may not be closely related to the principal or the principal’s spouse, stand to inherit, have a claim against the estate, or be the principal’s physician or a paid employee of a provider or facility caring for the principal.',
  whoHealthOH:
    'A witness may not be related to the principal by blood, marriage or adoption, or be the agent, the attending physician or the administrator of a nursing home where the principal lives.',
  whoHealthPA: 'A person who signs for the principal may not be a witness.',
  whoHealthTX:
    'One of the two witnesses may not be the agent, a relative, an heir, the attending physician or an employee of that physician, or a direct-care or office employee of a facility where the principal is a patient.',

  // Powers of attorney: cautions
  warnSigningBoth: (state: string, witnesses: string, who: string, source: string) =>
    `${state} requires a notary and ${witnesses} for this document. ${who}${who === '' ? '' : ' '}(${source})`,
  warnSigningNotary: (state: string, source: string) =>
    `${state} requires this document to be notarized. (${source})`,
  warnSigningEither: (state: string, witnesses: string, who: string, source: string) =>
    `${state} accepts either a notary or ${witnesses} for this document. ${who}${who === '' ? '' : ' '}(${source})`,
  signingBothSafer: ' Using both is safer, and banks and land records expect a notary.',
  warnSigningWitnesses: (state: string, witnesses: string, who: string, source: string) =>
    `${state} requires ${witnesses} for this document. ${who}${who === '' ? '' : ' '}(${source})`,
  warnSigningPresumed: (state: string, source: string) =>
    `${state} does not require a notary, but only a notarized signature is presumed genuine there, and banks and land records expect one. (${source})`,
  warnSigningUnknown: (state: string) =>
    `The signing rules of ${state} for this document have not been checked for this template. Two adult witnesses who are not the agent, plus a notary, meet the rules of most states. Confirm before you sign.`,
  witnessCount: (count: number) => (count === 1 ? 'one witness' : 'two witnesses'),
  warnSpringing: (state: string) =>
    `${state} gives no effect to a power of attorney that waits for a future event, so this document takes effect on signing (Florida Statutes section 709.2108).`,
  warnAgentMustSign: (state: string, source: string) =>
    `${state} requires the agent to sign an acknowledgment of the agent’s duties before acting. Switch the agent’s acceptance back on. (${source})`,
  warnHealthImmediate: (state: string, source: string) =>
    `${state} lets a health care agent act only once the principal is found unable to make decisions, so this document says so (${source}).`,
  poaAZ:
    'requires the witness to swear before the notary in a combined certificate, whose wording this document does not use',
  poaCA:
    'requires a form given to people who have no lawyer to carry two statutory warnings in bold type of at least 10 points. A durable power from this template prints them, but cannot print bold type',

  poaDE:
    'provides for a notice signed by the principal at the start of the document, which this document does not include, so that without it the agent must show that the power of attorney is valid. It also requires the agent to sign a certification before acting; this document prints a general acceptance, not wording taken from the Delaware statute',
  poaFL:
    'gives no effect to general words such as “all acts I could do”, requires the principal to sign or initial beside each power to make gifts or to change trusts, survivorship rights or beneficiaries, lets only certain agents be paid, such as a spouse, an heir or a Florida trust company, and allows only an individual aged 18 or older, or a financial institution with trust powers and a place of business in Florida, to be the agent',

  poaIL:
    'publishes a statutory short form that banks there expect. A document that departs from it is valid when witnessed and notarized, but may be refused more easily',
  poaLA:
    'treats a power of attorney as a civil-law mandate with its own rules on form and on what must be granted expressly. Have a Louisiana notary or lawyer prepare it',
  poaMA:
    'asks only for a signed writing with durability wording for a durable power of attorney, on the statute read, which was not confirmed against the full current code. Have it notarized and witnessed anyway, so that banks and land records accept it',

  poaMI:
    'treats a power of attorney as durable only if it is notarized or signed before two witnesses, and requires the agent under a durable power to sign an acknowledgment of duties before acting. A durable power from this template prints the statutory acknowledgment while the agent’s acceptance is switched on',

  poaMO:
    'requires a durable power of attorney to carry a statutory statement in capital letters, which this document does not use',
  poaNY:
    'requires type of at least 12 points, the principal’s initials, and each agent’s signature before a notary. This document prints the statutory caution and agent information, and a notary’s certificate for each agent while the agent’s acceptance is switched on. Banks there need only honor the statutory short form, which this document is not',

  poaPA:
    'requires a statutory notice in capital letters at the start, signed by the principal, and gives the agent no authority until the agent signs the statutory acknowledgment. This document prints the notice, and the acknowledgment while the agent’s acceptance is switched on',

  poaTX:
    'ends the agent’s powers when a court appoints a permanent guardian of the estate, and publishes a statutory form that third parties there are used to',
  recordNC:
    'requires the power of attorney to be registered with the register of deeds before the agent transfers real estate',
  recordOH:
    'requires the power of attorney to be notarized before the deed or mortgage is signed and recorded with the county recorder before that document',
  poaSC:
    'lets the agent act after the principal’s incapacity only if the power of attorney has been recorded like a deed in the county where the principal lives',
  recordTX:
    'requires a power of attorney used for a deed or mortgage to be recorded with the county clerk where the property is, within 30 days after that document is filed',
  healthCA:
    'requires each witness to sign a statutory declaration under penalty of perjury, which this document does not use, requires a patient advocate or ombudsman to witness when the principal is in a skilled nursing facility, and lets the principal remove an agent only by a signed writing or by telling the supervising health care provider in person. A notary avoids the witness declarations',

  healthFL:
    'lets an agent consent to abortion, sterilization, electroshock therapy, psychosurgery or experimental treatment only if the document says so expressly, and restricts withholding life support from a pregnant patient',

  healthGA:
    'revokes an agent who is not the principal’s spouse if the principal later marries, unless the document says otherwise',
  healthIL:
    'publishes a statutory short form with a notice that hospitals there expect. Another form is valid when witnessed',
  healthMI:
    'calls this document a patient advocate designation, lets the advocate act only once two clinicians find the patient unable to take part in decisions, and requires the advocate to sign an acceptance first. This document follows those rules',
  healthNY:
    'does not allow a health care proxy on the same form as a power of attorney over property, and lets the agent decide on artificial nutrition and hydration only if the agent knows the principal’s wishes',
  healthOH:
    'requires a printed form to carry a statutory notice that this document does not carry, and limits when an agent may refuse life support, food and water, including during pregnancy. Use the Ohio statutory form',

  healthPA:
    'presumes the principal wants artificial nutrition and hydration continued unless the document says otherwise in so many words, and restricts refusing life support during pregnancy',
  healthTX:
    'requires a medical power of attorney to follow its statutory form in substance, including a disclosure statement that this document does not carry. Use the Texas statutory form instead',
  healthVA:
    'revokes an agent when a divorce or annulment between the principal and the agent is filed, or a custody or visitation petition over their child, whatever the document says',

  warnStateNote: (state: string, note: string, source: string) => `${state} ${note} (${source}).`,
  warnTexasRemedies:
    'Texas requires a lease to state the tenant’s repair remedies in bold or underlined print (Texas Property Code section 92.056), which this document does not do.',
  warnAssistanceAnimals:
    'Federal guidance on emotional support animals changed in 2026 and is not settled, and many states protect them more strongly than federal law does. Have the assistance animal clause checked before relying on it.',
  repairCA:
    'lets a tenant repair and deduct up to one month’s rent, twice in any 12 months, and treats 30 days after notice as a reasonable wait. A lease cannot cut that right down',
  repairMA:
    'allows repair and deduct only after a board of health or a court certifies the violation, up to four months’ rent in any 12 months',
  repairNJ:
    'has no repair-and-deduct statute. Its courts allow it only for vital facilities such as heat, water and toilets, after the landlord has had notice and time',
  repairNY:
    'has no general repair-and-deduct statute. Its statutes let a tenant deduct only a utility bill the landlord left unpaid, and its warranty of habitability cannot be waived, so this clause is the tenant’s main protection when deducting for a repair',
  repairTX:
    'caps a deduction at one month’s rent or $500, whichever is more, and sets its own notices and waiting periods',
  repairWA:
    'sets its own steps for notice, a written estimate and waiting periods before a tenant may repair and deduct, and its own limits on cost',
  animalCA:
    'forbids any fee, extra deposit or insurance requirement for an assistance animal, and any limit on its breed, size or weight, whether or not the animal is trained',
  animalFL:
    'forbids extra charges for an emotional support animal and sets out what proof a landlord may ask for',
  animalNJ:
    'forbids extra charges or an extra deposit for a guide or service animal, and its civil rights agency applies the same to emotional support animals',
  animalNY:
    'makes it unlawful to refuse a reasonable accommodation that a person with a disability needs, and names keeping an animal that eases the symptoms or effects of a disability as one',
  animalTX:
    'forbids a deposit or extra charge for a service animal, and makes it an offense to pass off an animal as one',
  locksNY:
    'lets a tenant in a multiple dwelling fit their own lock, forbids any charge for that, and entitles the landlord to a duplicate key on request',
  locksTX:
    'requires the landlord’s permission to change a security device, may treat a lock fitted under its security-device law as a fixture that stays with the home, so the term that has the tenant refit the original lock at move-out may not hold there, and requires a keyless bolt and door viewer that a smart lock must not remove',
  warnUsury: (state: string, percent: number, source: string) =>
    `A rate above ${percent}% a year can be usury in ${state} for a loan between individuals (${source}). Exceptions exist, and the penalties can be severe.`,
  warnNotary:
    'California notaries must use the acknowledgment wording set by Civil Code section 1189, which this document uses.',
  months: (count: number) =>
    count === 1 ? 'one month’s' : count === 1.5 ? 'one and a half months’' : `${count} months’`,
});
