import { createElement, type CSSProperties, type ReactNode } from 'react';
import { code } from '@/lib/strings';
import { s } from './strings';
import type { SigChild, SigStyle } from './tree';

const REACT_ATTRIBUTES: Record<string, string> = {
  cellpadding: 'cellPadding',
  cellspacing: 'cellSpacing',
  bgcolor: 'bgcolor',
  valign: 'vAlign',
};

const PLACEHOLDER = {
  photo: { label: () => s.photoPlaceholder, ratio: '1' },
  logo: { label: () => s.logoPlaceholder, ratio: '3' },
  banner: { label: () => s.bannerPlaceholder, ratio: '4' },
  signature: { label: () => s.signaturePlaceholder, ratio: '3' },
} as const;

function cssObject(style: SigStyle | undefined): CSSProperties {
  const result: Record<string, string> = {};
  for (const [property, value] of Object.entries(style ?? {}))
    result[property.replace(/-([a-z])/gu, (_, letter: string) => letter.toUpperCase())] = value;
  return result;
}

/**
 * Renders the signature tree as React elements; text is escaped by React. `still` leaves the links
 * out, for the small pictures of the templates.
 */
export function renderSignature(node: SigChild, still = false, key = 0): ReactNode {
  if (typeof node === 'string') return node;
  const style = cssObject(node.style);
  if (node.tag === 'img' && node.attrs?.src?.startsWith('data:image/')) {
    // A picture the person chose on this page: it is here already, so it is shown.
    return createElement('img', { ...node.attrs, key, style });
  }
  if (node.tag === 'img') {
    // Images are hosted elsewhere and this page loads nothing from other sites,
    // so the preview shows where the image will sit.
    const { label, ratio } = PLACEHOLDER[node.picture ?? 'photo'];
    return (
      <span
        key={key}
        style={{
          ...style,
          aspectRatio: ratio,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#e4e7eb',
          color: '#52606d',
          fontSize: '11px',
          fontFamily: 'Arial, Helvetica, sans-serif',
        }}
      >
        {label()}
      </span>
    );
  }
  if (node.tag === 'br') return createElement('br', { key });
  const props: Record<string, unknown> = { key, style };
  const isLink = node.tag === 'a';
  if (!(isLink && still)) {
    for (const [name, value] of Object.entries(node.attrs ?? {}))
      props[REACT_ATTRIBUTES[name] ?? name] = value;
  }
  if (isLink && !still) {
    props.target = '_blank';
    props.rel = code`noopener noreferrer`;
  }
  return createElement(
    isLink && still ? 'span' : node.tag,
    props,
    ...(node.children ?? []).map((child, index) => renderSignature(child, still, index)),
  );
}
