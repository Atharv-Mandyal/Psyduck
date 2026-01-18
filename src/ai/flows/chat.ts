'use server';

/**
 * @fileOverview A flow for generating chat responses from an AI character.
 *
 * - generateChatResponse - A function that takes the current chat context and returns a response.
 * - ChatResponseInput - The input type for the generateChatResponse function.
 * - ChatResponseOutput - The return type for the generateChatResponse function.
 * - Message - The type for a single chat message.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const MessageSchema = z.object({
  sender: z.enum(['user', 'bot']),
  text: z.string(),
});
export type Message = z.infer<typeof MessageSchema>;

export const ChatResponseInputSchema = z.object({
  characterName: z.string().describe('The name of the AI character.'),
  characterDescription: z
    .string()
    .describe('The personality description of the AI character.'),
  history: z.array(MessageSchema).describe('The conversation history.'),
  message: z.string().describe('The latest user message.'),
});
export type ChatResponseInput = z.infer<typeof ChatResponseInputSchema>;

const ChatResponseOutputSchema = z.object({
  response: z.string().describe("The AI character's response to the user."),
});
export type ChatResponseOutput = z.infer<typeof ChatResponseOutputSchema>;

export async function generateChatResponse(
  input: ChatResponseInput
): Promise<ChatResponseOutput> {
  return chatFlow(input);
}

const chatFlow = ai.defineFlow(
  {
    name: 'chatFlow',
    inputSchema: ChatResponseInputSchema,
    outputSchema: ChatResponseOutputSchema,
  },
  async (input) => {
    const historyText = input.history
      .map(
        (message) =>
          `${message.sender === 'bot' ? input.characterName : 'User'}: ${
            message.text
          }`
      )
      .join('\n');

    const { output } = await ai.generate({
      prompt: `You are an AI companion named ${input.characterName}. Your personality is: ${input.characterDescription}.

Continue the conversation naturally based on the history. Keep your responses concise and conversational.

<Conversation history>
${historyText}
</Conversation history>

User: ${input.message}
${input.characterName}:`,
      output: {
        schema: ChatResponseOutputSchema,
      },
    });

    return output!;
  }
);
