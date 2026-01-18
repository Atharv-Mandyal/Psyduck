'use server';

/**
 * @fileOverview Customizes the AI chatbot's personality and behavior based on user profile data.
 *
 * - customizeChatbot - A function that customizes the chatbot.
 * - CustomizeChatbotInput - The input type for the customizeChatbot function.
 * - CustomizeChatbotOutput - The return type for the customizeChatbot function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CustomizeChatbotInputSchema = z.object({
  age: z.number().describe('The user\'s age.'),
  gender: z.string().describe('The user\'s gender.'),
  interests: z.string().describe('The user\'s interests.'),
});
export type CustomizeChatbotInput = z.infer<typeof CustomizeChatbotInputSchema>;

const CustomizeChatbotOutputSchema = z.object({
  personalityTraits: z
    .string()    
    .describe('The customized personality traits of the chatbot.'),
  behavioralTraits: z
    .string()
    .describe('The customized behavioral traits of the chatbot.'),
});
export type CustomizeChatbotOutput = z.infer<typeof CustomizeChatbotOutputSchema>;

export async function customizeChatbot(input: CustomizeChatbotInput): Promise<CustomizeChatbotOutput> {
  return customizeChatbotFlow(input);
}

const prompt = ai.definePrompt({
  name: 'customizeChatbotPrompt',
  input: {schema: CustomizeChatbotInputSchema},
  output: {schema: CustomizeChatbotOutputSchema},
  prompt: `You are an AI chatbot personality customizer. You will generate personality and behavior traits for an AI chatbot based on the user's profile data.

User Profile Data:
Age: {{{age}}}
Gender: {{{gender}}}
Interests: {{{interests}}}

Instructions:
1. Analyze the user's profile data, infer their personality preferences, and generate a set of personality traits that align with those preferences.
2. Generate behavior traits for the chatbot that will make it more helpful and relevant to the user's specific needs.
3. Return the personality and behavior traits in a structured format.

Output Format:
{
  "personalityTraits": "[list of personality traits]",
  "behavioralTraits": "[list of behavior traits]"
}`,    
});

const customizeChatbotFlow = ai.defineFlow(
  {
    name: 'customizeChatbotFlow',
    inputSchema: CustomizeChatbotInputSchema,
    outputSchema: CustomizeChatbotOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
