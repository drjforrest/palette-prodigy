'use server';

import { generatePalette, GeneratePaletteInput } from '@/ai/flows/generate-palette';
import { checkPaletteAccessibility, CheckPaletteAccessibilityInput } from '@/ai/flows/check-accessibility';

export async function generatePaletteAction(input: GeneratePaletteInput) {
  try {
    const result = await generatePalette(input);
    return { success: true, data: result };
  } catch (error) {
    console.error('AI Error:', error);
    return { success: false, error: 'Failed to generate palette. The AI may be unavailable.' };
  }
}

export async function checkAccessibilityAction(input: CheckPaletteAccessibilityInput) {
  try {
    const result = await checkPaletteAccessibility(input);
    return { success: true, data: result };
  } catch (error) {
    console.error('AI Error:', error);
    return { success: false, error: 'Failed to check accessibility. The AI may be unavailable.' };
  }
}
