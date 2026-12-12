import { defineTool } from '@/lib/tool';

export default defineTool({
  slug: 'healthcare-power-of-attorney-generator',
  category: 'business',
  title: 'Health Care Power of Attorney Generator (Medical Proxy)',
  description:
    'Name a health care agent and record your wishes on life support and tube feeding, with your state’s witness rules, then download it as Word, PDF or text.',
  intro:
    'Name the person who will make medical decisions for you when you cannot, and up to two alternates. Say what you want done about life-sustaining treatment and tube feeding, whether you donate organs, and anything else your agent must follow.\n\nPick your state and the document prints the witness lines it requires and the statement the witnesses sign, and follows state rules on when an agent may start to act. Cautions beside the preview tell you where a state expects its own statutory form, as Texas and Ohio do. Download a Word document to edit, a PDF to sign, or plain text. It is a template, not legal or medical advice.',
  keywords: [
    'medical power of attorney',
    'health care proxy',
    'healthcare power of attorney form',
    'durable power of attorney for health care',
    'health care agent',
    'patient advocate designation',
    'advance directive',
    'health care surrogate',
    'docx',
  ],
  related: ['business/power-of-attorney-generator', 'business/limited-power-of-attorney-generator'],
  howItWorks: [
    'The agent’s authority covers consent, refusal, choice of doctors and facilities, and access to your medical records as your personal representative under HIPAA once the agent’s authority has begun.',
    'Your choice on life-sustaining treatment becomes its own clause, and tube feeding gets a separate one, because several states let an agent refuse it only when the document says so.',
    'Choosing a state sets the witness lines to at least what it requires. In states that let an agent act only after incapacity, the document says that whatever you select.',
    'Michigan calls this a patient advocate designation, so there the title changes and the statutory acceptance the advocate must sign is printed.',
    'The Word and PDF files are built in this tab. The PDF uses the standard Times font, which covers Western European letters only; for other scripts, use the Word download.',
  ],
  faq: [
    {
      q: 'Is this the same as a living will?',
      a: 'Not quite. A living will states your wishes; a health care power of attorney names a person to decide. This document does both in a simple way: it names an agent and records your wishes on life support and tube feeding for the agent to follow.',
    },
    {
      q: 'Who can witness it?',
      a: 'Usually two adults who are not your agent, not your health care providers or their staff, and at least one who is not a relative or an heir. The rules differ by state, and the caution beside the preview gives yours with its citation.',
    },
    {
      q: 'Is it a do-not-resuscitate order?',
      a: 'No. Emergency crews and hospital staff follow a DNR or POLST order signed by a physician. This document lets your agent ask for or refuse such an order, but it is not one.',
    },
    {
      q: 'Should I use my state’s own form instead?',
      a: 'If your state publishes one, it is the safest choice, because hospitals there know it. Texas requires a medical power of attorney to follow its statutory form, and Ohio requires a notice this template does not carry. The page tells you when that applies.',
    },
    {
      q: 'Are the names and details stored or sent anywhere?',
      a: 'No. The document and its files are made in this tab, and nothing is kept in the page address or anywhere else, so the details are gone when you close the tab.',
    },
  ],
  produces: {
    kinds: [
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/pdf',
      'text/plain',
    ],
  },
});
