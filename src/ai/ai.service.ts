import { Injectable } from '@nestjs/common';
import { ArticlesService } from '../articles/articles.service';
import { GeminiService } from './gemini/gemini.service';
import { AiCacheService } from './cache/ai-cache.service';
import { AiRateLimitService } from './rate-limit/ai-rate-limit.service';
import { AiUsageService } from './usage/ai-usage.service';

import { summarizePrompt } from './prompts/summarize.prompt';
import { translatePrompt } from './prompts/translate.prompt';
import { analyzePrompt } from './prompts/analyze.prompt';

import {
  AnalyzeArticleRequest,
  AnalyzeArticleResponse,
  SummarizeArticleRequest,
  SummarizeArticleResponse,
  TranslateArticleRequest,
  TranslateArticleResponse,
} from './ai.interfaces';

@Injectable()
export class AiService {
  constructor(
    private articles: ArticlesService,
    private gemini: GeminiService,
    private cache: AiCacheService,
    private rate: AiRateLimitService,
    private usage: AiUsageService,
  ) {}

  private limit = Number(process.env.AI_RATE_LIMIT_RPM || 20);
  private ttl = Number(process.env.AI_CACHE_TTL_SEC || 300);

  async summarize(
    id: string,
    maxLength: SummarizeArticleRequest['maxLength'] = 'medium',
  ): Promise<SummarizeArticleResponse> {
    this.rate.check(this.limit);

    const article = await this.articles.getArticle(id);

    const key = `sum:${id}:${maxLength}:${article.updatedAt}`;
    const cached = this.cache.get(key);
    if (cached) return cached;

    const summary = await this.gemini.generate(
      summarizePrompt(article.content, maxLength),
    );

    const result: SummarizeArticleResponse = {
      articleId: id,
      summary,
      originalLength: article.content.length,
      summaryLength: summary.length,
    };

    this.cache.set(key, result, this.ttl);
    this.usage.track('summarize');

    return result;
  }

  async translate(
    id: string,
    dto: TranslateArticleRequest,
  ): Promise<TranslateArticleResponse> {
    this.rate.check(this.limit);

    const article = await this.articles.getArticle(id);

    const key = `tr:${id}:${dto.targetLanguage}:${article.updatedAt}`;
    const cached = this.cache.get(key);
    if (cached) return cached;

    const translatedText = await this.gemini.generate(
      translatePrompt(article.content, dto.targetLanguage),
    );

    const result: TranslateArticleResponse = {
      articleId: id,
      translatedText,
      detectedLanguage: dto.sourceLanguage || 'auto',
    };

    this.cache.set(key, result, this.ttl);
    this.usage.track('translate');

    return result;
  }

  async analyze(
    id: string,
    dto: AnalyzeArticleRequest,
  ): Promise<AnalyzeArticleResponse> {
    this.rate.check(this.limit);

    const article = await this.articles.getArticle(id);

    const task = dto.task || 'review';

    const analysis = await this.gemini.generate(
      analyzePrompt(article.content, task),
    );

    const result: AnalyzeArticleResponse = {
      articleId: id,
      analysis,
      suggestions: [],
      severity: 'info',
    };

    this.usage.track('analyze');

    return result;
  }
}
