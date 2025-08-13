export const generateRandomHexColor = (): string => {
  return `#${Math.floor(Math.random() * 16777215)
    .toString(16)
    .padStart(6, '0')
    .toUpperCase()}`;
};

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (c: number) => `0${Math.round(c).toString(16)}`.slice(-2);
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

export function generateShades(hex: string, count: number = 6): string[] {
  const rgb = hexToRgb(hex);
  if (!rgb) return [];
  const shades: string[] = [];
  for (let i = 0; i < count; i++) {
    const factor = (i + 1) * (1 / (count + 1));
    const r = rgb.r * (1 - factor);
    const g = rgb.g * (1 - factor);
    const b = rgb.b * (1 - factor);
    shades.push(rgbToHex(r, g, b));
  }
  return shades;
}

export function generateTints(hex: string, count: number = 6): string[] {
  const rgb = hexToRgb(hex);
  if (!rgb) return [];
  const tints: string[] = [];
  for (let i = 0; i < count; i++) {
    const factor = (i + 1) * (1 / (count + 1));
    const r = rgb.r + (255 - rgb.r) * factor;
    const g = rgb.g + (255 - rgb.g) * factor;
    const b = rgb.b + (255 - rgb.b) * factor;
    tints.push(rgbToHex(r, g, b));
  }
  return tints;
}

export function getTextColorForBackground(hex: string): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return '#000000';
  const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  return luminance > 0.5 ? '#111827' : '#F9FAFB'; // Using tailwind gray-900 and gray-50
}
