import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { ArticlesModule } from './articles/articles.module';
import { CategoryModule } from './categories/categories.module';
import { CommentsModule } from './comments/comments.module';

@Module({
  imports: [UsersModule, ArticlesModule, CategoryModule, CommentsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
