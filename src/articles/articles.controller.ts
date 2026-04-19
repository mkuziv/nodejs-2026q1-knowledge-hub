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
import { Article, ArticleStatus } from './articles.model';
import { CreateArticleDto, UpdateArticleDto } from './dto/article-dto';

@Controller('article')
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  @Get()
  findAllArticles(
    @Query('status') status?: ArticleStatus,
    @Query('categoryId') categoryId?: string,
    @Query('tag') tag?: string,
  ): Article[] {
    return this.articlesService.getArticles({ status, categoryId, tag });
  }
  @Get(':id')
  findArticleById(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): Article {
    return this.articlesService.getArticle(id);
  }

  @Post()
  create(@Body() dto: CreateArticleDto): Article {
    return this.articlesService.createArticle(dto);
  }

  @Put(':id')
  update(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: UpdateArticleDto,
  ): Article {
    return this.articlesService.updateArticle(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string): void {
    this.articlesService.deleteArticle(id);
  }
}
