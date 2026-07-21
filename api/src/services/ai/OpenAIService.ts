import { openai, OPENAI_MODEL } from '../../config/openai';
import { ApiError } from '../../utils/ApiError';
import { logger } from '../../utils/logger';

export class OpenAIService {
  async chatCompletion(
    systemPrompt: string,
    userPrompt: string,
    options?: { jsonMode?: boolean; maxTokens?: number },
  ): Promise<string> {
    try {
      const response = await openai.chat.completions.create({
        model: OPENAI_MODEL,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        max_tokens: options?.maxTokens ?? 2000,
        ...(options?.jsonMode && { response_format: { type: 'json_object' as const } }),
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new ApiError(500, 'AI returned empty response');
      }
      return content;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      logger.error('OpenAI API error', error);
      throw new ApiError(503, 'Something went wrong! Please try again later.');
    }
  }

  async chatWithHistory(
    systemPrompt: string,
    messages: { role: 'user' | 'assistant'; content: string }[],
    options?: { maxTokens?: number },
  ): Promise<string> {
    try {
      const response = await openai.chat.completions.create({
        model: OPENAI_MODEL,
        messages: [{ role: 'system', content: systemPrompt }, ...messages],
        max_tokens: options?.maxTokens ?? 500,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new ApiError(500, 'AI returned empty response');
      }
      return content;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      logger.error('OpenAI API error', error);
      throw new ApiError(503, 'Something went wrong! Please try again later.');
    }
  }

  parseJsonResponse<T>(content: string): T {
    try {
      return JSON.parse(content) as T;
    } catch {
      throw new ApiError(500, 'Failed to parse AI response');
    }
  }
}

export const openAIService = new OpenAIService();
