import { defineTool } from '@/lib/tool';

export default defineTool({
  slug: 'limited-power-of-attorney-generator',
  category: 'business',
  title: 'Limited Power of Attorney Generator (Single Task)',
  description:
    'Authorize someone to handle one task for you, such as a closing, a vehicle sale or one bank account, with an end date, then download it as Word, PDF or text.',
  intro:
    'Describe the one matter your agent may handle and identify the property exactly: the address and county of real estate, the VIN, year, make and model of a vehicle, or the institution and last four digits of an account. Set an end date. The power ends on that date, when the task is done, or when you revoke it, whichever comes first.\n\nThe agent gets no authority over anything else and cannot make gifts or change beneficiaries. Pick your state for its witness and notary rules. Download a Word document to edit, a PDF to sign, or plain text. It is a template, not legal advice.',
  keywords: [
    'limited power of attorney',
    'special power of attorney',
    'specific power of attorney',
    'power of attorney for real estate closing',
    'power of attorney to sell a car',
    'one time power of attorney',
    'docx',
  ],
  faq: [
    {
      q: 'How is this different from the power of attorney generator?',
      a: 'It is the same template opened with the scope set to one task. Switch Authority to General to grant broad authority instead. This page also starts with Durable switched off, so the power ends if you lose capacity; switch it on if the task might have to be done while you cannot act.',
    },
    {
      q: 'How should I describe the task?',
      a: 'Write each act on its own line and identify the asset precisely, for example “Sell the property at 12 Elm Street, Travis County, Texas, lot 4 block 2” and “Sign the deed and closing documents”. A limited power is read narrowly: what is not written is not authorized.',
    },
    {
      q: 'Can I use it to sell or register a car?',
      a: 'Often, but check with the motor vehicle agency first, since many have their own form that is easier to use. This document cannot authorize a buyer to sign the seller’s odometer statement; federal law requires the state’s own secure form for that.',
    },
    {
      q: 'Does it need to be notarized?',
      a: 'For real estate, yes in practice: the power of attorney usually has to be notarized and recorded with the deed. For other tasks a notary is required in some states and expected by banks in all of them.',
    },
  ],
  preset: {
    of: 'business/power-of-attorney-generator',
    values: { scope: 'limited', durable: false },
  },
});
