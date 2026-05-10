import { Body, Controller, Delete, Param, Post } from '@nestjs/common';

import { RagService } from './rag.service';

@Controller('ai/rag')
export class RagController {
  constructor(private readonly ragService: RagService) {}

  @Post('index')
  async index(
    @Body()
    body: {
      onlyPublished?: boolean;
    },
  ) {
    return this.ragService.index(body.onlyPublished ?? true);
  }

  @Post('search')
  async search(
    @Body()
    body: {
      query: string;
      limit?: number;
    },
  ) {
    return this.ragService.search(body.query, body.limit);
  }

  @Post('chat')
  async chat(
    @Body()
    body: {
      question: string;
    },
  ) {
    return this.ragService.chat(body.question);
  }

  @Delete('index/articles/:articleId')
  async remove(
    @Param('articleId')
    articleId: string,
  ) {
    return this.ragService.removeArticle(articleId);
  }
}
