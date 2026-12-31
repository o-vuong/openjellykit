import { describe, expect, it } from 'vitest';
import { GROWTH_TIMEOUT, measureGrowth } from '@/lib/growth';
import { deaValid, vinValid } from './identifiers';
import type { PlacedRun } from '@/engines/placed-text';
import {
  detect,
  detectPlaced,
  HEALTH_KINDS,
  KINDS,
  leftovers,
  PERSONAL_KINDS,
  type Kind,
} from './index';

// Every person, number and address in this file is made up.
const YEAR = 2026;
const found = (text: string, kinds: readonly Kind[] = HEALTH_KINDS) =>
  detect(text, { kinds, year: YEAR }).map((m) => [m.kind, text.slice(m.start, m.end)]);
const one = (text: string) => found(text)[0];

/** What each paragraph of 45 CFR 164.514(b)(2)(i) names, written the ways notes write it. */
const SAFE_HARBOR: Record<string, [text: string, kind: Kind, hidden: string][]> = {
  'A names': [
    ['Patient: OKONKWO, CHIDI', 'name', 'OKONKWO, CHIDI'],
    ['Patient Name: Kowalczyk, Jane A.  Sex: F', 'name', 'Kowalczyk, Jane A.'],
    ['seen by Dr. Rajesh Venkataraman today', 'name', 'Rajesh Venkataraman'],
    ['her daughter Amara visited', 'name', 'Amara'],
    ['name: john smith, here', 'name', 'john smith'],
    ['Employer: Harrow Steel Works Inc', 'org', 'Harrow Steel Works Inc'],
    ['Ms. O’Brien-Lopez called', 'name', 'O’Brien-Lopez'],
    ['we met María-José Núñez Castro', 'name', 'María-José Núñez Castro'],
    ['Pt initials: J.K.', 'name', 'J.K.'],
  ],
  'B places smaller than a state': [
    ['at 1450 Oak Valley Road, Suite 210', 'place', '1450 Oak Valley Road, Suite 210'],
    ['at 88 maple street', 'place', '88 maple street'],
    ['PO Box 4471', 'place', 'PO Box 4471'],
    ['ZIP: 62704', 'place', '62704'],
    ['near IL 62704-1234', 'place', '62704-1234'],
    ['from Cook County', 'place', 'Cook County'],
    ['She lives in Brattleboro now', 'place', 'Brattleboro'],
    ['seen in Chicago', 'place', 'Chicago'],
    ['at 40.7128, -74.0060', 'place', '40.7128, -74.0060'],
  ],
  'C dates and ages over 89': [
    ['on 11/3 she', 'date', '11/3'],
    ['2026-03-14T08:15:00Z', 'date', '2026-03-14T08:15:00Z'],
    ['Tuesday, March 3rd, 2026 at 8:15 am', 'date', 'Tuesday, March 3rd, 2026 at 8:15 am'],
    ['the 4th of July 2026', 'date', '4th of July 2026'],
    ['14-Mar-2026', 'date', '14-Mar-2026'],
    ['March 2-5, 2024', 'date', 'March 2-5, 2024'],
    ['in 02/2019', 'date', '02/2019'],
    ['back in May', 'date', 'May'],
    ['call on Monday', 'date', 'Monday'],
    ['card exp 09/28', 'date', '09/28'],
    ['DOB: 5-6-88', 'birthDate', '5-6-88'],
    ['born in 1931', 'birthDate', '1931'],
    ['a 95-year-old woman', 'age', '95-year-old'],
    ['age: 101', 'age', '101'],
    ['aged ninety-three', 'age', 'ninety-three'],
    ['92 y/o M', 'age', '92 y/o'],
  ],
  'D and E telephone and fax numbers': [
    ['Phone (217) 555-0148', 'phone', '(217) 555-0148'],
    ['fax 217-555-0199', 'phone', '217-555-0199'],
    ['call 2175550148', 'phone', '2175550148'],
  ],
  'F email addresses': [['to Jane.K@example.org.', 'email', 'Jane.K@example.org']],
  'G Social Security numbers': [
    ['412-55-9083', 'ssn', '412-55-9083'],
    ['SSN 412559083', 'ssn', '412559083'],
    ['XXX-XX-9083', 'ssn', 'XXX-XX-9083'],
    ['SSN last four: 9083', 'ssn', '9083'],
    ['SSN ending in 9083', 'ssn', '9083'],
  ],
  'H medical record numbers': [
    ['MRN: 00482913', 'record', '00482913'],
    ['MRN 123 456 789', 'record', '123 456 789'],
    ['Medical Record Number 48-29-13', 'record', '48-29-13'],
    ['chart no. A4821', 'record', 'A4821'],
  ],
  'I health plan numbers': [
    ['1EG4-TE5-MK73', 'plan', '1EG4-TE5-MK73'],
    ['Member ID: XJH882019-01', 'plan', 'XJH882019-01'],
    ['policy number 88-201-993', 'plan', '88-201-993'],
  ],
  'J account numbers': [
    ['Account #: 7781-22091', 'account', '7781-22091'],
    ['GB82 WEST 1234 5698 7654 32', 'account', 'GB82 WEST 1234 5698 7654 32'],
    ['4111 1111 1111 1111', 'card', '4111 1111 1111 1111'],
    ['the card ending in 4242', 'card', '4242'],
  ],
  'K certificate and license numbers': [
    ["Driver's license D1234567", 'license', 'D1234567'],
    ['Certificate number C-55821', 'license', 'C-55821'],
    ['AB1234563', 'license', 'AB1234563'],
    ['NPI 1234567893', 'license', '1234567893'],
  ],
  'L vehicle identifiers': [
    ['1HGCM82633A004352', 'vehicle', '1HGCM82633A004352'],
    ['License plate: 7ABC123', 'vehicle', '7ABC123'],
  ],
  'M device identifiers': [
    ['Pacemaker serial number: PCM-448291-B', 'device', 'PCM-448291-B'],
    ['00:1B:44:11:3A:B7', 'device', '00:1B:44:11:3A:B7'],
    ['(01)00844588003288(17)141120', 'device', '(01)00844588003288(17)141120'],
  ],
  'N web addresses': [
    ['https://portal.example.com/p/482913?t=1.', 'url', 'https://portal.example.com/p/482913?t=1'],
    ['at mercygeneral.org.', 'url', 'mercygeneral.org'],
  ],
  'O IP addresses': [['203.0.113.42', 'ip', '203.0.113.42']],
  'P biometric identifiers': [['Fingerprint ID: FP-99812', 'biometric', 'FP-99812']],
  'Q photographs': [['jane_wound.jpg', 'photo', 'jane_wound.jpg']],
  'R any other unique number or code': [
    ['Study participant #0042', 'otherId', '0042'],
    ['barcode 99887766', 'otherId', '99887766'],
    ['7c9e6679-7425-40de-944b-e07fc1f90ae7', 'otherId', '7c9e6679-7425-40de-944b-e07fc1f90ae7'],
  ],
};

describe('the Safe Harbor list', () => {
  for (const [category, cases] of Object.entries(SAFE_HARBOR)) {
    it.each(cases)(`(${category}) %s`, (text, kind, hidden) => {
      expect(one(text)).toEqual([kind, hidden]);
    });
  }
  it('leaves what the rule lets stay: a state, an age under 90', () => {
    expect(found('A 69-year-old man from Illinois, aged 89 last year.')).toEqual([]);
    expect(found('She was born in Ohio. New York is large.')).toEqual([]);
  });
});

describe('years', () => {
  const years = (text: string) =>
    detect(text, { kinds: HEALTH_KINDS, year: YEAR }).map((m) => m.year);
  it('are given for a date, so that one can be kept', () => {
    expect(years('11/02/2026, Nov 9, 2025, 2024-01-05, 3/2023')).toEqual([
      '2026',
      '2025',
      '2024',
      '2023',
    ]);
  });
  it('are withheld when they would show an age over 89', () => {
    expect(years('DOB 03/14/1937')).toEqual(['1937']);
    expect(years('DOB 03/14/1936')).toEqual([undefined]);
    expect(found('born 1937')).toEqual([]);
    expect(found('born 1936')).toEqual([['birthDate', '1936']]);
  });
  it('are not guessed from two digits', () => {
    expect(years('3/14/58')).toEqual([undefined]);
  });
});

describe('clinical text that is no identifier', () => {
  it.each([
    'BP 132/84, HR 98, RR 18, SpO2 97%, temp 98.6 F, BMI 31.2, EF 55-60%.',
    'Pain 7/10, strength 5/5, scored 28/30. Give 1/2 tablet of Metoprolol 25 mg twice daily.',
    'WBC 11,200, platelets 250,000, troponin 0.04 ng/mL, LDL 120 mg/dL, A1c 7.2.',
    "She has Parkinson's disease, a Foley catheter, Crohn disease and Wilson disease.",
    'Patient denies fever. Patient Reports pain. Mother of two. Father had MI at 50.',
    'Contact Precautions in place. Provider Notes follow. He may need 5 mg.',
    'ICD-10 E11.65, CPT 99213, NDC 0093-1048-01.',
    'Version 1.2.34 and 10.4. Total 1,250,000 units. See section 4.2.',
    'His mother was Irish. Married, lives with wife.',
  ])('%s', (text) => {
    expect(found(text)).toEqual([]);
  });
});

describe('names and places found once', () => {
  it('are found wherever else they stand', () => {
    const text =
      'Patient: Zofia Wrzesniewska. Later Wrzesniewska slept. Zofia’s son called. She is from Evanston, Illinois. Evanston is cold.';
    expect(found(text).map(([, value]) => value)).toEqual([
      'Zofia Wrzesniewska',
      'Wrzesniewska',
      'Zofia',
      'Evanston',
      'Evanston',
    ]);
  });
  it('do not turn a condition into a person', () => {
    expect(found('Mr. Wilson does not have Wilson disease.')).toEqual([['name', 'Wilson']]);
  });
  it('take nothing from a product, a file or a company', () => {
    expect(found('File name: summary. Product name: widget')).toEqual([]);
  });
});

describe('overlaps', () => {
  it('take the kind of the whole, not of a part', () => {
    expect(found('St. Joseph Hospital')).toEqual([['org', 'St. Joseph Hospital']]);
    expect(found('12 Martin Luther King Blvd')).toEqual([['place', '12 Martin Luther King Blvd']]);
    expect(found('Priya@example.com')).toEqual([['email', 'Priya@example.com']]);
  });
  it('give way to a listed word', () => {
    const text = 'ann@example.com';
    expect(detect(text, { kinds: HEALTH_KINDS, terms: ['example'] })).toEqual([
      { start: 0, end: text.length, kind: 'term' },
    ]);
  });
});

describe('the rows of a table', () => {
  it.each([' ', '  ', '\t', ', ', ' | ', ';', '\n'])('hide every cell, split by %j', (gap) => {
    const cells = [
      '217-555-0148',
      '4111 1111 1111 1111',
      '412-55-9083',
      '03/14/1961',
      '(217) 555-0199',
      '00482913',
      '203.0.113.42',
      'jane@example.org',
      '412-55-9084',
      '62704-1234',
      '2026-11-02',
    ];
    const text = cells.join(gap);
    let rest = text;
    for (const m of detect(text, { kinds: HEALTH_KINDS, year: YEAR }).reverse()) {
      rest = rest.slice(0, m.start) + rest.slice(m.end);
    }
    expect(rest).not.toMatch(/[\da-z]/i);
  });
});

describe('ordinary text', () => {
  it('keeps its dates, links and organisations, but not a date of birth', () => {
    const text = 'On 11/02/2026 see https://example.com at Mercy Hospital. DOB: 03/14/1980.';
    expect(found(text, PERSONAL_KINDS)).toEqual([['birthDate', '03/14/1980']]);
  });
  it('gives up passwords, tokens and user names', () => {
    expect(found('password: hunter22', PERSONAL_KINDS)).toEqual([['secret', 'hunter22']]);
    expect(found('AKIAIOSFODNN7EXAMPLE', PERSONAL_KINDS)[0]?.[0]).toBe('secret');
    expect(found('by @wzhang_99', PERSONAL_KINDS)).toEqual([['username', '@wzhang_99']]);
    const key = '-----BEGIN PRIVATE KEY-----\nabc\n-----END PRIVATE KEY-----';
    expect(found(key, PERSONAL_KINDS)).toEqual([['secret', key]]);
  });
  it('finds only what is asked for', () => {
    expect(found('Dr. Ann Roe, 412-55-9083, 203.0.113.42', ['ip'])).toEqual([
      ['ip', '203.0.113.42'],
    ]);
    for (const kind of KINDS) {
      const kinds = new Set(
        detect('Dr. Ann Roe 412-55-9083 9/9/2020 MRN 48213', { kinds: [kind] }).map((m) => m.kind),
      );
      expect([...kinds].every((other) => other === kind)).toBe(true);
    }
  });
});

describe('check digits', () => {
  it('tell a VIN and a DEA number from other codes', () => {
    expect(vinValid('11111111111111111')).toBe(false);
    expect(vinValid('1M8GDM9AXKP042788')).toBe(true);
    expect(vinValid('1M8GDM9A1KP042788')).toBe(false);
    expect(deaValid('AB1234563')).toBe(true);
    expect(deaValid('AB1234564')).toBe(false);
  });
});

describe('leftovers', () => {
  const left = (text: string) =>
    leftovers(text, detect(text, { kinds: HEALTH_KINDS, year: YEAR }), { year: YEAR });
  it('point to capitalised words and numbers that nothing matched', () => {
    expect(left('The former mayor, Siobhan, met Oduya in room 4471 in 1931.')).toEqual([
      'Siobhan',
      'Oduya',
      '4471',
      '1931',
    ]);
  });
  it('pass over sentence openers, plain words, recent years and what was hidden', () => {
    expect(left('Fever since 2019.\nCough too. Seen by Dr. Ann Roe on Monday.')).toEqual([]);
  });
  it('list each once and stop at the most asked for', () => {
    const text = `x ${'Oduya Zed Quill '.repeat(3)}`;
    expect(leftovers(text, [], { most: 2 })).toEqual(['Oduya', 'Zed']);
  });
});

describe('hostile and large input', () => {
  it('returns nothing for empty and blank text', () => {
    expect(found('')).toEqual([]);
    expect(found(' \n\t ')).toEqual([]);
  });
  it.each([
    ['a note', 'Patient: Jane Roe, DOB 03/14/1961, MRN 482913, Mercy Hospital, Troy, IL 62704.\n'],
    ['one letter', 'a'],
    ['one capital', 'A'],
    ['dots', 'a.'],
    ['capitals', 'JOHN '],
    ['labels', 'name mrn account number '],
    ['towns', 'Boston, '],
    ['titles', 'Dr. '],
    ['labels on lines of their own', 'Name\nA\n'],
    ['keys', '-----BEGIN PRIVATE KEY-----'],
  ])(
    'takes time in proportion to its length: %s',
    (_name, piece) => {
      const growth = measureGrowth(
        (size) => piece.repeat(Math.ceil(size / piece.length)),
        (text) => detect(text, { kinds: HEALTH_KINDS, year: YEAR }),
        { start: 2_000, max: 100_000 },
      );
      expect(growth.ok, growth.detail).toBe(true);
    },
    GROWTH_TIMEOUT,
  );
});

describe('text wrapped over lines', () => {
  it('sees a name, a date and a number that go on in the next line', () => {
    const text =
      'The patient was seen in the clinic this week by Dr. Rajesh\nVenkataraman, who will see her again after the scan on March\n14, 2026 at noon; her chart is filed under the number MRN\n00482913 as before.';
    expect(found(text)).toEqual([
      ['name', 'Rajesh\nVenkataraman'],
      ['date', 'March\n14, 2026'],
      ['record', '00482913'],
    ]);
  });

  it('reads a label with what stands under it', () => {
    const text = 'Patient name\njane kowalczyk\n\nAccess key\n4f2a-91cc-7be0-d3a8\nSettings\nTeam';
    expect(found(text)).toEqual([
      ['name', 'jane kowalczyk'],
      ['secret', '4f2a-91cc-7be0-d3a8'],
    ]);
  });

  it('does not join short lines, or the end of one sentence to the next', () => {
    expect(found('Seen by Dr. Rao\nStable today', ['name'])).toEqual([['name', 'Rao']]);
  });
});

/** Runs as a page has them: one a word, ten units a letter, at a baseline. */
const words = (line: string, x: number, baseline: number): PlacedRun[] => {
  let at = x;
  return line.split(' ').map((text) => {
    const run = {
      text,
      x0: at,
      x1: at + text.length * 10,
      top: baseline - 16,
      bottom: baseline + 4,
      baseline,
      size: 20,
      horizontal: true,
      rtl: false,
    };
    at = run.x1 + 10;
    return run;
  });
};

describe('detectPlaced', () => {
  const options = { kinds: HEALTH_KINDS, year: YEAR };

  it('puts a box where a detail stands, across the words it is made of', () => {
    const { details } = detectPlaced([words('Patient: Chidi Okonkwo stable', 100, 50)], options);
    expect(details).toEqual([
      { page: 0, kind: 'name', edges: { left: 190, top: 34, right: 320, bottom: 54, size: 20 } },
    ]);
  });

  it('finds on one page the name another gives away', () => {
    const { details } = detectPlaced(
      [words('Discussed with Okonkwo today', 0, 50), words('Patient: Chidi Okonkwo', 0, 50)],
      options,
    );
    expect(details.map((d) => [d.page, d.edges.left])).toEqual([
      [0, 150],
      [1, 90],
    ]);
  });

  it('boxes each line of a detail that wraps', () => {
    const { details } = detectPlaced(
      [
        [
          ...words('She was seen in the clinic this week by Dr. Rajesh', 0, 50),
          ...words('Venkataraman for a scan', 0, 80),
        ],
      ],
      options,
    );
    expect(details.map((d) => [d.edges.left, d.edges.right, d.edges.bottom])).toEqual([
      [440, 500, 54],
      [0, 120, 84],
    ]);
  });

  it('reads a label with what stands under it in its own column', () => {
    const { details } = detectPlaced(
      [
        [
          ...words('Patient name', 0, 50),
          ...words('Access key', 400, 50),
          ...words('chidi okonkwo', 0, 80),
          ...words('4f2a-91cc', 400, 90),
        ],
      ],
      options,
    );
    expect(details.map((d) => [d.kind, d.edges.left, d.edges.right])).toEqual([
      ['name', 0, 130],
      ['secret', 400, 490],
    ]);
  });

  it('covers turned text and the whole of a form field', () => {
    const [turned] = words('jane.k@example.org', 0, 50);
    const [field] = words('412-55-9083', 0, 200);
    if (!turned || !field) throw new Error('no runs');
    const { details } = detectPlaced(
      [
        [
          { ...turned, horizontal: false, x0: 5, x1: 25, top: 0, bottom: 180 },
          { ...field, whole: true, x1: 300 },
        ],
      ],
      options,
    );
    expect(details.map((d) => [d.kind, d.edges.left, d.edges.right])).toEqual([
      ['ssn', 0, 300],
      ['email', 5, 25],
    ]);
  });
});
