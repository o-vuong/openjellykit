#!/usr/bin/env node
/**
 * Writes out/_headers for a Cloudflare Workers static-assets deploy, from the
 * header rules in vercel.json. vercel.json stays the one source of truth for the
 * response headers; this only translates it into the `_headers` file format
 * Cloudflare reads from the assets directory.
 *
 * Vercel sources here are a path, optionally ending in `(.*)`. Cloudflare
 * patterns use `*` for the same splat, so `/(.*)` becomes `/*` and
 * `/_next/static/(.*)` becomes `/_next/static/*`. Any other regex syntax is
 * refused rather than guessed at.
 *
 * Usage: node scripts/cloudflare-headers.mjs [--dir out]
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** The Cloudflare `_headers` pattern for a vercel.json `source`. Throws on regex it cannot map. */
export function cloudflarePattern(source) {
  const pattern = source.endsWith('(.*)') ? `${source.slice(0, -'(.*)'.length)}*` : source;
  if (!pattern.startsWith('/') || /[()[\]{}|+?^$\\]/.test(pattern)) {
    throw new Error(`vercel.json source ${JSON.stringify(source)} has no _headers equivalent`);
  }
  return pattern;
}

/** The text of a `_headers` file for the `headers` array of vercel.json. */
export function renderHeaders(rules) {
  const blocks = rules.map((rule) => {
    const lines = rule.headers.map(({ key, value }) => {
      if (/[\r\n]/.test(value)) throw new Error(`header ${key} spans more than one line`);
      return `  ${key}: ${value}`;
    });
    return [cloudflarePattern(rule.source), ...lines].join('\n');
  });
  return `${blocks.join('\n\n')}\n`;
}

function main(argv) {
  const dirIndex = argv.indexOf('--dir');
  const dir = path.resolve(ROOT, dirIndex >= 0 && argv[dirIndex + 1] ? argv[dirIndex + 1] : 'out');
  if (!existsSync(dir)) {
    console.error(`${path.relative(ROOT, dir)}/ does not exist. Run pnpm build first.`);
    process.exit(1);
  }
  const vercel = JSON.parse(readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
  writeFileSync(path.join(dir, '_headers'), renderHeaders(vercel.headers));
  console.log(
    `Wrote ${path.relative(ROOT, path.join(dir, '_headers'))} (${vercel.headers.length} rules)`,
  );
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main(process.argv.slice(2));
