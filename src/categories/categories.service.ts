import { Injectable } from '@nestjs/common';
import { Category } from './categories.model';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category-dto';
import { randomUUID } from 'crypto';
import { NotFoundError } from '../common/errors/custom-errors';

@Injectable()
export class CategoryService {
  private categories: Category[] = [];

  getCategories(): Category[] {
    return this.categories;
  }

  getCategory(id: string): Category {
    const category = this.categories.find((c) => c.id === id);
    if (!category) throw new NotFoundError(`Category with id ${id} not found`);
    return category;
  }

  createCategory(dto: CreateCategoryDto): Category {
    const newCategory: Category = {
      id: randomUUID(),
      name: dto.name,
      description: dto.description,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    this.categories.push(newCategory);
    return newCategory;
  }

  updateCategory(id: string, dto: UpdateCategoryDto): Category {
    const category = this.categories.find((c) => c.id === id);
    if (!category) throw new NotFoundError(`Category with id ${id} not found`);

    Object.assign(category, dto, { updatedAt: Date.now() });
    return category;
  }

  deleteCategory(id: string): void {
    const index = this.categories.findIndex((c) => c.id === id);
    if (index === -1)
      throw new NotFoundError(`Category with id ${id} not found`);
    this.categories.splice(index, 1);
  }
}
