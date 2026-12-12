/* eslint-disable toolbox/no-hardcoded-strings -- wording fixed by statute: it must be reproduced exactly as enacted and is not translated. */
/**
 * Wording that a state statute prescribes for a power of attorney, copied word for word from the
 * official text in December 2026 and compared against a second host. Do not edit, reflow or
 * "fix" it; to update it, copy the statute again. Each entry is a list of paragraphs.
 */

/** 20 Pa.C.S. section 5601(c). The statute requires capital letters; the document prints it in capitals. */
export const paNotice: readonly string[] = [
  'NOTICE',
  'The purpose of this power of attorney is to give the person you designate (your "agent") broad powers to handle your property, which may include powers to sell or otherwise dispose of any real or personal property without advance notice to you or approval by you.',
  'This power of attorney does not impose a duty on your agent to exercise granted powers, but, when powers are exercised, your agent must use due care to act for your benefit and in accordance with this power of attorney.',
  "Your agent may exercise the powers given here throughout your lifetime, even after you become incapacitated, unless you expressly limit the duration of these powers or you revoke these powers or a court acting on your behalf terminates your agent's authority.",
  'Your agent must act in accordance with your reasonable expectations to the extent actually known by your agent and, otherwise, in your best interest, act in good faith and act only within the scope of authority granted by you in the power of attorney.',
  'The law permits you, if you choose, to grant broad authority to an agent under power of attorney, including the ability to give away all of your property while you are alive or to substantially change how your property is distributed at your death. Before signing this document, you should seek the advice of an attorney at law to make sure you understand it.',
  'A court can take away the powers of your agent if it finds your agent is not acting properly.',
  'The powers and duties of an agent under a power of attorney are explained more fully in 20 Pa.C.S. Ch. 56.',
  'If there is anything about this form that you do not understand, you should ask a lawyer of your own choosing to explain it to you.',
  'I have read or had explained to me this notice and I understand its contents.',
];

/** 20 Pa.C.S. section 5601(d). */
export const paAcknowledgment: readonly string[] = [
  'I, ____, have read the attached power of attorney and am the person identified as the agent for the principal. I hereby acknowledge that when I act as agent:',
  "I shall act in accordance with the principal's reasonable expectations to the extent actually known by me and, otherwise, in the principal's best interest, act in good faith and act only within the scope of authority granted to me by the principal in the power of attorney.",
];

/** California Probate Code section 4128(a), notice to the principal. */
export const caPrincipal: readonly string[] = [
  'Notice to Person Executing Durable Power of Attorney',
  'A durable power of attorney is an important legal document. By signing the durable power of attorney, you are authorizing another person to act for you, the principal. Before you sign this durable power of attorney, you should know these important facts:',
  'Your agent (attorney-in-fact) has no duty to act unless you and your agent agree otherwise in writing.',
  'This document gives your agent the powers to manage, dispose of, sell, and convey your real and personal property, and to use your property as security if your agent borrows money on your behalf. This document does not give your agent the power to accept or receive any of your property, in trust or otherwise, as a gift, unless you specifically authorize the agent to accept or receive a gift.',
  'Your agent will have the right to receive reasonable payment for services provided under this durable power of attorney unless you provide otherwise in this power of attorney.',
  'The powers you give your agent will continue to exist for your entire lifetime, unless you state that the durable power of attorney will last for a shorter period of time or unless you otherwise terminate the durable power of attorney. The powers you give your agent in this durable power of attorney will continue to exist even if you can no longer make your own decisions respecting the management of your property.',
  'You can amend or change this durable power of attorney only by executing a new durable power of attorney or by executing an amendment through the same formalities as an original. You have the right to revoke or terminate this durable power of attorney at any time, so long as you are competent.',
  "This durable power of attorney must be dated and must be acknowledged before a notary public or signed by two witnesses. If it is signed by two witnesses, they must witness either (1) the signing of the power of attorney or (2) the principal's signing or acknowledgment of his or her signature. A durable power of attorney that may affect real property should be acknowledged before a notary public so that it may easily be recorded.",
  'You should read this durable power of attorney carefully. When effective, this durable power of attorney will give your agent the right to deal with property that you now have or might acquire in the future. The durable power of attorney is important to you. If you do not understand the durable power of attorney, or any provision of it, then you should obtain the assistance of an attorney or other qualified person.',
];

/** California Probate Code section 4128(a), notice to the attorney-in-fact. */
export const caAgent: readonly string[] = [
  'Notice to Person Accepting the Appointment as Attorney-in-Fact',
  'By acting or agreeing to act as the agent (attorney-in-fact) under this power of attorney you assume the fiduciary and other legal responsibilities of an agent. These responsibilities include:',
  '1. The legal duty to act solely in the interest of the principal and to avoid conflicts of interest.',
  "2. The legal duty to keep the principal's property separate and distinct from any other property owned or controlled by you.",
  "You may not transfer the principal's property to yourself without full and adequate consideration or accept a gift of the principal's property unless this power of attorney specifically authorizes you to transfer property to yourself or accept a gift of the principal's property. If you transfer the principal's property to yourself without specific authorization in the power of attorney, you may be prosecuted for fraud and/or embezzlement. If the principal is 65 years of age or older at the time that the property is transferred to you without authority, you may also be prosecuted for elder abuse under Penal Code Section 368. In addition to criminal prosecution, you may also be sued in civil court.",
  'I have read the foregoing notice and I understand the legal and fiduciary duties that I assume by acting or agreeing to act as the agent (attorney-in-fact) under the terms of this power of attorney.',
];

/** New York General Obligations Law section 5-1513(1)(a). */
export const nyCaution: readonly string[] = [
  'CAUTION TO THE PRINCIPAL: Your Power of Attorney is an important document. As the "principal," you give the person whom you choose (your "agent") authority to spend your money and sell or dispose of your property during your lifetime without telling you. You do not lose your authority to act even though you have given your agent similar authority.',
  'When your agent exercises this authority, he or she must act according to any instructions you have provided or, where there are no specific instructions, in your best interest. "Important Information for the Agent" at the end of this document describes your agent\'s responsibilities.',
  'Your agent can act on your behalf only after signing the Power of Attorney before a notary public.',
  'You can request information from your agent at any time. If you are revoking a prior Power of Attorney, you should provide written notice of the revocation to your prior agent(s) and to any third parties who may have acted upon it, including the financial institutions where your accounts are located.',
  'You can revoke or terminate your Power of Attorney at any time for any reason as long as you are of sound mind. If you are no longer of sound mind, a court can remove an agent for acting improperly.',
  'Your agent cannot make health care decisions for you. You may execute a "Health Care Proxy" to do this.',
  'The law governing Powers of Attorney is contained in the New York General Obligations Law, Article 5, Title 15. This law is available at a law library, or online through the New York State Senate or Assembly websites, www.nysenate.gov or www.nyassembly.gov.',
  'If there is anything about this document that you do not understand, you should ask a lawyer of your own choosing to explain it to you.',
];

/** New York General Obligations Law section 5-1513(1)(n). */
export const nyAgentInfo: readonly string[] = [
  'IMPORTANT INFORMATION FOR THE AGENT:',
  'When you accept the authority granted under this Power of Attorney, a special legal relationship is created between you and the principal. This relationship imposes on you legal responsibilities that continue until you resign or the Power of Attorney is terminated or revoked. You must:',
  "(1) act according to any instructions from the principal, or, where there are no instructions, in the principal's best interest;",
  "(2) avoid conflicts that would impair your ability to act in the principal's best interest;",
  "(3) keep the principal's property separate and distinct from any assets you own or control, unless otherwise permitted by law;",
  '(4) keep a record of all transactions conducted for the principal or keep all receipts of payments and transactions conducted for the principal; and',
  "(5) disclose your identity as an agent whenever you act for the principal by writing or printing the principal's name and signing your own name as \"agent\" in either of the following manners: (Principal's Name) by (Your Signature) as Agent, or (your signature) as Agent for (Principal's Name).",
  "You may not use the principal's assets to benefit yourself or anyone else or make gifts to yourself or anyone else unless the principal has specifically granted you that authority in the modifications section of this document or a Non-Statutory Power of Attorney. If you have that authority, you must act according to any instructions of the principal or, where there are no such instructions, in the principal's best interest. You may resign by giving written notice to the principal and to any co-agent, successor agent, monitor if one has been named in this document, or the principal's guardian if one has been appointed. If there is anything about this document or your responsibilities that you do not understand, you should seek legal advice.",
  'Liability of agent:',
  "The meaning of the authority given to you is defined in New York's General Obligations Law, Article 5, Title 15. If it is found that you have violated the law or acted outside the authority granted to you in the Power of Attorney, you may be liable under the law for your violation.",
];

/** Michigan Compiled Laws section 556.402. The blanks and their labels are placed as the statute prints them. */
export const miAgentAcknowledgment: readonly string[] = [
  "AGENT'S ACKNOWLEDGMENT",
  'I, ____, have been appointed agent for ____ (Your Name), the principal ____ (Name of Principal), under a durable power of attorney dated ____. By signing this document, I acknowledge that if and when I act as agent under the power, all of the following apply:',
  'MY DUTIES AS AGENT',
  'I must:',
  "1. Do what I know the principal reasonably expects me to do with the principal's property or, if I do not know the principal's expectations, act in the principal's best interest.",
  '2. Act in good faith.',
  '3. Do nothing beyond the authority granted in the durable power of attorney.',
  '4. Keep reasonable records of receipts, disbursements, and transactions I make on behalf of the principal.',
  '5. Disclose my identity as an agent whenever I act for the principal by writing or printing the principal\'s name and signing my own name as "agent".',
  "6. And depending on the terms of the power of attorney, I may have additional duties described in section 114 of the uniform power of attorney act, MCL 556.201 to 556.505, including the presumptive duties to act loyally for the principal's benefit, avoid conflicts of interest that would make it hard for me to act in the principal's best interest, and act with care, competence, and diligence.",
  'POWERS REQUIRING SPECIFIC AUTHORITY',
  'Unless specifically provided in the durable power of attorney or by judicial order, I cannot do any of the following:',
  '1. Create, amend, revoke, or terminate an inter vivos trust.',
  "2. Make a gift of the principal's property to someone else, let alone to myself.",
  '3. Create or change rights of survivorship by, for example, creating a joint account.',
  '4. Create or change a beneficiary designation.',
  '5. Delegate authority granted under the durable power of attorney.',
  '6. Exercise fiduciary powers that the principal has authority to delegate.',
  "7. Waive the principal's right to be a beneficiary of a joint and survivor annuity, including a survivor benefit under a retirement plan.",
  '8. Exercise authority over the content of electronic communications, as defined in 18 USC 2510, sent or received by the principal.',
  '9. Exercise authority over any bank, securities, or other financial account in a foreign country within the meaning of 31 CFR 1010.350.',
  'TERMINATION OF MY AUTHORITY',
  "I must stop acting on behalf of the principal if I learn of any event that terminates the durable power of attorney or my authority under the power, including the death of the principal or the principal's revocation of either the power or my authority to act under it.",
  'MY POTENTIAL LIABILITY AS AGENT',
  "If I violate the uniform power of attorney act, MCL 556.201 to 556.505, or act outside the authority granted in the durable power, I may be liable to the principal or the principal's successors for damages caused by my violation and to civil or criminal penalties. An exoneration clause in the power (if any) does not relieve me of liability for acts or omissions committed in bad faith or, in some cases, for acts or omissions committed with reckless indifference to the purposes of the power of attorney or the interests of the principal.",
];

/** Michigan Compiled Laws section 700.5507. */
export const miAdvocateAcceptance: readonly string[] = [
  "1. This patient advocate designation is not effective unless the patient is unable to participate in decisions regarding the patient's medical or mental health, as applicable. If this patient advocate designation includes the authority to make an anatomical gift as described in section 5506, the authority remains exercisable after the patient's death.",
  "2. A patient advocate shall not exercise powers concerning the patient's care, custody, and medical or mental health treatment that the patient, if the patient were able to participate in the decision, could not have exercised on the patient's own behalf.",
  "3. This patient advocate designation cannot be used to make a medical treatment decision to withhold or withdraw treatment from a patient who is pregnant that would result in the pregnant patient's death.",
  "4. A patient advocate may make a decision to withhold or withdraw treatment that would allow a patient to die only if the patient has expressed in a clear and convincing manner that the patient advocate is authorized to make such a decision, and that the patient acknowledges that such a decision could or would allow the patient's death.",
  "5. A patient advocate shall not receive compensation for the performance of the patient advocate's authority, rights, and responsibilities, but a patient advocate may be reimbursed for actual and necessary expenses incurred in the performance of the patient advocate's authority, rights, and responsibilities.",
  "6. A patient advocate shall act in accordance with the standards of care applicable to fiduciaries when acting for the patient and shall act consistent with the patient's best interests. The known desires of the patient expressed or evidenced while the patient is able to participate in medical or mental health treatment decisions are presumed to be in the patient's best interests.",
  "7. A patient may revoke the patient's patient advocate designation at any time and in any manner sufficient to communicate an intent to revoke.",
  "8. A patient may waive the patient's right to revoke the patient advocate designation as to the power to make mental health treatment decisions, and if the waiver is made, the patient's ability to revoke as to certain treatment will be delayed for 30 days after the patient communicates the patient's intent to revoke.",
  "9. A patient advocate may revoke the patient advocate's acceptance of the patient advocate designation at any time and in any manner sufficient to communicate an intent to revoke.",
  '10. A patient admitted to a health facility or agency has the rights enumerated in section 20201 of the public health code, 1978 PA 368, MCL 333.20201.',
];

/** The sentence the Michigan template prints after the agent's signature. MCL 556.402. */
export const miAgentAdvice =
  'If there is anything about this document or your duties that you do not understand, you should seek legal advice.';
