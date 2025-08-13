// This is an AI-powered accessibility checker for color palettes.
//
// - checkPaletteAccessibility - A function that checks the accessibility of a color palette.
// - CheckPaletteAccessibilityInput - The input type for the checkPaletteAccessibility function.
// - CheckPaletteAccessibilityOutput - The return type for the checkPaletteAccessibility function.

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CheckPaletteAccessibilityInputSchema = z.object({
  colors: z
    .array(z.string().regex(/^#[0-9A-Fa-f]{6}$/))
    .describe('An array of hex color codes (e.g., #FFFFFF).'),
});
export type CheckPaletteAccessibilityInput = z.infer<
  typeof CheckPaletteAccessibilityInputSchema
>;

const CheckPaletteAccessibilityOutputSchema = z.object({
  accessibilityReport: z.string().describe('A detailed report on the accessibility of the color palette, including contrast ratios and suggestions for improvement.'),
});
export type CheckPaletteAccessibilityOutput = z.infer<
  typeof CheckPaletteAccessibilityOutputSchema
>;

export async function checkPaletteAccessibility(
  input: CheckPaletteAccessibilityInput
): Promise<CheckPaletteAccessibilityOutput> {
  return checkPaletteAccessibilityFlow(input);
}

const prompt = ai.definePrompt({
  name: 'checkPaletteAccessibilityPrompt',
  input: {schema: CheckPaletteAccessibilityInputSchema},
  output: {schema: CheckPaletteAccessibilityOutputSchema},
  prompt: `You are an accessibility expert specializing in color palettes.

You will receive a list of hex color codes and provide a detailed report on the accessibility of the color palette.

This report should include contrast ratios between colors and suggestions for improvement, ensuring the designs are usable by everyone, especially those with visual impairments.

Colors: {{{colors}}}

Provide a comprehensive accessibility report:
`, // Changed tone to comprehensive.
});

const checkPaletteAccessibilityFlow = ai.defineFlow(
  {
    name: 'checkPaletteAccessibilityFlow',
    inputSchema: CheckPaletteAccessibilityInputSchema,
    outputSchema: CheckPaletteAccessibilityOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
