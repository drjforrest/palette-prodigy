'use server';
/**
 * @fileOverview Generates a color palette based on mood and use case.
 *
 * - generatePalette - A function that generates a color palette based on mood and use case.
 * - GeneratePaletteInput - The input type for the generatePalette function.
 * - GeneratePaletteOutput - The return type for the generatePalette function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePaletteInputSchema = z.object({
  mood: z.string().describe('The desired mood of the color palette (e.g., energetic, calm).'),
  useCase: z.string().describe('The intended use case for the color palette (e.g., website, mobile app).'),
  numberOfColors: z.number().min(3).max(12).default(5).describe('The number of colors to generate in the palette.'),
});
export type GeneratePaletteInput = z.infer<typeof GeneratePaletteInputSchema>;

const GeneratePaletteOutputSchema = z.object({
  colors: z.array(z.string().regex(/^#[0-9A-Fa-f]{6}$/)).describe('An array of hexadecimal color codes.'),
  description: z.string().describe('A description of the palette, including its mood and use case suitability.'),
});
export type GeneratePaletteOutput = z.infer<typeof GeneratePaletteOutputSchema>;

export async function generatePalette(input: GeneratePaletteInput): Promise<GeneratePaletteOutput> {
  return generatePaletteFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generatePalettePrompt',
  input: {schema: GeneratePaletteInputSchema},
  output: {schema: GeneratePaletteOutputSchema},
  prompt: `You are a color palette expert. Generate a color palette with {{numberOfColors}} colors suitable for a {{useCase}} with a {{mood}} mood.\n\nReturn a JSON object with an array of hexadecimal color codes (6-digit format, e.g., #FF0000) and a description of the palette and its suitability for the specified mood and use case.\nEnsure that the colors are visually harmonious and complement each other. The colors should be appropriate for UI design.\n\nOutput format:{
  "colors": ["#RRGGBB", "#RRGGBB", ...],
  "description": "A color palette that evokes a {{mood}} mood and is suitable for a {{useCase}}."
}`, 
});

const generatePaletteFlow = ai.defineFlow(
  {
    name: 'generatePaletteFlow',
    inputSchema: GeneratePaletteInputSchema,
    outputSchema: GeneratePaletteOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
