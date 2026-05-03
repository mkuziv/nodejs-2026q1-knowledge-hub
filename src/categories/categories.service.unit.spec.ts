import { describe, it, expect, beforeEach } from 'vitest';
import { CategoryService } from './categories.service';
import { NotFoundError } from '../common/errors/custom-errors';

describe('CategoryService', () => {
  let service: CategoryService;

  beforeEach(() => {
    service = new CategoryService();
    // reset private array (important for isolation)
    (service as any).categories = [];
  });

  // ---------------- GET ALL ----------------

  it('should return empty array initially', () => {
    expect(service.getCategories()).toEqual([]);
  });

  // ---------------- CREATE ----------------

  it('should create category', () => {
    const result = service.createCategory({
      name: 'Tech',
      description: 'Tech category',
    } as any);

    expect(result).toHaveProperty('id');
    expect(result.name).toBe('Tech');
    expect(service.getCategories().length).toBe(1);
  });

  // ---------------- GET BY ID ----------------

  it('should return category by id', () => {
    const created = service.createCategory({
      name: 'Tech',
      description: 'desc',
    } as any);

    const result = service.getCategory(created.id);

    expect(result.id).toBe(created.id);
  });

  it('should throw if category not found', () => {
    expect(() => service.getCategory('wrong')).toThrow(NotFoundError);
  });

  // ---------------- UPDATE ----------------

  it('should update category', () => {
    const created = service.createCategory({
      name: 'Tech',
      description: 'desc',
    } as any);

    const updated = service.updateCategory(created.id, {
      name: 'Updated',
    } as any);

    expect(updated.name).toBe('Updated');
  });

  it('should throw on update if not found', () => {
    expect(() => service.updateCategory('wrong', { name: 'x' } as any)).toThrow(
      NotFoundError,
    );
  });

  // ---------------- DELETE ----------------

  it('should delete category', () => {
    const created = service.createCategory({
      name: 'Tech',
      description: 'desc',
    } as any);

    service.deleteCategory(created.id);

    expect(service.getCategories().length).toBe(0);
  });

  it('should throw on delete if not found', () => {
    expect(() => service.deleteCategory('wrong')).toThrow(NotFoundError);
  });
});
