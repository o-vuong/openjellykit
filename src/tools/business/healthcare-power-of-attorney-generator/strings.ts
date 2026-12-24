import { defineStrings } from '@/lib/strings';

export const s = defineStrings('business/healthcare-power-of-attorney-generator', {
  // Controls
  principal: 'Your name (the principal)',
  principalHelp:
    'The person whose health care this covers. You must be an adult and sign it yourself.',
  principalAddress: 'Your address',
  agent: 'Health care agent',
  agentHelp:
    'The person who decides for you. In most states this cannot be your doctor or an employee of the hospital or care home treating you, in some states unless they are a relative.',

  agentContact: 'Agent’s address and phone',
  alternate: 'First alternate agent',
  alternateHelp: 'Steps in if the person before them cannot or will not act.',
  alternateContact: 'First alternate’s address and phone',
  alternate2: 'Second alternate agent',
  alternate2Contact: 'Second alternate’s address and phone',
  personPlaceholder: 'Full legal name',
  addressPlaceholder: 'Street, city, state, ZIP',
  contactPlaceholder: 'Street, city, state, ZIP, phone',
  docDate: 'Date',
  datePlaceholder: 'YYYY-MM-DD',
  dateHelp: 'Leave empty to write the date in by hand when you sign.',
  effective: 'Agent may decide',
  effectiveIncapacity: 'Only when I cannot',
  effectiveNow: 'From signing',
  effectiveHelp:
    'Most people choose “only when I cannot”. Several states allow nothing else, and the document follows the state you choose.',
  lifeSupport: 'Life-sustaining treatment',
  lifeAgent: 'My agent decides, knowing my wishes',
  lifeComfort: 'Do not prolong my life if I will not recover',
  lifeProlong: 'Prolong my life as long as possible',
  lifeSupportHelp:
    'Covers treatment that only keeps you alive, such as a breathing machine or CPR, when you are dying or permanently unconscious.',
  tubeFeeding: 'Agent may refuse tube feeding',
  tubeFeedingHelp:
    'Several states let an agent refuse artificial nutrition and hydration only if the document says so in these words.',
  organs: 'Organ and tissue donation',
  organsAgent: 'My agent decides',
  organsDonate: 'I donate any needed organs and tissue',
  organsNone: 'I do not donate',
  afterDeath: 'Agent may arrange an autopsy and my remains',
  wishes: 'Other wishes and limits',
  wishesPlaceholder:
    'One per line, for example: I want to die at home if possible\nNo blood transfusions',
  wishesHelp: 'Each line becomes a lettered instruction your agent must follow.',
  guardian: 'Nominate the agent as guardian',
  guardianHelp: 'Asks a court to appoint your agent if you ever need a guardian of your person.',
  revokePrior: 'Revoke earlier health care powers of attorney',
  governingLaw: 'Governing law',
  lawPlaceholder: 'the State of New York',
  lawHelp: 'Completes the sentence “governed by the laws of…”.',
  witnesses: 'Witness lines',
  witnessesNone: 'None',
  witnessesOne: 'One',
  witnessesTwo: 'Two',
  witnessesHelp:
    'Most states require two adult witnesses. A state that requires witnesses always gets its lines.',
  notarize: 'Add a notary’s certificate',
  notarizeHelp: 'A few states require a notary or accept one in place of witnesses.',
  notaryState: 'State where it is notarized',
  notaryStatePlaceholder: 'New York',
  notaryCounty: 'County where it is notarized',
  notaryCountyPlaceholder: 'Kings',
  agentSigns: 'Add the agent’s acceptance',
  agentSignsHelp: 'Michigan requires it, and the document adds it there.',
  pageSize: 'Paper size',
  letter: 'US Letter',
  a4: 'A4',
  previewLabel: 'Health care power of attorney preview',
  notAdvice:
    'A general template, not legal or medical advice. States set their own forms, witnesses and limits for this document, and several publish a statutory form that hospitals there expect. Check it with a lawyer in your state before you sign.',

  // The document
  title: 'Health Care Power of Attorney',
  titleMichigan: 'Patient Advocate Designation',
  docName: 'this Health Care Power of Attorney',
  docNameMichigan: 'this Patient Advocate Designation',
  notaryDocument: 'health care power of attorney',
  notice:
    'Important: this document gives the person you name the power to make health care decisions for you, which can include decisions about treatment that keeps you alive. Read it carefully, talk it over with that person and with your doctor, and give each of them a copy. You may revoke it at any time.',
  opening: (date: string, principal: string, agent: string) =>
    `I, ${principal} (the “Principal”), being an adult of sound mind and acting willingly, appoint ${agent} as my agent to make health care decisions for me (the “Agent”). I sign this Health Care Power of Attorney on ${date}.`,
  openingMichigan: (date: string, principal: string, agent: string) =>
    `I, ${principal} (the “Principal” and the patient), being an adult of sound mind and acting willingly, designate ${agent} as my patient advocate to make care, custody and medical and mental health treatment decisions for me (the “Agent”). I sign this Patient Advocate Designation on ${date}.`,
  alternateHeading: 'Alternate Agents',
  alternateLead:
    'If the Agent dies, resigns, is removed, or is unwilling, unable or not reasonably available to act, I appoint the following, in this order, each with the same authority as the Agent:',
  alternateAfter:
    'Every reference to the Agent includes the alternate who is then acting. A health care provider may rely on an alternate’s written statement that those before them cannot act.',
  authorityHeading: 'Authority of the Agent',
  authorityLead:
    'The Agent may make any health care decision for me that I could make for myself if I were able. Health care means any care, treatment, service or procedure to maintain, diagnose or treat my physical or mental condition. This includes authority to:',
  authorityConsent:
    'consent to, refuse or withdraw consent to any treatment, surgery, medication, test or procedure, including pain relief that may hasten my death as an unintended effect;',
  authorityProviders: 'choose and discharge my physicians and other health care providers;',
  authorityFacilities:
    'admit me to, and discharge me from, a hospital, nursing home, assisted living residence, hospice or other facility, and arrange care at home;',
  authorityRecords:
    'see and receive my medical records and health information, and consent to their release. For this purpose the Agent is my personal representative under the Health Insurance Portability and Accountability Act of 1996 (45 CFR 164.502(g));',
  authorityOrders:
    'ask for, agree to or refuse medical orders about resuscitation and life-sustaining treatment, and sign any consent, refusal, waiver or release that a provider requires;',
  authorityHire:
    'employ and discharge the people who care for me, and move me to another state or country for care.',
  authorityAfter:
    'The Agent’s decisions have the same effect as my own and come before those of any other person, including my family.',
  wishesFollowHeading: 'How the Agent Decides',
  wishesFollow:
    'The Agent shall decide as I would decide, following this document and any other wishes I have made known, including my religious and moral beliefs. Where my wishes are not known, the Agent shall decide in my best interests, considering my personal values. The Agent shall talk with my health care providers before deciding, and with me as far as I am able to take part.',
  lifeHeading: 'Life-Sustaining Treatment',
  lifeAgentText:
    'I have talked with the Agent about treatment that only prolongs dying or keeps me alive when I am permanently unconscious, including cardiopulmonary resuscitation, mechanical breathing and dialysis. I authorize the Agent to decide to withhold or withdraw that treatment, and I acknowledge that such a decision could or would allow my death.',
  lifeComfortText:
    'If my attending physician and a second physician determine that I have an incurable and irreversible condition that will result in my death within a relatively short time, or that I am permanently unconscious, I do not want my life prolonged by life-sustaining treatment, including cardiopulmonary resuscitation, mechanical breathing and dialysis. I direct the Agent to refuse or withdraw that treatment, and I acknowledge that this decision could or would allow my death.',
  lifeProlongText:
    'I want my life prolonged as long as possible within the limits of generally accepted health care standards, and I direct the Agent to consent to life-sustaining treatment, including artificial nutrition and hydration.',
  comfort:
    ' In every case I want treatment to relieve pain and keep me comfortable, even if it shortens my life.',
  feedingHeading: 'Artificial Nutrition and Hydration',
  feedingAgent:
    'The Agent knows my wishes about artificial nutrition and hydration, meaning food and water given through a tube or a vein. I authorize the Agent to refuse or withdraw artificial nutrition and hydration in the same circumstances as other life-sustaining treatment, and I do not want it continued if the Agent decides against it.',
  feedingKeep:
    'Whatever the section above says, I want artificial nutrition and hydration, meaning food and water given through a tube or a vein, to be provided and continued, unless it would itself cause me pain or my body can no longer absorb it. The Agent may not refuse it otherwise.',
  limitsHeading: 'Limits on Authority',
  limitsLead: 'The Agent may not:',
  limitMental:
    'commit me to a mental health facility, or consent to convulsive treatment, psychosurgery, sterilization or abortion, unless the law allows an agent to do so and it is needed to save my life or I have said so in this document;',
  limitComfort: 'refuse care that is needed only to keep me comfortable or relieve my pain;',
  limitObject:
    'consent to or refuse treatment over my objection, whatever my capacity, unless a court orders otherwise;',
  limitPay: 'be paid for acting, although the Agent may be repaid reasonable expenses;',
  limitLaw:
    'do anything that the law of the state where I am treated does not allow an agent to do.',
  effectiveHeading: 'When the Agent May Act',
  effectiveIncapacityText:
    'The Agent’s authority begins only when my attending physician determines in writing that I lack the capacity to make my own health care decisions, and it lasts only while I lack that capacity. While I can understand and communicate a decision, I decide for myself.',
  effectiveNowText:
    'The Agent’s authority begins when I sign this document. While I can understand and communicate a decision, my own decision controls and the Agent may not act against it.',
  effectiveMichigan:
    'The authority given by this designation is exercisable only when I am unable to participate in medical or mental health treatment decisions, as determined in writing by my attending physician and another physician or licensed psychologist.',
  durable:
    ' This document is durable: it is not affected by my later disability or incapacity, or by the passage of time.',
  organsHeading: 'After My Death',
  organsAgentText:
    'The Agent may decide whether to donate my organs, tissue and eyes. This authority remains exercisable after my death.',

  organsDonateText:
    'I give any needed organs, tissue and eyes for transplant, therapy, research or education, and the Agent shall carry out that gift. This authority remains exercisable after my death.',
  organsNoneText: 'I do not want my organs, tissue or eyes donated.',
  afterDeathText:
    ' The Agent may authorize an autopsy and direct the disposition of my remains, following any written instructions I leave. This authority also remains exercisable after my death.',
  otherHeading: 'My Other Wishes',
  otherLead: 'The Agent shall also follow these instructions:',
  relianceHeading: 'Reliance and Protection',
  reliance:
    'A health care provider or other person who relies in good faith on this document, or on a copy of it, is not liable to me or my estate for doing so. A copy has the same effect as the original. The Agent is not liable for a decision made in good faith under this document, and is not responsible for the cost of my care by reason of acting as Agent.',
  guardianHeading: 'Nomination of Guardian',
  guardianText:
    'If a court decides to appoint a guardian of my person, I nominate the Agent, and after the Agent each alternate in order. A guardian has no power to revoke or change this document unless the court expressly says so.',
  endHeading: 'Revocation',
  endText:
    'I may revoke this document or the authority of any Agent at any time by a signed writing or by telling my Agent or my health care provider, or in any other way the law allows. If the Agent is my spouse, the Agent’s authority ends when either of us files an action for divorce, dissolution, annulment or legal separation, or when our marriage ends, whichever is first.',
  priorRevoke: ' I revoke every earlier power of attorney for health care that I have signed.',
  signatureLead:
    'I have read this document, I understand it, and I sign it willingly on the date written above.',
  principalRole: 'Principal',
  witnessLead:
    'Statement of witnesses: each of us declares that the Principal is known to us or proved their identity, signed this document in our presence, and appears to be an adult of sound mind acting willingly and under no duress, fraud or undue influence. Each of us is an adult and is not the Agent or an alternate Agent, and is not a health care provider treating the Principal or an employee of that provider or of a facility where the Principal lives or is treated.',
  witnessOneUnrelated:
    ' At least one of us is not related to the Principal by blood, marriage or adoption and does not expect to receive anything from the Principal’s estate.',
  witnessAllUnrelated:
    ' None of us is related to the Principal by blood, marriage or adoption, or expects to receive anything from the Principal’s estate.',
  witnessRole: 'Witness',
  witnessAddress: 'Printed name and address: ____________________________________________',
  acceptanceTitle: 'Agent’s Acceptance',
  acceptance:
    'I have read this document and I accept the appointment. I will act in good faith, follow the Principal’s wishes as I know them, and otherwise act in the Principal’s best interests.',
  acceptanceMichigan:
    'I accept the designation as patient advocate. I understand and acknowledge the following:',
  agentRole: 'Agent',
  alternateRole: 'Alternate Agent',

  // Cautions shown beside the document
  warnNotOrders:
    'This document is not a do-not-resuscitate order or a POLST. Emergency crews follow only an order signed by a physician, so ask your doctor about one if you want it.',
  warnAgentChoice:
    'In most states your doctor, or an owner or employee of the hospital or care home treating you, cannot be your agent. Many states make an exception for a relative, but Georgia and Illinois do not for someone who treats you, and North Carolina does not for anyone paid to care for you.',

  warnHipaa:
    'Federal privacy rules do not let a general HIPAA release be combined with another document, so this one has none. Your agent can see your records as your personal representative only once the agent’s authority has begun. Sign a separate HIPAA release if you want your agent to see them before then, or want anyone else to see them.',

  warnNowUnchecked:
    'Many states let a health care agent act only after a doctor finds you unable to decide. Confirm that your state allows authority from signing.',
  warnNoWitness:
    'Nearly every state requires witnesses, a notary or both for this document. Without them it is unlikely to be honored.',
  warnCopies:
    'Give copies to your agent, your alternates and your doctor, and take one with you to hospital. It does no good locked away.',
  // Demo answers: made-up examples, `|` between entries.
  demoContact: (address: string, phone: string) => `${address}, ${phone}`,
  demoWishes:
    'I want to die at home if possible\nI want my pastor called if I am seriously ill|I do not want to be kept alive by machines if I will not wake up\nPlease play music for me|I want pain relief even if it shortens my life\nI want my family to be able to visit at any hour',
});
