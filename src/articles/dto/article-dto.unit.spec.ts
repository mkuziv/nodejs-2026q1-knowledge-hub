import { describe, it, expect } from 'vitest';
import { validate } from 'class-validator';
import { CreateArticleDto, UpdateArticleDto } from './article-dto';
import { ArticleStatus } from '../articles.model';

describe('Article Dto Validation', () => {
  describe('CreateArticleDto Validation', () => {
    const validPayload = {
      title: 'Test article',
      content: 'Some content',
      status: ArticleStatus.DRAFT,
      authorId: '550e8400-e29b-41d4-a716-446655440000',
      categoryId: 'cat1',
      tags: ['nestjs', 'vitest'],
    };

    it('should pass validation with valid payload', async () => {
      const dto = Object.assign(new CreateArticleDto(), validPayload);

      const errors = await validate(dto);

      expect(errors.length).toBe(0);
    });

    it('should fail when required fields are missing', async () => {
      const dto = new CreateArticleDto();

      const errors = await validate(dto);

      const fieldsWithErrors = errors.map((e) => e.property);

      expect(fieldsWithErrors).toContain('title');
      expect(fieldsWithErrors).toContain('content');
    });

    it('should fail on invalid enum value', async () => {
      const dto = Object.assign(new CreateArticleDto(), {
        title: 'Test',
        content: 'Content',
        status: 'INVALID_STATUS',
      });

      const errors = await validate(dto);

      expect(errors.length).toBeGreaterThan(0);
    });

    it('should fail on invalid UUID for authorId', async () => {
      const dto = Object.assign(new CreateArticleDto(), {
        title: 'Test',
        content: 'Content',
        authorId: 'not-a-uuid',
      });

      const errors = await validate(dto);

      expect(errors.length).toBeGreaterThan(0);
    });

    it('should accept optional fields as empty', async () => {
      const dto = Object.assign(new CreateArticleDto(), {
        title: 'Test',
        content: 'Content',
      });

      const errors = await validate(dto);

      expect(errors.length).toBe(0);
    });

    it('should fail if tags is not array of strings', async () => {
      const dto = Object.assign(new CreateArticleDto(), {
        title: 'Test',
        content: 'Content',
        tags: 'not-array',
      });

      const errors = await validate(dto);

      expect(errors.length).toBeGreaterThan(0);
    });
  });

  describe('UpdateArticleDto Validation', () => {
    it('should pass with partial valid data', async () => {
      const dto = Object.assign(new UpdateArticleDto(), {
        title: 'Updated',
      });

      const errors = await validate(dto);

      expect(errors.length).toBe(0);
    });

    it('should fail on invalid enum', async () => {
      const dto = Object.assign(new UpdateArticleDto(), {
        status: 'WRONG_STATUS',
      });

      const errors = await validate(dto);

      expect(errors.length).toBeGreaterThan(0);
    });

    it('should fail if tags is not string array', async () => {
      const dto = Object.assign(new UpdateArticleDto(), {
        tags: [123, 456],
      });

      const errors = await validate(dto);

      expect(errors.length).toBeGreaterThan(0);
    });

    it('should accept empty dto (all optional)', async () => {
      const dto = new UpdateArticleDto();

      const errors = await validate(dto);

      expect(errors.length).toBe(0);
    });
  });
});
