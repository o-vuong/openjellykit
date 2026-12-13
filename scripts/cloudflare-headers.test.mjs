import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { cloudflarePattern, renderHeaders } from './cloudflare-headers.mjs';

const vercel = JSON.parse(
  readFileSync(path.resolve(import.meta.dirname, '..', 'vercel.json'), 'utf8'),
);

describe('cloudflarePattern', () => {
  it('maps a trailing (.*) to a splat and keeps plain paths', () => {
    expect(cloudflarePattern('/(.*)')).toBe('/*');
    expect(cloudflarePattern('/_next/static/(.*)')).toBe('/_next/static/*');
    expect(cloudflarePattern('/sw.js')).toBe('/sw.js');
  });

  it('refuses regex it cannot translate', () => {
    expect(() => cloudflarePattern('/(a|b)/x')).toThrow();
    expect(() => cloudflarePattern('/files/(.+)')).toThrow();
    expect(() => cloudflarePattern('relative')).toThrow();
  });
});

describe('renderHeaders', () => {
  it('translates every rule in vercel.json', () => {
    const text = renderHeaders(vercel.headers);
    for (const rule of vercel.headers) {
      expect(text).toContain(`${cloudflarePattern(rule.source)}\n`);
      for (const { key, value } of rule.headers) expect(text).toContain(`  ${key}: ${value}\n`);
    }
  });

  it('writes indented header lines under each pattern, blocks separated by a blank line', () => {
    const text = renderHeaders([
      { source: '/(.*)', headers: [{ key: 'X-A', value: '1' }] },
      { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache' }] },
    ]);
    expect(text).toBe('/*\n  X-A: 1\n\n/sw.js\n  Cache-Control: no-cache\n');
  });
});
