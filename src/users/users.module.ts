import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { CommentsModule } from 'src/comments/comments.module';
import { ArticlesModule } from 'src/articles/articles.module';
import { PrismaModule } from 'prisma/prisma.module';

@Module({
  imports: [CommentsModule, ArticlesModule, PrismaModule],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
