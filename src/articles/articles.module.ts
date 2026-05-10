import { Module } from '@nestjs/common';
import { ArticlesController } from './articles.controller';
import { ArticlesService } from './articles.service';
import { CategoryModule } from 'src/categories/categories.module';
import { PrismaModule } from 'prisma/prisma.module';

@Module({
  imports: [CategoryModule, PrismaModule],
  controllers: [ArticlesController],
  providers: [ArticlesService],
  exports: [ArticlesService],
})
export class ArticlesModule {}
