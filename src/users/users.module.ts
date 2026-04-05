import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { CommentsModule } from 'src/comments/comments.module';
import { ArticlesModule } from 'src/articles/articles.module';

@Module({
  imports: [CommentsModule, ArticlesModule],
  controllers: [UsersController],
  providers: [UsersService],
})
export class UsersModule {}
