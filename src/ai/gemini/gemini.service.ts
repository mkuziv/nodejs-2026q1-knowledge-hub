import { Injectable, ServiceUnavailableException } from '@nestjs/common';

import { GoogleGenAI } from '@google/genai';

@Injectable()
export class GeminiService {
  private readonly ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
  });

  private readonly model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';

  private readonly embeddingModel =
    process.env.GEMINI_EMBEDDING_MODEL || 'text-embedding-004';

  async generate(prompt: string): Promise<string> {
    try {
      const response = await this.ai.models.generateContent({
        model: this.model,
        contents: prompt,
      });

      return response.text || '';
    } catch (error) {
      console.error(error);

      throw new ServiceUnavailableException('Gemini API unavailable');
    }
  }

  async embed(text: string): Promise<number[]> {
    try {
      const response = await this.ai.models.embedContent({
        model: this.embeddingModel,
        contents: text,
      });

      return response.embeddings?.[0]?.values || [];
    } catch (error) {
      console.error(error);

      throw new ServiceUnavailableException('Gemini API unavailable');
    }
  }
}
