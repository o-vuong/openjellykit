import { defineStrings } from '@/lib/strings';

export const s = defineStrings('business/power-of-attorney-generator', {
  // Controls
  principal: 'Principal',
  principalHelp: 'The person giving the authority.',
  personPlaceholder: 'Full legal name',
  principalAddress: 'Principal’s address',
  addressPlaceholder: 'Street, city, state, ZIP',
  agent: 'Agent',
  agentHelp: 'The person who will act for the principal, also called the attorney-in-fact.',
  agentAddress: 'Agent’s address',
  successor: 'Successor agent',
  successorHelp: 'Takes over if the agent cannot or will not act. Leave empty for none.',
  successorAddress: 'Successor agent’s address',
  docDate: 'Date',
  datePlaceholder: 'YYYY-MM-DD',
  dateHelp: 'Leave empty to fill it in by hand.',
  scope: 'Authority',
  scopeGeneral: 'General',
  scopeLimited: 'Limited to one task',
  scopeHelp:
    'General covers whole subjects, such as banking or real estate. Limited covers only the task you describe.',
  allPowers: 'Cover every subject',
  allPowersHelp: 'Switch off to choose the subjects one by one.',
  realProperty: 'Real estate',
  personalProperty: 'Personal property',
  investments: 'Stocks, bonds and other investments',
  banking: 'Banks and other financial institutions',
  business: 'Running a business',
  insurance: 'Insurance and annuities',
  estates: 'Estates, trusts and inheritances',
  claims: 'Claims and lawsuits',
  family: 'Personal and family support',
  benefits: 'Government and military benefits',
  retirement: 'Retirement plans',
  taxes: 'Taxes',
  digital: 'Digital assets and online accounts',
  task: 'What the agent may do',
  taskPlaceholder:
    'Sell my house at 14 Elm Street, Austin, Texas, and sign the deed and closing documents\nReceive the sale proceeds into my account at First National Bank',
  taskHelp:
    'One act per line. Name the property, account or transaction exactly: the agent may do nothing else.',
  expires: 'Ends on',
  expiresHelp:
    'The power ends on this date or when the task is done, whichever is first. Set one: other people cannot easily tell when a task is complete.',

  gifts: 'Gifts of the principal’s property',
  giftsNone: 'Not allowed',
  giftsLimited: 'Up to the yearly gift tax exclusion',
  giftsAny: 'Any amount',
  giftsHelp:
    'An agent may make gifts only if the document says so. Gifts are the most common way a power of attorney is abused.',
  beneficiaries: 'May change beneficiaries and survivorship rights',
  trusts: 'May create, change or revoke trusts',
  expressHelp: 'The law requires this to be granted expressly. Leave off unless you are sure.',
  delegate: 'May delegate authority to someone else',
  delegateHelp: 'Lets the agent hand the authority on. Leave off unless you are sure.',
  durable: 'Durable',
  durableHelp:
    'A durable power of attorney keeps working if the principal can no longer make decisions. Switched off, it ends at that point.',
  effective: 'Takes effect',
  effectiveNow: 'On signing',
  effectiveIncapacity: 'Only if the principal becomes incapacitated',
  effectiveHelp:
    'A power that waits for incapacity is harder to use: banks ask for proof before they accept it.',
  doctors: 'Incapacity is certified by',
  doctorsOne: 'One physician',
  doctorsTwo: 'Two physicians',
  compensation: 'The agent is',
  compensationExpenses: 'Repaid expenses only',
  compensationReasonable: 'Paid a reasonable fee too',
  monitor: 'Person the agent reports to',
  monitorHelp:
    'Someone who may ask the agent for a full account at any time. Leave empty for none.',
  guardian: 'Name the agent as guardian if a court appoints one',
  guardianHelp: 'A court usually follows this choice unless there is good reason not to.',
  revokePrior: 'Revoke earlier powers of attorney',
  revokePriorHelp:
    'Cancels every earlier power of attorney over money and property, including ones signed for a bank. Health care directives are not affected.',
  governingLaw: 'Governing law',
  lawPlaceholder: 'the State of New York',
  lawHelp: 'The country, state or province whose law applies.',
  witnesses: 'Witness lines',
  witnessesNone: 'None',
  witnessesOne: 'One',
  witnessesTwo: 'Two',
  witnessesHelp:
    'Two witnesses and a notary meet or exceed the signing rules of most states. A state that requires witnesses always gets its lines.',
  notarize: 'Add a notary’s certificate',
  notarizeHelp:
    'Most states require a notary or treat a notarized signature as genuine, and banks and land records rarely accept a power of attorney without one.',
  notaryState: 'Notarized in (state or country)',
  notaryStatePlaceholder: 'Texas',
  notaryCounty: 'County or city of notarization',
  notaryCountyPlaceholder: 'Travis County',
  agentSigns: 'Add the agent’s acceptance',
  agentSignsHelp:
    'The agent signs a statement of the duties that come with the role. Some states require it.',
  pageSize: 'PDF page size',
  letter: 'Letter',
  a4: 'A4',
  previewLabel: 'Power of attorney preview',
  notAdvice:
    'This is a general template, not legal advice. A power of attorney hands another person control of your money and property, and every state has its own signing rules; several publish a statutory form that banks there expect. Have a lawyer in your state check it before you sign, and never sign under pressure.',

  // The document
  titleGeneral: 'Power of Attorney',
  titleDurable: 'Durable Power of Attorney',
  titleLimited: 'Limited Power of Attorney',
  poaName: 'this Power of Attorney',
  notaryDocument: 'This Power of Attorney',
  noticePrincipal:
    'NOTICE TO THE PERSON SIGNING: This document gives the person you name as your Agent the power to act for you over your money and property, without asking you first and without telling you afterwards. It does not let your Agent make health care decisions for you. Choose someone you trust completely. You may cancel this document at any time while you are able to make your own decisions. If there is anything here that you do not understand, ask a lawyer to explain it before you sign.',
  opening: (date: string, principal: string, agent: string) =>
    `I, ${principal} (the “Principal”), make this Power of Attorney on ${date} and appoint ${agent} as my agent and attorney-in-fact (the “Agent”) to act for me, in my name, as it sets out.`,
  successorHeading: 'Successor Agent',
  successorText: (successor: string) =>
    `If the Agent dies, becomes incapacitated, resigns, declines to act or is no longer qualified to act, I appoint ${successor} as successor Agent. The successor Agent has the same authority and duties as the Agent, and “the Agent” in this Power of Attorney then means the successor Agent. A written statement by the successor Agent, signed under penalty of perjury, that one of these events has happened is conclusive for anyone who relies on it in good faith.`,
  authorityHeading: 'General Authority',
  authorityLead:
    'I give the Agent general authority to act for me in each of the following subjects:',
  authorityAfter:
    'Authority over a subject covers everything I could do myself about it, wherever the property is and whether I own it now or acquire it later. It includes signing and delivering documents, hiring and paying advisers, and every act the law of the governing state attaches to that subject in a power of attorney. A subject that is not listed is not granted.',
  subjectRealProperty:
    'Real property: buy, sell, exchange, lease, mortgage, manage, insure, improve and repair land and buildings and any interest in them, and sign deeds, leases, closing documents and releases.',
  subjectPersonalProperty:
    'Tangible personal property: buy, sell, lease, store, insure, repair and dispose of vehicles, furniture, equipment and other movable things, and sign titles and bills of sale.',
  subjectInvestments:
    'Stocks, bonds, commodities and options: buy, sell, exchange and hold securities and other investments, open and operate brokerage accounts, and exercise voting and other rights of an owner.',
  subjectBanking:
    'Banks and other financial institutions: open, operate, change and close accounts, deposit and withdraw money, sign and endorse checks, borrow and pledge property as security, and enter any safe deposit box.',
  subjectBusiness:
    'Operation of an entity or business: run, expand, reorganize, sell or wind up any business I own or have an interest in, and exercise my rights as an owner, partner, member or shareholder.',
  subjectInsurance:
    'Insurance and annuities: buy, pay for, change, borrow against, surrender and claim under any insurance policy or annuity, but not change who benefits from one unless this Power of Attorney says so.',
  subjectEstates:
    'Estates, trusts and other beneficial interests: receive, demand and enforce anything I am entitled to from an estate, trust or other fund, and deal with its executor or trustee.',
  subjectClaims:
    'Claims and litigation: bring, defend, settle and abandon claims and lawsuits, submit them to mediation or arbitration, and hire lawyers and experts.',
  subjectFamily:
    'Personal and family maintenance: pay for the housing, care, education and customary living costs of me, my spouse, my children and anyone else I customarily support, and keep up the home we live in.',
  subjectBenefits:
    'Benefits from governmental programs or civil or military service: apply for, receive and manage any benefit I am entitled to, as far as the program accepts an agent.',
  subjectRetirement:
    'Retirement plans: contribute to, roll over, borrow from and withdraw from any pension, individual retirement account or other retirement plan, and choose how it is paid, but not change who benefits from one unless this Power of Attorney says so.',
  subjectTaxes:
    'Taxes: prepare, sign and file federal, state, local and foreign tax returns and other tax documents for any year, pay taxes, claim refunds, and represent me before the Internal Revenue Service or any other tax authority.',
  subjectDigital:
    'Digital assets and electronic communications: access, manage, transfer, close and delete my online accounts, devices and digital property, and receive the content of my electronic communications, including the content of emails and messages sent or received by me.',
  taskHeading: 'Limited Authority',
  taskLead: 'The Agent’s authority is limited to the following (the “Task”):',
  taskBlank: 'The Agent’s authority is limited to the following (the “Task”): ____________________',
  taskAfter:
    'The Agent may do what is reasonably needed to carry out the Task, including signing and delivering documents, paying the costs of the Task from my funds and dealing with the people and offices involved. The Agent has no other authority, and this Power of Attorney is to be read narrowly.',
  expressHeading: 'Specific Authority',
  expressLead:
    'The Agent may also do the following. These powers can significantly reduce my property or change who receives it at my death, so the law requires me to grant each one expressly. I grant each by initialing beside it:',
  initials: ' Principal’s initials: ______',
  floridaBanking:
    ' This includes authority to conduct banking transactions as provided in section 709.2208(1), Florida Statutes.',
  floridaInvestments:
    ' This includes authority to conduct investment transactions as provided in section 709.2208(2), Florida Statutes.',
  expressGiftsLimited:
    'Make gifts of my property to my spouse, my descendants and the charities I have supported, in keeping with my past giving and my estate plan. Gifts to any one person in a calendar year may not be more than the federal gift tax annual exclusion for that year, or twice that amount if my spouse agrees to split the gift.',
  expressGiftsAny:
    'Make gifts of my property in any amount to my spouse, my descendants and the charities I have supported, in keeping with my past giving and my estate plan.',
  expressGiftsSelf:
    'The Agent may receive such a gift only if the Agent is my spouse or my descendant, and then only on the same footing as others of the same relationship to me.',
  expressSurvivorship:
    'Create or change rights of survivorship, but not in favor of the Agent or anyone the Agent is legally bound to support unless that person is my spouse or my descendant.',
  expressTrustCreate:
    'Create a trust for my benefit during my lifetime, and transfer my property to it, as long as doing so does not change who receives my property on my death.',
  expressBeneficiaries:
    'Create or change a beneficiary designation on an account, policy, annuity or retirement plan, but not in favor of the Agent or anyone the Agent is legally bound to support unless that person is my spouse or my descendant.',

  expressTrusts:
    'Amend, revoke or terminate a trust for my benefit during my lifetime, as long as doing so does not change who receives my property on my death.',

  expressDelegate:
    'Delegate any authority granted by this Power of Attorney to a person the Agent chooses with care, and revoke that delegation. The Agent stays responsible for what that person does.',
  limitsHeading: 'Limits on Authority',
  limitsLead: 'Whatever else this Power of Attorney says, the Agent shall not:',
  limitWill: 'make, change or revoke my will;',
  limitHealth: 'make health care decisions for me;',
  limitVote:
    'vote for me in a public election, or make an affidavit as to matters within my personal knowledge;',

  limitGifts: 'make gifts of my property;',
  limitBeneficiaries: 'create or change rights of survivorship or a beneficiary designation;',
  limitTrusts: 'create, amend, revoke or terminate a trust;',
  limitDelegate: 'delegate the authority granted by this Power of Attorney to anyone else;',
  limitSelf:
    'use my property for the Agent’s own benefit, or for anyone the Agent is legally bound to support, except as this Power of Attorney expressly allows;',
  limitDisclaim:
    'disclaim property or waive my right to be a beneficiary of a joint and survivor annuity.',
  effectiveHeading: 'When This Takes Effect',
  effectiveNowText: 'This Power of Attorney takes effect when I sign it.',
  effectiveIncapacityText: (doctors: string) =>
    `This Power of Attorney becomes effective on my disability or incapacity, and not before. I am incapacitated when ${doctors} in writing, on a date after I sign this Power of Attorney, that I am unable to manage my property or my financial affairs. From the day I sign, and only to obtain that certificate, the Agent may act as my personal representative under the Health Insurance Portability and Accountability Act of 1996 (45 CFR 164.502(g)) and may receive my health information. A person may rely on a copy of this Power of Attorney with the certificate attached, and need not look behind it.`,
  doctorsOneText: 'a licensed physician who has examined me certifies',
  doctorsTwoText: 'two licensed physicians who have each examined me certify',
  durationHeading: 'Durability',
  durableText:
    'This Power of Attorney is durable. It is not affected by my subsequent disability or incapacity, or by lapse of time.',
  durableLimitedText:
    'This Power of Attorney is durable. It is not affected by my subsequent disability or incapacity.',
  durableFlorida:
    ' This durable power of attorney is not terminated by subsequent incapacity of the principal except as provided in chapter 709, Florida Statutes.',
  notDurableText:
    'This Power of Attorney is not durable. It ends if I become incapacitated, that is, unable to manage my property or my financial affairs.',
  expiresText: (date: string) =>
    ` It ends on the earliest of ${date}, the completion of the Task, my written revocation and my death.`,
  expiresDone:
    ' It ends on the earliest of the completion of the Task, my written revocation and my death.',
  dutiesHeading: 'Agent’s Duties',
  dutiesLead:
    'By acting under this Power of Attorney the Agent accepts these duties. The Agent shall:',
  dutyLoyal:
    'act loyally, in good faith and only within the authority granted, for my benefit and in line with what the Agent knows I would want;',
  dutyCare: 'act with the care, competence and diligence that agents ordinarily use;',
  dutyConflict:
    'avoid any conflict of interest that would impair the Agent’s ability to act in my best interest;',
  dutySeparate:
    'keep my property separate from the Agent’s own and title it in my name, signing as my agent, for example “Jane Doe, by John Doe, agent”;',
  dutyRecords:
    'keep a record of every receipt, payment and transaction made for me, with the papers that support it;',
  dutyPlan:
    'try to preserve my estate plan as far as the Agent knows it and as far as doing so is in my best interest; and',
  dutyHealth: 'cooperate with anyone who has authority to make health care decisions for me.',
  accountText:
    'The Agent shall give a full account of the Agent’s actions within 30 days of a written request from me, from my guardian or conservator, from the personal representative of my estate, or from a court.',
  accountMonitor: (monitor: string) =>
    ` ${monitor} may also ask for an account at any time, and the Agent shall give it within the same 30 days.`,
  payHeading: 'Expenses and Compensation',
  payExpenses:
    'The Agent is entitled to be repaid from my property for expenses reasonably incurred in acting for me. The Agent serves without other compensation.',
  payReasonable:
    'The Agent is entitled to be repaid from my property for expenses reasonably incurred in acting for me, and to compensation that is reasonable for the work done. The Agent shall record each payment taken and what it was for.',
  relianceHeading: 'Reliance by Others',
  reliance:
    'Any person may rely on this Power of Attorney and on the Agent’s signed statement that it has not been revoked and that the Agent’s authority has not ended, unless that person knows otherwise. A photocopy or electronic copy of this Power of Attorney has the same effect as the original. I, and my heirs and estate, release anyone who relies on it in good faith from any claim arising from that reliance.',
  liabilityHeading: 'Agent’s Liability',
  liability:
    'The Agent is not liable to me or my estate for a loss that results from an act done or a decision made in good faith. This does not excuse an act done dishonestly, with an improper motive, or with reckless indifference to the purposes of this Power of Attorney or to my best interest.',
  guardianHeading: 'Nomination of Guardian',
  guardianText:
    'If a court is asked to appoint a guardian or conservator of my estate or of my person, I nominate the Agent, or failing the Agent the successor Agent if one is named, for that role.',
  endHeading: 'Revocation and Ending',
  endText:
    'I may revoke this Power of Attorney at any time by a signed writing given to the Agent. It ends on my death. If the Agent is my spouse, the Agent’s authority ends when either of us files an action for divorce, dissolution, annulment or legal separation, or when our marriage ends, whichever is first. A revocation or ending does not affect anyone who acts in good faith without knowing of it.',
  endResign:
    ' The Agent may resign by giving written notice to me and to the successor Agent, if one is named, or to my guardian if I am incapacitated.',
  priorRevoke:
    ' I revoke every earlier power of attorney I have made over my money and property. This does not revoke any power of attorney or directive for health care.',
  priorKeep:
    ' This Power of Attorney does not revoke any earlier power of attorney unless a later writing signed by me says so.',
  signatureLead: 'I sign this Power of Attorney willingly, understanding what it does.',
  principalRole: 'Principal',
  witnessLead:
    'Each witness below declares that the Principal signed or acknowledged this Power of Attorney in the witness’s presence, that the Principal appeared to be of sound mind and under no pressure or undue influence, and that the witness is an adult and is not the Agent or the successor Agent.',
  witnessRole: 'Witness',
  witnessAddress: 'Witness’s printed name and address: ____________________',
  acceptanceTitle: 'Agent’s Acceptance',
  acceptance:
    'I have read this Power of Attorney and I am the person named as Agent. I understand that, when I act as Agent, I must act in good faith for the Principal’s benefit and within the authority given, keep the Principal’s property separate from mine, keep records of what I do, and sign as agent of the Principal. I understand that I may not benefit myself or others unless this Power of Attorney expressly allows it, and that I may be liable for any loss I cause by breaking these duties. I accept the appointment.',
  agentRole: 'Agent',
  successorRole: 'Successor Agent',

  // Cautions shown beside the document
  warnNoSubjects: 'No subject is switched on, so the agent would have no authority at all.',
  warnGifts:
    'Gifts in any amount let the agent give away everything the principal owns to the people named. Most forms cap gifts at the yearly federal gift tax exclusion.',
  warnBenefits:
    'A power of attorney does not let the agent manage Social Security payments, a federal retirement annuity or VA benefits: each agency appoints its own representative payee or fiduciary. The Thrift Savings Plan must approve a power of attorney before the agent can act.',
  warnTaxes:
    'The IRS accepts a power of attorney only if it names the tax, the form number and the years. For federal taxes, sign IRS Form 2848 as well.',
  warnRealEstate:
    'Before the agent signs a deed or mortgage, the power of attorney usually has to be notarized and recorded in the land records of the county where the property is. Ask the title company to approve it before you sign.',
  warnLimited:
    'A limited power of attorney is read narrowly: anything not written in the task is not authorized. Banks, title companies and motor vehicle agencies decide whether to accept it and often have their own form, so show it to them before you sign. It cannot authorize a buyer to sign the seller’s odometer statement.',
  warnPaid: (state: string) =>
    `${state} lets only certain agents be paid, such as a spouse, an heir, a lawyer or accountant licensed there, or a Florida trust company (Florida Statutes section 709.2112).`,
  warnNotaryOff:
    'Without a notary’s certificate, banks and land records are likely to refuse this document, and many states treat it as invalid or not durable.',
  warnNotDurableSpringing:
    'A power of attorney that is not durable ends on incapacity, so it cannot wait for incapacity to begin. This document takes effect on signing. Switch Durable on to have it start on incapacity.',
  warnSpringingHipaa:
    'A doctor may refuse to discuss the principal’s condition with the agent before the power takes effect. The principal should also sign a separate HIPAA release naming the agent, since privacy rules do not let one be part of this document.',
  warnNoEndDate:
    'No end date is set. Other people cannot easily tell when a task is complete, so set a date.',
  // Demo answers: made-up examples, `|` between entries.
  demoTasks: (home: string, bank: string) =>
    `Sell my house at ${home} and sign the deed and closing documents\nReceive the sale proceeds into my account at ${bank}`,
  demoBanks: 'Harborlight Credit Union|Stonebridge Community Bank|Kestrel Savings Bank',
});
