import { Injectable } from '@nestjs/common';

@Injectable()
export class GeminiService {
  private readonly apiKey = process.env.GEMINI_API_KEY;
  private readonly baseUrl = process.env.GEMINI_API_BASE_URL;
  private readonly model = process.env.GEMINI_MODEL;

  async generate(prompt: string, retries = 3): Promise<string> {
    try {
      const res = await fetch(
        `${this.baseUrl}/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        },
      );

      if (!res.ok) {
        if (res.status === 429 && retries > 0) {
          await new Promise((r) => setTimeout(r, 500));
          return this.generate(prompt, retries - 1);
        }

        throw new Error(`Gemini error: ${res.status}`);
      }

      const data = await res.json();

      return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    } catch (e) {
      throw new Error('Gemini service unavailable');
    }
  }
}
