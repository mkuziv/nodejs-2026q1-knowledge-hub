import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ArticleStatus } from '@prisma/client';

import { CreateArticleDto, UpdateArticleDto } from './dto/article-dto';
import { CategoryService } from '../categories/categories.service';
import { NotFoundError } from '../common/errors/custom-errors';

@Injectable()
export class ArticlesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly categoryService: CategoryService,
  ) {}

  async getArticles(filter?: {
    status?: ArticleStatus;
    categoryId?: string;
    tag?: string;
  }) {
    return this.prisma.article.findMany({
      where: {
        ...(filter?.status && {
          status: filter.status,
        }),

        ...(filter?.categoryId && {
          categoryId: filter.categoryId,
        }),

        ...(filter?.tag && {
          tags: {
            some: {
              name: filter.tag,
            },
          },
        }),
      },

      include: {
        tags: true,
        category: true,
        author: true,
      },

      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async getArticle(id: string) {
    const article = await this.prisma.article.findUnique({
      where: { id },

      include: {
        tags: true,
        category: true,
        author: true,
        comments: true,
      },
    });

    if (!article) {
      throw new NotFoundError(`Article with id ${id} not found`);
    }

    return article;
  }

  async createArticle(dto: CreateArticleDto) {
    if (dto.categoryId) {
      const category = await this.prisma.category.findUnique({
        where: {
          id: dto.categoryId,
        },
      });

      if (!category) {
        throw new NotFoundError('Category not found');
      }
    }

    return this.prisma.article.create({
      data: {
        title: dto.title,
        content: dto.content,

        status: dto.status || ArticleStatus.DRAFT,

        authorId: dto.authorId || null,
        categoryId: dto.categoryId || null,

        tags:
          dto.tags && dto.tags.length > 0
            ? {
                connectOrCreate: dto.tags.map((tag) => ({
                  where: {
                    name: tag,
                  },
                  create: {
                    name: tag,
                  },
                })),
              }
            : undefined,
      },

      include: {
        tags: true,
        category: true,
      },
    });
  }

  async updateArticle(id: string, dto: UpdateArticleDto) {
    const existing = await this.prisma.article.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundError(`Article with id ${id} not found`);
    }

    if (dto.categoryId) {
      const category = await this.prisma.category.findUnique({
        where: {
          id: dto.categoryId,
        },
      });

      if (!category) {
        throw new NotFoundError('Category not found');
      }
    }

    return this.prisma.article.update({
      where: { id },

      data: {
        ...(dto.title !== undefined && {
          title: dto.title,
        }),

        ...(dto.content !== undefined && {
          content: dto.content,
        }),

        ...(dto.status !== undefined && {
          status: dto.status,
        }),

        ...(dto.categoryId !== undefined && {
          categoryId: dto.categoryId,
        }),

        ...(dto.tags && {
          tags: {
            set: [],

            connectOrCreate: dto.tags.map((tag) => ({
              where: {
                name: tag,
              },

              create: {
                name: tag,
              },
            })),
          },
        }),
      },

      include: {
        tags: true,
        category: true,
      },
    });
  }

  async deleteArticle(id: string): Promise<void> {
    const article = await this.prisma.article.findUnique({
      where: { id },
    });

    if (!article) {
      throw new NotFoundError(`Article with id ${id} not found`);
    }

    await this.prisma.article.delete({
      where: { id },
    });
  }

  async updateArticlesForDeletedUser(userId: string) {
    await this.prisma.article.updateMany({
      where: {
        authorId: userId,
      },

      data: {
        authorId: null,
      },
    });
  }
}
