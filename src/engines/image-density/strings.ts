import { defineStrings } from '@/lib/strings';

export const s = defineStrings('engines/image-density', {
  notSupported: 'Only JPEG and PNG files can have their DPI changed.',
  damagedJpeg: 'This JPEG file is damaged: its header blocks do not add up.',
  damagedPng: 'This PNG file is damaged: its chunks do not add up.',
  noImageData: 'This PNG file has no image data.',
  outOfRange: (min: number, max: number) => `Choose a DPI from ${min} to ${max}.`,
});
