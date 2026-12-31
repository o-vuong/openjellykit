export { effectiveDpi, formatOf, readDensity, setDpi } from '@/engines/image-density';

/** "300", "299.99", for a description of the file. */
export function formatDpi(value: number): string {
  return String(Math.round(value * 100) / 100);
}
