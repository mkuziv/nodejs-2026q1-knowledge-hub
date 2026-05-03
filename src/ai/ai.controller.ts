import { Body, Controller, Param, Post } from '@nestjs/common';

import { AiService } from './ai.service';
import {
  SummarizeArticleRequest,
  TranslateArticleRequest,
  AnalyzeArticleRequest,
} from './ai.interfaces';

@Controller('ai/articles')
export class AiController {
  constructor(private ai: AiService) {}

  @Post(':id/summarize')
  summarize(@Param('id') id: string, @Body() body: SummarizeArticleRequest) {
    return this.ai.summarize(id, body.maxLength);
  }

  @Post(':id/translate')
  translate(@Param('id') id: string, @Body() body: TranslateArticleRequest) {
    return this.ai.translate(id, body);
  }

  @Post(':id/analyze')
  analyze(@Param('id') id: string, @Body() body: AnalyzeArticleRequest) {
    return this.ai.analyze(id, body);
  }
}
