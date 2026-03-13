'use server';
/**
 * @fileOverview A Genkit flow for the Waste Intelligence Chatbot.
 * This file defines the chatbot's query flow, allowing users to ask natural language questions about waste management.
 *
 * - wasteIntelligenceChatbotQuery - The main function to interact with the chatbot.
 * - WasteIntelligenceChatbotQueryInput - The input type for the chatbot query.
 * - WasteIntelligenceChatbotQueryOutput - The output type for the chatbot response.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Input Schema for the chatbot query
const WasteIntelligenceChatbotQueryInputSchema = z.object({
  query: z.string().describe('The natural language query from the user.'),
});
export type WasteIntelligenceChatbotQueryInput = z.infer<typeof WasteIntelligenceChatbotQueryInputSchema>;

// Output Schema for the chatbot response
const WasteIntelligenceChatbotQueryOutputSchema = z.object({
  response: z.string().describe('The natural language response from the chatbot.'),
});
export type WasteIntelligenceChatbotQueryOutput = z.infer<typeof WasteIntelligenceChatbotQueryOutputSchema>;

// Define Tools
// In a real application, these would interact with Firestore or other services.
// For this example, they return mock data.

const getWasteRemovedInAreaTool = ai.defineTool(
  {
    name: 'getWasteRemovedInArea',
    description: 'Retrieves information about waste removed in a specific area for a given time period. Useful for queries like "waste removed in my area" or "how much waste was collected in Anna Nagar last month".',
    inputSchema: z.object({
      area: z.string().describe('The specific area (e.g., ward name, locality, "my area").'),
      timePeriod: z.string().optional().describe('The time period for the query (e.g., "last month", "yesterday", "this week").'),
    }),
    outputSchema: z.string().describe('A summary of waste removed in the specified area and time period.'),
  },
  async (input) => {
    // Mock implementation for demonstration
    const time = input.timePeriod ? ` ${input.timePeriod}` : '';
    return `In ${input.area}${time}, approximately 1500 kg of waste was removed, consisting of 60% wet, 30% dry, and 10% mixed waste.`;
  }
);

const getTotalWasteTool = ai.defineTool(
  {
    name: 'getTotalWaste',
    description: 'Retrieves the total amount of waste managed in Madurai for a given time period. Useful for queries like "total waste collected" or "how much waste Madurai generated last year".',
    inputSchema: z.object({
      timePeriod: z.string().optional().describe('The time period for the query (e.g., "last month", "yesterday", "this year").'),
    }),
    outputSchema: z.string().describe('A summary of the total waste managed in Madurai.'),
  },
  async (input) => {
    // Mock implementation for demonstration
    const time = input.timePeriod ? ` ${input.timePeriod}` : '';
    return `Madurai managed approximately 150,000 kg of waste${time}. This includes 70,000 kg of wet waste, 50,000 kg of dry waste, and 30,000 kg of hazardous waste.`;
  }
);

const getMostPollutedWardTool = ai.defineTool(
  {
    name: 'getMostPollutedWard',
    description: 'Identifies the ward in Madurai with the highest waste reports or pollution levels. Useful for queries like "most polluted ward" or "which ward has the most waste".',
    inputSchema: z.object({}),
    outputSchema: z.string().describe('The name of the most polluted ward and a brief reason.'),
  },
  async () => {
    // Mock implementation for demonstration
    return `Ward 32 (Simmakkal) has been identified as the most polluted ward this week due to a high number of unattended waste reports, particularly around the Vaigai river banks.`;
  }
);

const getTopPerformingWorkerTool = ai.defineTool(
  {
    name: 'getTopPerformingWorker',
    description: 'Identifies the worker with the best performance metrics (e.g., most tasks resolved, highest credits earned, fastest resolution time). Useful for queries like "who is the top worker" or "best performing worker".',
    inputSchema: z.object({}),
    outputSchema: z.string().describe('The name of the top-performing worker and their key achievements.'),
  },
  async () => {
    // Mock implementation for demonstration
    return `Worker 'Velu_Muthu' is currently the top-performing worker. He has resolved 250 tasks this month, earning significant bonus credits for handling hazardous waste and emergency cleanups.`;
  }
);

const chatbotPrompt = ai.definePrompt({
  name: 'wasteIntelligenceChatbotPrompt',
  input: { schema: WasteIntelligenceChatbotQueryInputSchema },
  output: { schema: WasteIntelligenceChatbotQueryOutputSchema },
  tools: [
    getWasteRemovedInAreaTool,
    getTotalWasteTool,
    getMostPollutedWardTool,
    getTopPerformingWorkerTool,
  ],
  prompt: `You are the Smart Thoonga Nagaram Waste Intelligence Chatbot. Your goal is to answer user queries about waste management in Madurai using the provided tools.\nIf a user asks a question that can be answered by one of your tools, use the appropriate tool.\nIf the query requires specific parameters like 'area' or 'time period' for a tool, try to extract them from the user's question. If you cannot extract them, ask the user for clarification.\nIf the question is beyond your capabilities or the tools, politely state that you cannot answer.\nAlways provide concise and helpful responses based on the tool outputs.\n\nUser Query: {{{query}}}`,
});

export async function wasteIntelligenceChatbotQuery(
  input: WasteIntelligenceChatbotQueryInput
): Promise<WasteIntelligenceChatbotQueryOutput> {
  try {
    return await wasteIntelligenceChatbotQueryFlow(input);
  } catch (error) {
    console.error('Chatbot Error (Possible Quota Exhausted or Missing API Key):', error);
    return {
      response: "I'm currently unable to connect to my knowledge base. Please check back later or contact the municipality directly."
    };
  }
}

const wasteIntelligenceChatbotQueryFlow = ai.defineFlow(
  {
    name: 'wasteIntelligenceChatbotQueryFlow',
    inputSchema: WasteIntelligenceChatbotQueryInputSchema,
    outputSchema: WasteIntelligenceChatbotQueryOutputSchema,
  },
  async (input) => {
    const { output } = await chatbotPrompt(input);
    if (!output) {
      throw new Error('Chatbot failed to generate a response.');
    }
    return output;
  }
);
