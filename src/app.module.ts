import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { ArticlesModule } from './articles/articles.module';
import { CategoryModule } from './categories/categories.module';
import { CommentsModule } from './comments/comments.module';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { AiModule } from './ai/ai.module';
import { RagModule } from './ai/rag/rag.module';

@Module({
  imports: [
    UsersModule,
    ArticlesModule,
    CategoryModule,
    CommentsModule,
    PrismaModule,
    AuthModule,
    AiModule,
    RagModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
