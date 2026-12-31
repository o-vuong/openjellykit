import { code } from '@/lib/strings';

/**
 * A signature is built once as a small tree of elements with inline styles, then written out two
 * ways: as HTML for mail clients (`toHtml`) and as React elements for the preview (in
 * SignatureView.tsx). Both read the same tree, so the preview cannot drift from what is copied.
 */
export type SigTag = 'table' | 'tbody' | 'tr' | 'td' | 'a' | 'span' | 'img' | 'br';
export type SigStyle = Readonly<Record<string, string>>;
export type SigChild = SigNode | string;
export type SigNode = {
  tag: SigTag;
  style?: SigStyle;
  attrs?: Readonly<Record<string, string>>;
  children?: readonly SigChild[];
  /** What a picture is, for the preview's placeholder. Not written to the HTML. */
  picture?: 'photo' | 'logo' | 'banner' | 'signature';
};

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function styleText(style: SigStyle): string {
  return Object.entries(style)
    .map(([property, value]) => `${property}:${value}`)
    .join(';');
}

/** The signature as an HTML fragment with inline styles, every value escaped. */
export function toHtml(node: SigChild): string {
  if (typeof node === 'string') return escapeHtml(node);
  const attributes = Object.entries(node.attrs ?? {}).map(
    ([key, value]) => code` ${key}="${escapeHtml(value)}"`,
  );
  if (node.style && Object.keys(node.style).length > 0)
    attributes.push(code` style="${escapeHtml(styleText(node.style))}"`);
  const open = `<${node.tag}${attributes.join('')}>`;
  if (node.tag === 'br' || node.tag === 'img') return open;
  return `${open}${(node.children ?? []).map(toHtml).join('')}</${node.tag}>`;
}
