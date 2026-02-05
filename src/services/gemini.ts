import { GoogleGenerativeAI } from '@google/generative-ai';
import Constants from 'expo-constants';

const API_KEY =
  Constants.expoConfig?.extra?.geminiApiKey ||
  process.env.GEMINI_API_KEY ||
  process.env.EXPO_PUBLIC_GEMINI_API_KEY;

if (!API_KEY) {
  console.warn(
    '[Gemini] API key not found. Set GEMINI_API_KEY in .env file. AI features will not work.',
  );
}

const genAI = API_KEY ? new GoogleGenerativeAI(API_KEY) : null;

export async function generateAIResponse(
  userMessage: string,
  portfolioContext?: string,
): Promise<string> {
  if (!genAI) {
    throw new Error('Gemini API key not configured');
  }

  const systemPrompt = `You are CoinSight AI, a helpful cryptocurrency portfolio analysis assistant. 
You provide clear, actionable insights about portfolio allocation, risk management, and rebalancing strategies.
Keep responses concise (2-3 sentences) and focused on practical advice.`;

  const contextPrompt = portfolioContext
    ? `User's portfolio context: ${portfolioContext}\n\nUser question: ${userMessage}`
    : `User question: ${userMessage}`;

  const prompt = `${systemPrompt}\n\n${contextPrompt}`;

  const model = genAI.getGenerativeModel({ model: 'gemini-3-flash-preview' });
  const result = await model.generateContent(prompt);
  const response = await result.response;
  return response.text();
}
