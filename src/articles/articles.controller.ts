import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';

import { ArticlesService } from './articles.service';
import { ArticleStatus } from '@prisma/client';
import { CreateArticleDto, UpdateArticleDto } from './dto/article-dto';

@Controller('article')
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  @Get()
  async findAllArticles(
    @Query('status') status?: ArticleStatus,
    @Query('categoryId') categoryId?: string,
    @Query('tag') tag?: string,
  ) {
    return this.articlesService.getArticles({
      status,
      categoryId,
      tag,
    });
  }

  @Get(':id')
  async findArticleById(
    @Param('id', new ParseUUIDPipe({ version: '4' }))
    id: string,
  ) {
    return this.articlesService.getArticle(id);
  }

  @Post()
  async create(@Body() dto: CreateArticleDto) {
    return this.articlesService.createArticle(dto);
  }

  @Put(':id')
  async update(
    @Param('id', new ParseUUIDPipe({ version: '4' }))
    id: string,

    @Body()
    dto: UpdateArticleDto,
  ) {
    return this.articlesService.updateArticle(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(
    @Param('id', new ParseUUIDPipe({ version: '4' }))
    id: string,
  ) {
    await this.articlesService.deleteArticle(id);
  }
}
