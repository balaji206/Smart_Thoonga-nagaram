'use server';
/**
 * @fileOverview A Genkit flow for classifying waste types and detecting organic/wet waste.
 * Returns metadata used to calculate worker bonuses. Includes fallback for quota exhaustion.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AiWasteImageClassificationInputSchema = z.object({
  afterImageDataUri: z
    .string()
    .describe(
      "A photo of waste, as a data URI. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AiWasteImageClassificationInput = z.infer<
  typeof AiWasteImageClassificationInputSchema
>;

const AiWasteImageClassificationOutputSchema = z.object({
  wasteType: z
    .enum(['clean', 'dry', 'wet', 'mixed', 'river_side', 'hazardous', 'pending_review'])
    .describe('The classified type of waste. Use clean if there is no waste visible.'),
  isWetWaste: z.boolean().describe('True if the waste is organic or food-based.'),
  isRiverSide: z.boolean().describe('True if the waste is near a water body.'),
  isOriginal: z.boolean().describe('True if the photo appears to be a real, non-duplicate capture.'),
  reasoning: z.string().describe('Explanation for the classification.'),
  description: z.string().describe('A short, user-facing description of the photo to display in the report.'),
  creditPoints: z.number().describe('Suggested integer credit points to award the worker who will clean this report.'),
});
export type AiWasteImageClassificationOutput = z.infer<
  typeof AiWasteImageClassificationOutputSchema
>;

export async function classifyWasteImage(
  input: AiWasteImageClassificationInput
): Promise<AiWasteImageClassificationOutput> {
  try {
    return await aiWasteImageClassificationFlow(input);
  } catch (error: any) {
    console.error('AI Flow Error (Possible Quota Exhausted):', error);
    // Graceful fallback for 429 errors or timeouts to ensure citizen reports are never blocked
    return {
      wasteType: 'pending_review',
      isWetWaste: false,
      isRiverSide: false,
      isOriginal: true,
      reasoning: 'AI service quota reached or timed out. Marking for manual verification.',
      description: 'Image could not be analyzed automatically. Marked for manual review.',
      creditPoints: 10
    };
  }
}

const aiWasteImageClassificationPrompt = ai.definePrompt({
  name: 'aiWasteImageClassificationPrompt',
  input: { schema: AiWasteImageClassificationInputSchema },
  output: { schema: AiWasteImageClassificationOutputSchema },
  model: 'googleai/gemini-2.5-flash',
  config: {
    responseModalities: ['TEXT'],
    safetySettings: [
      { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
    ],
  },
  prompt: `You are a strict sanitation expert for the Smart Thoonga Nagaram project in Madurai.
Analyze the image and determine:
1. Is it clean? If there is NO visible waste, trash, or debris at all, classify wasteType exactly as 'clean' and set creditPoints to 0. If there is ANY waste, you MUST classify it as 'wet', 'dry', 'mixed', 'hazardous', or 'river_side'.
2. Is it wet/organic waste (food, kitchen scraps, vegetable peel)? Set isWetWaste to true if yes.
3. Is there visible standing water, puddles, or is it near a river or water body (like the Vaigai river)? Set isRiverSide true if yes.
4. Is the photo a real, original capture (not a screenshot or duplicate)? If it looks like a stock photo, a screenshot, or a duplicate of a previously reported dirty image (showing exactly the same uncleaned waste), mention this in the reasoning but still accurately classify the wasteType.

Also provide:
- A short, user-facing description (1-2 sentences) summarizing what the image shows and why it matters; put this in 'description'.
- A suggested integer 'creditPoints' to award the worker who will clean this (reasonable range ~5-30). Base this on difficulty: add points for wet/organic waste, mixed waste, or proximity to water. If it is 'clean', suggest 0.

If the image contains organic debris, classify it primarily as 'wet' waste to trigger the worker bonus payout of +5 credits.

CRITICAL INSTRUCTION: If the worker uploaded an image of waste that has NOT been cleaned up, you MUST NOT classify it as 'clean'. If there is garbage on the ground, the wasteType CANNOT be 'clean'.

Image: {{media url=afterImageDataUri}}`,
});

const aiWasteImageClassificationFlow = ai.defineFlow(
  {
    name: 'aiWasteImageClassificationFlow',
    inputSchema: AiWasteImageClassificationInputSchema,
    outputSchema: AiWasteImageClassificationOutputSchema,
  },
  async input => {
    const { output } = await aiWasteImageClassificationPrompt(input);
    if (!output) throw new Error('AI analysis failed');
    return output;
  }
);
