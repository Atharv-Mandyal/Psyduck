'use server';

/**
 * @fileOverview A flow for generating personalized distraction recommendations based on user preferences and assessment results.
 *
 * - `generatePersonalizedDistractionRecommendations` - A function that takes user preferences and assessment results as input and returns personalized distraction recommendations.
 * - `PersonalizedDistractionRecommendationsInput` - The input type for the `generatePersonalizedDistractionRecommendations` function.
 * - `PersonalizedDistractionRecommendationsOutput` - The return type for the `generatePersonalizedDistractionRecommendations` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedDistractionRecommendationsInputSchema = z.object({
  preferences: z
    .string()
    .describe('A description of the user preferences for distractions, hobbies and activities.'),
  assessmentResults: z
    .string()
    .describe('The results of the psychological assessment to evaluate user well-being.'),
});

export type PersonalizedDistractionRecommendationsInput =
  z.infer<typeof PersonalizedDistractionRecommendationsInputSchema>;

const PersonalizedDistractionRecommendationsOutputSchema = z.object({
  recommendations: z
    .string()
    .describe(
      'A list of personalized distractions, hobbies, and activities recommendations.'
    ),
});

export type PersonalizedDistractionRecommendationsOutput =
  z.infer<typeof PersonalizedDistractionRecommendationsOutputSchema>;

export async function generatePersonalizedDistractionRecommendations(
  input: PersonalizedDistractionRecommendationsInput
): Promise<PersonalizedDistractionRecommendationsOutput> {
  return personalizedDistractionRecommendationsFlow(input);
}

const personalizedDistractionRecommendationsPrompt = ai.definePrompt({
  name: 'personalizedDistractionRecommendationsPrompt',
  input: {
    schema: PersonalizedDistractionRecommendationsInputSchema,
  },
  output: {
    schema: PersonalizedDistractionRecommendationsOutputSchema,
  },
  prompt: `You are a helpful assistant designed to provide personalized distraction, hobby, and activity recommendations based on user preferences and psychological assessment results.

  User Preferences: {{{preferences}}}
  Assessment Results: {{{assessmentResults}}}

  Based on the user preferences and assessment results, provide a list of personalized recommendations in the form:

  Recommendations: [recommendation1, recommendation2, recommendation3,...] `,
});

const personalizedDistractionRecommendationsFlow = ai.defineFlow(
  {
    name: 'personalizedDistractionRecommendationsFlow',
    inputSchema: PersonalizedDistractionRecommendationsInputSchema,
    outputSchema: PersonalizedDistractionRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await personalizedDistractionRecommendationsPrompt(input);
    return output!;
  }
);
