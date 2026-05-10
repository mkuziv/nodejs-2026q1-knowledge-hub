import { Module } from '@nestjs/common';

import { RagController } from './rag.controller';
import { RagService } from './rag.service';

import { PrismaModule } from '../../../prisma/prisma.module';

import { GeminiService } from '../gemini/gemini.service';
import { QdrantService } from '../qdrant/qdrant.service';

@Module({
  imports: [PrismaModule],
  controllers: [RagController],
  providers: [RagService, GeminiService, QdrantService],
})
export class RagModule {}
