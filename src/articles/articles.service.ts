import { Injectable } from '@nestjs/common';
import { Article, ArticleStatus } from './articles.model';
import { randomUUID } from 'crypto';
import { CreateArticleDto, UpdateArticleDto } from './dto/article-dto';
import { CategoryService } from '../categories/categories.service';
import { NotFoundError } from '../common/errors/custom-errors';

@Injectable()
export class ArticlesService {
  constructor(private readonly categoryService: CategoryService) {}
  articles: Article[] = [];

  getArticles(filter?: {
    status?: ArticleStatus;
    categoryId?: string;
    tag?: string;
  }): Article[] {
    let result = [...this.articles];

    if (filter) {
      if (filter.status) {
        result = result.filter((a) => a.status === filter.status);
      }
      if (filter.categoryId) {
        result = result.filter((a) => a.categoryId === filter.categoryId);
      }
      if (filter.tag) {
        result = result.filter((a) => a.tags.includes(filter.tag));
      }
    }

    return result;
  }

  getArticle(id: string): Article {
    const article = this.articles.find((a) => a.id === id);
    if (!article) throw new NotFoundError(`Article with id ${id} not found`);
    return article;
  }

  createArticle(dto: CreateArticleDto): Article {
    const category = this.categoryService.getCategory(dto.categoryId);
    if (!category) {
      throw new NotFoundError('Category not found');
    }

    const newArticle: Article = {
      id: randomUUID(),
      title: dto.title,
      content: dto.content,
      status: dto.status || ArticleStatus.DRAFT,
      authorId: dto.authorId || null,
      categoryId: dto.categoryId || null,
      tags: dto.tags || [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    this.articles.push(newArticle);
    return newArticle;
  }

  updateArticle(id: string, dto: UpdateArticleDto): Article {
    const article = this.articles.find((a) => a.id === id);
    if (!article) throw new NotFoundError(`Article with id ${id} not found`);

    if (dto.categoryId) {
      const category = this.categoryService.getCategory(dto.categoryId); // Перевіряємо категорію
      if (!category) {
        throw new NotFoundError('Category not found');
      }
    }

    Object.assign(article, dto, { updatedAt: Date.now() });
    return article;
  }

  deleteArticle(id: string): void {
    const index = this.articles.findIndex((a) => a.id === id);
    if (index === -1)
      throw new NotFoundError(`Article with id ${id} not found`);
    this.articles.splice(index, 1);
  }

  updateArticlesForDeletedUser(userId: string): void {
    this.articles.forEach((article) => {
      if (article.authorId === userId) {
        article.authorId = null;
      }
    });
  }
}
