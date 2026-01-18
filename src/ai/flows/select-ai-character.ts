'use server';

/**
 * @fileOverview An AI character selection flow.
 *
 * - selectAICharacter - A function that selects an AI character based on user needs.
 * - SelectAICharacterInput - The input type for the selectAICharacter function.
 * - SelectAICharacterOutput - The return type for the selectAICharacter function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SelectAICharacterInputSchema = z.object({
  needs: z
    .string()
    .describe('The user specified need for the AI character, such as support, guidance, or companionship.'),
  availablePersonalities: z
    .array(z.string())
    .describe('The available AI chatbot personalities.'),
});
export type SelectAICharacterInput = z.infer<typeof SelectAICharacterInputSchema>;

const SelectAICharacterOutputSchema = z.object({
  selectedPersonality: z
    .string()
    .describe('The personality of the AI chatbot that best fits the user specified need.'),
  reasoning: z
    .string()
    .describe('The reasoning behind selecting the personality.'),
});
export type SelectAICharacterOutput = z.infer<typeof SelectAICharacterOutputSchema>;

export async function selectAICharacter(input: SelectAICharacterInput): Promise<SelectAICharacterOutput> {
  return selectAICharacterFlow(input);
}

const prompt = ai.definePrompt({
  name: 'selectAICharacterPrompt',
  input: {schema: SelectAICharacterInputSchema},
  output: {schema: SelectAICharacterOutputSchema},
  prompt: `Given the user's needs and available AI chatbot personalities, select the best personality to fit the user's needs.

User Needs: {{{needs}}}

Available Personalities: {{#each availablePersonalities}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}

Reason your choice step by step.

Return the selected personality and your reasoning.

Ensure that the selected personality is from the list of available personalities.

{{#if availablePersonalities}}
  {
    "selectedPersonality": "",
    "reasoning": ""
  }
{{else}}
  {
    "selectedPersonality": "",
    "reasoning": "No personalities available."
  }
{{/if}}
`,
});

const selectAICharacterFlow = ai.defineFlow(
  {
    name: 'selectAICharacterFlow',
    inputSchema: SelectAICharacterInputSchema,
    outputSchema: SelectAICharacterOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
