/**
 * Policy-document engine: the shared core of pages a website publishes about itself (privacy
 * policy, terms of service, cookie policy, refund policy). A policy is a title, an effective
 * date and numbered sections of paragraphs and bullet lists; the engine writes it as Markdown,
 * plain text and a complete HTML page with every value escaped.
 *
 * A tool supplies the wording and decides which sections appear.
 */
import { code } from '@/lib/strings';
import { s } from './strings';

export type PolicyBlock = { kind: 'p'; text: string } | { kind: 'list'; items: string[] };
export type PolicySection = { heading: string; blocks: PolicyBlock[] };
export type Policy = { title: string; effective: string; sections: PolicySection[] };
/** A policy and what the person should check before publishing it. */
export type PolicyResult = { policy: Policy; warnings: string[] };

export const paragraph = (text: string): PolicyBlock => ({ kind: 'p', text });
export const bullets = (items: string[]): PolicyBlock => ({ kind: 'list', items });

/** A date as it is written in a policy: 5 December 2026. */
export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

/** "Effective date: 5 December 2026", from what was typed, or from today when nothing was. */
export function effectiveLine(typed: string, today: Date): string {
  return s.effective(typed.trim() || formatDate(today));
}

export function isEmail(value: string): boolean {
  return /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/u.test(value);
}

/** A warning for an email address that does not look like one, or nothing. */
export function emailWarnings(email: string): string[] {
  const value = email.trim();
  return value !== '' && !isEmail(value) ? [s.badEmail(value)] : [];
}

/** Lines of a free-text box, trimmed, bullets and blank ones dropped, at most `max`. */
export function listLines(text: string, max = 50): string[] {
  return text
    .split(/\r\n|\r|\n/u)
    .map((line) => line.trim().replace(/^[-*•]\s*/u, ''))
    .filter((line) => line.length > 0)
    .slice(0, max);
}

/** Escapes characters Markdown would read as formatting. */
export function escapeMarkdown(text: string): string {
  return text.replace(/[\\`*_[\]<>#|~]/gu, (char) => `\\${char}`);
}

export function toMarkdown(policy: Policy): string {
  const out = [
    code`# ${escapeMarkdown(policy.title)}`,
    code`_${escapeMarkdown(policy.effective)}_`,
  ];
  policy.sections.forEach((section, index) => {
    out.push(code`## ${index + 1}. ${escapeMarkdown(section.heading)}`);
    for (const block of section.blocks) {
      if (block.kind === 'p') out.push(escapeMarkdown(block.text));
      else out.push(block.items.map((item) => code`- ${escapeMarkdown(item)}`).join('\n'));
    }
  });
  return `${out.join('\n\n')}\n`;
}

export function toPlainText(policy: Policy): string {
  const out = [policy.title.toUpperCase(), policy.effective];
  policy.sections.forEach((section, index) => {
    out.push(code`${index + 1}. ${section.heading}`);
    for (const block of section.blocks) {
      if (block.kind === 'p') out.push(block.text);
      else out.push(block.items.map((item) => code`- ${item}`).join('\n'));
    }
  });
  return `${out.join('\n\n')}\n`;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** A complete, unstyled HTML page holding the policy, every value escaped. */
export function toHtmlDocument(policy: Policy): string {
  const body: string[] = [
    code`<h1>${escapeHtml(policy.title)}</h1>`,
    code`<p><em>${escapeHtml(policy.effective)}</em></p>`,
  ];
  policy.sections.forEach((section, index) => {
    body.push(code`<h2>${index + 1}. ${escapeHtml(section.heading)}</h2>`);
    for (const block of section.blocks) {
      if (block.kind === 'p') body.push(code`<p>${escapeHtml(block.text)}</p>`);
      else
        body.push(
          code`<ul>${block.items.map((item) => code`<li>${escapeHtml(item)}</li>`).join('')}</ul>`,
        );
    }
  });
  return [
    code`<!doctype html>`,
    code`<html lang="en">`,
    code`<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(policy.title)}</title></head>`,
    code`<body>`,
    ...body,
    code`</body>`,
    code`</html>`,
    '',
  ].join('\n');
}
