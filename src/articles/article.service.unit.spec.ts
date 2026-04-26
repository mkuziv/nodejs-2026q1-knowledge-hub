import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ArticlesService } from './articles.service';
import { ArticleStatus } from './articles.model';
import { NotFoundException } from '@nestjs/common';

describe('ArticlesService', () => {
  let service: ArticlesService;

  const categoryService = {
    getCategory: vi.fn(),
  };

  beforeEach(() => {
    service = new ArticlesService(categoryService as any);
    service.articles = [];
    vi.clearAllMocks();
  });

  // ---------------- CREATE ----------------

  it('should create article with default status DRAFT', () => {
    categoryService.getCategory.mockReturnValue({ id: 'cat1' });

    const result = service.createArticle({
      title: 'Test',
      content: 'Content',
      categoryId: 'cat1',
    });

    expect(result).toBeDefined();
    expect(result.status).toBe(ArticleStatus.DRAFT);
    expect(service.articles.length).toBe(1);
  });

  it('should create article with provided status', () => {
    categoryService.getCategory.mockReturnValue({ id: 'cat1' });

    const result = service.createArticle({
      title: 'Test',
      content: 'Content',
      categoryId: 'cat1',
      status: ArticleStatus.PUBLISHED,
    });

    expect(result.status).toBe(ArticleStatus.PUBLISHED);
  });

  it('should throw if category not found', () => {
    categoryService.getCategory.mockReturnValue(null);

    expect(() =>
      service.createArticle({
        title: 'Test',
        content: 'Content',
        categoryId: 'wrong',
      }),
    ).toThrow(NotFoundException);
  });

  it('should assign tags correctly', () => {
    categoryService.getCategory.mockReturnValue({ id: 'cat1' });

    const result = service.createArticle({
      title: 'Test',
      content: 'Content',
      categoryId: 'cat1',
      tags: ['nestjs', 'vitest'],
    });

    expect(result.tags).toEqual(['nestjs', 'vitest']);
  });

  // ---------------- GET ARTICLES (FILTERING) ----------------

  it('should return all articles without filter', () => {
    service.articles.push({
      id: '1',
      title: 'a',
      content: 'c',
      status: ArticleStatus.DRAFT,
      tags: [],
      categoryId: 'cat1',
      authorId: null,
      createdAt: 1,
      updatedAt: 1,
    } as any);

    const result = service.getArticles();

    expect(result.length).toBe(1);
  });

  it('should filter by status', () => {
    service.articles.push(
      {
        id: '1',
        status: ArticleStatus.DRAFT,
        tags: [],
      } as any,
      {
        id: '2',
        status: ArticleStatus.PUBLISHED,
        tags: [],
      } as any,
    );

    const result = service.getArticles({
      status: ArticleStatus.PUBLISHED,
    });

    expect(result.length).toBe(1);
    expect(result[0].status).toBe(ArticleStatus.PUBLISHED);
  });

  it('should filter by categoryId', () => {
    service.articles.push(
      { id: '1', categoryId: 'cat1', tags: [] } as any,
      { id: '2', categoryId: 'cat2', tags: [] } as any,
    );

    const result = service.getArticles({
      categoryId: 'cat2',
    });

    expect(result.length).toBe(1);
    expect(result[0].categoryId).toBe('cat2');
  });

  it('should filter by tag', () => {
    service.articles.push(
      { id: '1', tags: ['nestjs'] } as any,
      { id: '2', tags: ['vitest'] } as any,
    );

    const result = service.getArticles({
      tag: 'vitest',
    });

    expect(result.length).toBe(1);
    expect(result[0].tags).toContain('vitest');
  });

  it('should combine filters', () => {
    service.articles.push(
      {
        id: '1',
        status: ArticleStatus.DRAFT,
        categoryId: 'cat1',
        tags: ['a'],
      } as any,
      {
        id: '2',
        status: ArticleStatus.DRAFT,
        categoryId: 'cat2',
        tags: ['a'],
      } as any,
    );

    const result = service.getArticles({
      status: ArticleStatus.DRAFT,
      categoryId: 'cat1',
      tag: 'a',
    });

    expect(result.length).toBe(1);
  });

  // ---------------- GET ARTICLE ----------------

  it('should return article by id', () => {
    service.articles.push({
      id: '1',
      title: 'test',
      tags: [],
    } as any);

    const result = service.getArticle('1');

    expect(result.id).toBe('1');
  });

  it('should throw if article not found', () => {
    expect(() => service.getArticle('wrong')).toThrow(NotFoundException);
  });

  // ---------------- UPDATE ----------------

  it('should update article', () => {
    categoryService.getCategory.mockReturnValue({ id: 'cat1' });

    service.articles.push({
      id: '1',
      title: 'old',
      tags: [],
      updatedAt: 0,
    } as any);

    const result = service.updateArticle('1', {
      title: 'new',
      categoryId: 'cat1',
    });

    expect(result.title).toBe('new');
    expect(result.updatedAt).toBeGreaterThan(0);
  });

  it('should throw if update article not found', () => {
    expect(() => service.updateArticle('wrong', { title: 'x' })).toThrow(
      NotFoundException,
    );
  });

  it('should throw if update category not found', () => {
    categoryService.getCategory.mockReturnValue(null);

    service.articles.push({
      id: '1',
      categoryId: 'cat1',
    } as any);

    expect(() => service.updateArticle('1', { categoryId: 'wrong' })).toThrow(
      NotFoundException,
    );
  });

  // ---------------- DELETE ----------------

  it('should delete article', () => {
    service.articles.push({ id: '1' } as any);

    service.deleteArticle('1');

    expect(service.articles.length).toBe(0);
  });

  it('should throw if delete not found', () => {
    expect(() => service.deleteArticle('wrong')).toThrow(NotFoundException);
  });

  // ---------------- EDGE CASE ----------------

  it('should nullify authorId for deleted user', () => {
    service.articles.push(
      { id: '1', authorId: 'user1' } as any,
      { id: '2', authorId: 'user2' } as any,
    );

    service.updateArticlesForDeletedUser('user1');

    expect(service.articles[0].authorId).toBeNull();
    expect(service.articles[1].authorId).toBe('user2');
  });
});
