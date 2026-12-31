import { describe, expect, it } from 'vitest';
import { formatDpi } from './logic';

// Reading and writing the density itself is tested in src/engines/image-density.
describe('formatDpi', () => {
  it('formats DPI for display', () => {
    expect(formatDpi(300)).toBe('300');
    expect(formatDpi(299.996)).toBe('300');
    expect(formatDpi(72.01)).toBe('72.01');
  });
});
