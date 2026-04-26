import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  ParseUUIDPipe,
} from '@nestjs/common';
import { CategoryService } from './categories.service';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category-dto';
import { Category } from './categories.model';

@Controller('categories')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Get()
  getCategories(): Category[] {
    return this.categoryService.getCategories();
  }

  @Get(':id')
  getCategory(@Param('id', new ParseUUIDPipe()) id: string): Category {
    return this.categoryService.getCategory(id);
  }

  @Post()
  createCategory(@Body() dto: CreateCategoryDto): Category {
    return this.categoryService.createCategory(dto);
  }

  @Put(':id')
  updateCategory(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateCategoryDto,
  ): Category {
    return this.categoryService.updateCategory(id, dto);
  }

  @Delete(':id')
  deleteCategory(@Param('id', new ParseUUIDPipe()) id: string): void {
    this.categoryService.deleteCategory(id);
  }
}
