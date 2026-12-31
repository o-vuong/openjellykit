import { defineStrings } from '@/lib/strings';

/** Every word this tool shows. Use them as s.<key>; lint rejects text written anywhere else. */
export const s = defineStrings('image/image-dpi-changer', {
  dpi: 'Resolution',
  dpiHelp: 'Pixels per inch to record. 300 is usual for print, 72 or 96 for screens.',
  dpiUnit: 'DPI',
  action: 'Set DPI',
  reading: 'Reading',
  dropImagesHere: 'Drop JPEG or PNG images here',
  notSupported: 'This tool changes the DPI of JPEG and PNG files only.',
  current: (dpi: string) => `Now ${dpi} DPI`,
  currentAspect: (x: string, y: string) => `Now ${x} × ${y} DPI`,
  currentNone: 'No DPI recorded',
});
