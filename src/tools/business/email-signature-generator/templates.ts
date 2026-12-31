/**
 * The signature templates: each arranges the same checked details (`Content`) as a tree of tables.
 *
 * What mail apps allow decides how they are built. Classic Outlook draws HTML with Word: it
 * ignores padding on anything but table cells, rounded corners, and floats, so every space here is
 * a cell's padding, every button and badge is a colored cell, and rounded corners are only ever
 * decoration. Gmail drops style sheets, so all styling is inline. Text cells each repeat the font,
 * because some mail apps do not pass it down into a nested table. Cells holding a picture set no
 * line height: Outlook would crop the picture to it.
 */
import { code } from '@/lib/strings';
import type { LayoutKey } from './layouts';
import type { SigChild, SigNode, SigStyle } from './tree';

export type Contact = { letter: string; word: string; value: string; href: string | null };
export type Social = { label: string; badge: string; href: string };
export type Content = {
  accent: string;
  /** Black or white, whichever reads on the accent. */
  onAccent: string;
  font: string;
  name: string;
  jobTitle: string;
  company: string;
  detail: string;
  contacts: readonly Contact[];
  address: string;
  socials: readonly Social[];
  socialStyle: 'badges' | 'text';
  button: { text: string; href: string } | null;
  note: readonly string[];
  /** Goes where the template has a place for a person's photo. */
  photo: SigNode | null;
  /** Goes where the template has a place for a logo. */
  logo: SigNode | null;
  /** Letters shown where there is no picture; empty for none. */
  initials: string;
  pictureSize: number;
  round: boolean;
  banner: SigNode | null;
  /** A picture of the person's handwriting. It goes above every template, as on a letter. */
  handwriting: SigNode | null;
};

const TEXT = '#1f2933';
const MUTED = '#52606d';
const HAIRLINE = '#cbd2d9';

const BAND_WIDTH = '420';

const br: SigNode = { tag: 'br' };
const span = (style: SigStyle, ...children: SigChild[]): SigNode => ({
  tag: 'span',
  style,
  children,
});

function table(rows: readonly SigNode[], attrs: Record<string, string> = {}, style: SigStyle = {}) {
  return {
    tag: 'table',
    attrs: { cellpadding: '0', cellspacing: '0', border: '0', role: 'presentation', ...attrs },
    style: { 'border-collapse': 'collapse', ...style },
    children: [{ tag: 'tbody', children: rows }],
  } satisfies SigNode;
}

const row = (...cells: SigNode[]): SigNode => ({ tag: 'tr', children: cells });

/** A cell that holds a picture or another table. */
const box = (
  child: SigNode,
  style: SigStyle = {},
  attrs: Record<string, string> = {},
): SigNode => ({
  tag: 'td',
  attrs,
  style: { 'vertical-align': 'top', ...style },
  children: [child],
});

type Item = SigNode | null;

/** Cells one under another, with `gap` pixels between them; missing ones are left out. */
function stack(cells: readonly Item[], gap: number, attrs: Record<string, string> = {}): SigNode {
  const present = cells.filter((cell) => cell !== null);
  return table(
    present.map((cell, index) =>
      row(index === 0 ? cell : { ...cell, style: { 'padding-top': `${gap}px`, ...cell.style } }),
    ),
    attrs,
  );
}

/** Joins lines with line breaks, leaving out missing ones. */
function lines(items: readonly Item[]): SigChild[] {
  return items
    .filter((item) => item !== null)
    .flatMap((item, index) => (index === 0 ? [item] : [br, item]));
}

/** The pieces every template is put together from, in this signature's colors and font. */
function pieces(content: Content) {
  const { accent, onAccent } = content;
  const textCell = (
    children: readonly SigChild[],
    style: SigStyle = {},
    attrs: Record<string, string> = {},
  ): SigNode => ({
    tag: 'td',
    attrs,
    style: {
      'font-family': content.font,
      'font-size': '13px',
      'line-height': '20px',
      color: TEXT,
      'vertical-align': 'top',
      ...style,
    },
    children,
  });
  const cellOf = (items: readonly Item[], style: SigStyle = {}): Item => {
    const children = lines(items);
    return children.length > 0 ? textCell(children, style) : null;
  };

  const link = (href: string, text: string, color: string): SigNode => ({
    tag: 'a',
    attrs: { href },
    style: { color, 'text-decoration': 'none' },
    children: [text],
  });

  const name = (style: SigStyle = {}): Item =>
    content.name
      ? span({ 'font-size': '16px', 'font-weight': 'bold', ...style }, content.name)
      : null;
  const jobTitle = (color = MUTED): Item =>
    content.jobTitle ? span({ color }, content.jobTitle) : null;
  const company = (color = accent): Item =>
    content.company ? span({ color, 'font-weight': 'bold' }, content.company) : null;
  const detail = (color = MUTED): Item =>
    content.detail ? span({ color, 'font-size': '12px' }, content.detail) : null;
  const address = (): Item => (content.address ? span({ color: MUTED }, content.address) : null);

  /** Job title and company on one line. */
  const role = (): Item => {
    const parts = [jobTitle(), company()].filter((part) => part !== null);
    if (parts.length < 2) return parts[0] ?? null;
    return span({}, parts[0]!, span({ color: MUTED }, code` | `), parts[1]!);
  };

  const value = (contact: Contact): SigChild =>
    contact.href ? link(contact.href, contact.value, TEXT) : contact.value;
  /** One contact to a line, each after its letter. */
  const contactLines = (): SigNode[] =>
    content.contacts.map((contact) =>
      span(
        {},
        span({ color: accent, 'font-weight': 'bold' }, code`${contact.letter} `),
        value(contact),
      ),
    );
  /** All contacts in a run. Two phone numbers keep their letters, to tell them apart. */
  const contactRun = (): Item => {
    if (content.contacts.length === 0) return null;
    const phones = content.contacts.filter((contact) => contact.href?.startsWith('tel:')).length;
    return span(
      {},
      ...content.contacts.flatMap((contact, index) => [
        ...(index > 0 ? [span({ color: accent }, code` | `)] : []),
        ...(phones > 1 && contact.href?.startsWith('tel:') ? [code`${contact.letter} `] : []),
        value(contact),
      ]),
    );
  };

  const socials = (options: { inverse?: boolean; align?: string } = {}): Item => {
    if (content.socials.length === 0) return null;
    const fore = options.inverse ? onAccent : accent;
    if (content.socialStyle === 'text') {
      return textCell(
        content.socials.flatMap((social, index) => [
          ...(index > 0 ? [span({ color: options.inverse ? onAccent : MUTED }, code` · `)] : []),
          {
            ...link(social.href, social.label, fore),
            attrs: { href: social.href, title: social.label },
          },
        ]),
        options.align ? { 'text-align': options.align } : {},
      );
    }
    // Each badge is a cell of its own: Outlook ignores padding on links. The empty cells are gaps.
    const cells = content.socials.flatMap((social, index): SigNode[] => [
      ...(index > 0
        ? [{ tag: 'td', attrs: { width: '4' }, style: { width: '4px' } } as const]
        : []),
      {
        tag: 'td',
        attrs: { bgcolor: fore, align: 'center' },
        style: {
          padding: '3px 6px',
          'background-color': fore,
          'border-radius': '4px',
          'font-size': '11px',
          'line-height': '14px',
        },
        children: [
          {
            tag: 'a',
            attrs: { href: social.href, title: social.label },
            style: {
              color: options.inverse ? accent : onAccent,
              'font-family': 'Arial, Helvetica, sans-serif',
              'font-weight': 'bold',
              'text-decoration': 'none',
            },
            children: [social.badge],
          },
        ],
      },
    ]);
    return box(table([row(...cells)], options.align ? { align: options.align } : {}));
  };

  const button = (align?: string): Item =>
    content.button
      ? box(
          table(
            [
              row({
                tag: 'td',
                attrs: { bgcolor: accent, align: 'center' },
                style: {
                  padding: '7px 14px',
                  'background-color': accent,
                  'border-radius': '4px',
                  'font-family': content.font,
                  'font-size': '13px',
                  'line-height': '18px',
                },
                children: [
                  {
                    tag: 'a',
                    attrs: { href: content.button.href },
                    style: { color: onAccent, 'font-weight': 'bold', 'text-decoration': 'none' },
                    children: [content.button.text],
                  },
                ],
              }),
            ],
            align ? { align } : {},
          ),
        )
      : null;

  /** Initials on a block of color: a table, so that it needs no hosted picture. */
  const monogram = (inverse = false): Item => {
    if (!content.initials) return null;
    const size = String(content.pictureSize);
    const back = inverse ? onAccent : accent;
    return table([
      row({
        tag: 'td',
        attrs: { width: size, height: size, align: 'center', valign: 'middle', bgcolor: back },
        style: {
          width: `${size}px`,
          // Without it, a narrow phone squeezes the block to the width of its letters.
          'min-width': `${size}px`,
          height: `${size}px`,
          'background-color': back,
          'border-radius': content.round ? '50%' : '6px',
          color: inverse ? accent : onAccent,
          'font-family': content.font,
          'font-size': `${Math.round(content.pictureSize * 0.36)}px`,
          'font-weight': 'bold',
          'text-align': 'center',
          'vertical-align': 'middle',
        },
        children: [content.initials],
      }),
    ]);
  };

  const divider = { 'border-left': code`2px solid ${accent}`, 'padding-left': '14px' };
  return {
    textCell,
    cellOf,
    name,
    jobTitle,
    company,
    detail,
    address,
    role,
    value,
    contactLines,
    contactRun,
    socials,
    button,
    monogram,
    divider,
  };
}

/** A table of columns, leaving out missing ones; `gap` goes on the right of all but the last. */
function columns(cells: readonly Item[], gap = 14): SigNode {
  const present = cells.filter((cell) => cell !== null);
  return table([
    row(
      ...present.map((cell, index) =>
        index === present.length - 1
          ? cell
          : { ...cell, style: { ...cell.style, 'padding-right': `${gap}px` } },
      ),
    ),
  ]);
}

const TEMPLATES: Record<LayoutKey, (content: Content) => SigNode> = {
  /** A picture, an upright line, everything else. */
  side(content) {
    const p = pieces(content);
    const picture = content.photo ?? p.monogram();
    const text = stack(
      [
        p.cellOf([p.name(), p.role(), p.detail(), ...p.contactLines(), p.address()]),
        p.socials(),
        p.button(),
        content.logo && box(content.logo),
      ],
      8,
    );
    return columns([picture && box(picture), box(text, picture ? p.divider : {})]);
  },

  /** Who on the left, how to reach them on the right. */
  columns(content) {
    const p = pieces(content);
    const picture = content.photo ?? p.monogram();
    const who = stack(
      [
        p.cellOf([p.name(), p.jobTitle(), p.company(), p.detail()]),
        p.socials(),
        content.logo && box(content.logo),
      ],
      8,
    );
    const reach = [p.cellOf([...p.contactLines(), p.address()]), p.button()];
    return columns([
      picture && box(picture),
      box(who),
      reach.some((cell) => cell !== null) ? box(stack(reach, 8), p.divider) : null,
    ]);
  },

  /** A name in capitals, with the logo across a line on the right. */
  corporate(content) {
    const p = pieces(content);
    const mark = content.logo ?? p.monogram();
    const text = stack(
      [
        p.cellOf([
          p.name({ color: content.accent, 'text-transform': 'uppercase', 'letter-spacing': '1px' }),
          p.jobTitle(TEXT),
        ]),
        p.cellOf([p.company(TEXT), p.detail(), ...p.contactLines(), p.address()]),
        p.button(),
      ],
      8,
    );
    const side = [mark && box(mark), p.socials()];
    return columns([
      box(text),
      side.some((cell) => cell !== null)
        ? box(stack(side, 10), {
            'border-left': code`1px solid ${HAIRLINE}`,
            'padding-left': '14px',
            'vertical-align': 'middle',
          })
        : null,
    ]);
  },

  /** Photo, details and logo side by side, with the links on a line of their own below. */
  dual(content) {
    const p = pieces(content);
    const picture = content.photo ?? p.monogram();
    const top = columns(
      [
        picture && box(picture),
        p.cellOf([
          p.name(),
          p.jobTitle(),
          p.company(),
          p.detail(),
          ...p.contactLines(),
          p.address(),
        ]),
        content.logo && box(content.logo, { 'vertical-align': 'middle' }),
      ],
      18,
    );
    const links = columns([p.socials(), p.button()]);
    const hasLinks = content.socials.length > 0 || content.button !== null;
    return stack(
      [
        box(top, { 'padding-bottom': '10px' }),
        hasLinks
          ? box(links, { 'border-top': code`1px solid ${HAIRLINE}`, 'padding-top': '10px' })
          : null,
      ],
      0,
    );
  },

  /** A panel of color down the left, holding the picture and the links. */
  panel(content) {
    const p = pieces(content);
    const picture = content.photo ?? p.monogram(true);
    const side = [picture && box(picture), p.socials({ inverse: true, align: 'center' })];
    const text = stack(
      [
        p.cellOf([p.name({ 'font-size': '18px' }), p.jobTitle(), p.company(), p.detail()]),
        p.cellOf([...p.contactLines(), p.address()]),
        p.button(),
        content.logo && box(content.logo),
      ],
      8,
    );
    return table([
      row(
        ...(side.some((cell) => cell !== null)
          ? [
              box(
                stack(side, 10, { align: 'center' }),
                { padding: '14px', 'background-color': content.accent, 'vertical-align': 'middle' },
                { bgcolor: content.accent, align: 'center' },
              ),
            ]
          : []),
        box(text, {
          padding: '10px 18px',
          border: code`1px solid ${HAIRLINE}`,
          'vertical-align': 'middle',
        }),
      ),
    ]);
  },

  /** The name on a band of color, with the details in a bordered card below. */
  band(content) {
    const p = pieces(content);
    const { onAccent } = content;
    const picture = content.photo ?? p.monogram(true);
    const head = columns([
      picture && box(picture),
      p.cellOf(
        [
          p.name({ 'font-size': '18px', color: onAccent }),
          p.jobTitle(onAccent),
          p.company(onAccent),
          p.detail(onAccent),
        ],
        { 'vertical-align': 'middle' },
      ),
    ]);
    const body = [
      p.cellOf([...p.contactLines(), p.address()]),
      p.socials(),
      p.button(),
      content.logo && box(content.logo),
    ];
    const card = table(
      [
        row(
          box(
            head,
            { padding: '12px 16px', 'background-color': content.accent },
            { bgcolor: content.accent },
          ),
        ),
        ...(body.some((cell) => cell !== null)
          ? [
              row(
                box(stack(body, 10), {
                  padding: '12px 16px',
                  border: code`1px solid ${HAIRLINE}`,
                }),
              ),
            ]
          : []),
      ],
      { width: BAND_WIDTH },
      { width: code`${BAND_WIDTH}px` },
    );
    return card;
  },

  /** Everything down the middle. */
  centered(content) {
    const p = pieces(content);
    const picture = content.photo ?? p.monogram();
    const middle = { 'text-align': 'center' };
    const center = (cell: Item): Item =>
      cell && { ...cell, attrs: { ...cell.attrs, align: 'center' } };
    // A picture is a block, so an automatic margin centers it; Outlook reads the cell's align.
    const centeredPicture = (image: SigNode | null): Item =>
      image &&
      box(
        image.tag === 'img'
          ? { ...image, style: { ...image.style, margin: '0 auto' } }
          : { ...image, attrs: { ...image.attrs, align: 'center' } },
      );
    const reach = p.cellOf([p.contactRun(), p.address()], {
      ...middle,
      'border-top': code`1px solid ${content.accent}`,
      'padding-top': '8px',
    });
    return stack(
      [
        center(centeredPicture(picture)),
        center(
          p.cellOf([p.name({ 'font-size': '18px' }), p.role(), p.detail()], {
            ...middle,
            'padding-bottom': '8px',
          }),
        ),
        center(reach),
        center(p.socials({ align: 'center' })),
        center(p.button('center')),
        center(centeredPicture(content.logo)),
      ],
      10,
    );
  },

  /** One column, picture first: the safest shape on a narrow phone. */
  stacked(content) {
    const p = pieces(content);
    const picture = content.photo ?? p.monogram();
    return stack(
      [
        picture && box(picture),
        p.cellOf([p.name(), p.role(), p.detail(), ...p.contactLines(), p.address()]),
        p.socials(),
        p.button(),
        content.logo && box(content.logo),
      ],
      10,
    );
  },

  /** A large name over a full-width line, with the contacts in a run below it. */
  rule(content) {
    const p = pieces(content);
    return stack(
      [
        p.cellOf(
          [
            p.name({ 'font-size': '22px', 'line-height': '28px', 'font-weight': 'normal' }),
            p.role(),
            p.detail(),
          ],
          { 'padding-bottom': '8px' },
        ),
        p.cellOf([p.contactRun(), p.address()], {
          'border-top': code`2px solid ${content.accent}`,
          'padding-top': '8px',
        }),
        p.socials(),
        p.button(),
        content.logo && box(content.logo),
      ],
      10,
    );
  },

  /** A logo over a small table, each detail beside its name written out. */
  details(content) {
    const p = pieces(content);
    const label = (word: string) =>
      p.textCell([word], { color: MUTED, 'padding-right': '16px', 'white-space': 'nowrap' });
    const entries = content.contacts.map((contact) =>
      row(label(contact.word), p.textCell([p.value(contact)])),
    );
    return stack(
      [
        content.logo && box(content.logo),
        p.cellOf([p.name(), p.jobTitle(), p.company(), p.detail()], {
          'padding-bottom': entries.length > 0 ? '8px' : '0',
        }),
        entries.length > 0
          ? box(table(entries), {
              'border-top': code`1px solid ${HAIRLINE}`,
              'padding-top': '8px',
            })
          : null,
        p.cellOf([p.address()]),
        p.socials(),
        p.button(),
      ],
      8,
    );
  },

  /** Words only: nothing for a mail app to block. */
  text(content) {
    const p = pieces({ ...content, socialStyle: 'text' });
    return stack(
      [
        p.cellOf([
          p.name({ 'font-size': '14px' }),
          p.role(),
          p.detail(),
          p.contactRun(),
          p.address(),
        ]),
        p.socials(),
        content.button &&
          p.textCell([
            {
              tag: 'a',
              attrs: { href: content.button.href },
              style: { color: content.accent, 'font-weight': 'bold' },
              children: [content.button.text],
            },
          ]),
      ],
      4,
    );
  },
};

/** The whole signature: the template, then the banner and the closing note common to them all. */
export function arrange(layout: LayoutKey, content: Content): SigNode {
  const p = pieces(content);
  return stack(
    [
      content.handwriting &&
        box(content.handwriting, {}, layout === 'centered' ? { align: 'center' } : {}),
      box(TEMPLATES[layout](content)),
      content.banner && box(content.banner),
      content.note.length > 0
        ? p.textCell(
            content.note.flatMap((line, index) => (index > 0 ? [br, line] : [line])),
            { color: MUTED, 'font-size': '11px', 'line-height': '16px' },
          )
        : null,
    ],
    12,
  );
}
