import { Injectable, HttpException, HttpStatus } from '@nestjs/common';

import { PrismaService } from '../../../prisma/prisma.service';
import { GeminiService } from '../gemini/gemini.service';
import { QdrantService } from '../qdrant/qdrant.service';

interface Chunk {
  text: string;
  articleId: string;
  articleTitle: string;
}

@Injectable()
export class RagService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly gemini: GeminiService,
    private readonly qdrant: QdrantService,
  ) {}

  async index(onlyPublished = true): Promise<{
    indexedArticles: number;
    indexedChunks: number;
    vectorCollection: string;
  }> {
    const articles = await this.prisma.article.findMany({
      where: onlyPublished
        ? {
            status: 'PUBLISHED',
          }
        : {},
    });

    const chunkSize = Number(process.env.RAG_CHUNK_SIZE) || 800;

    const chunkOverlap = Number(process.env.RAG_CHUNK_OVERLAP) || 200;

    const chunks: Chunk[] = [];

    for (const article of articles) {
      const text = article.content;

      let start = 0;

      while (start < text.length) {
        const end = Math.min(start + chunkSize, text.length);

        chunks.push({
          text: text.slice(start, end),
          articleId: article.id,
          articleTitle: article.title,
        });

        start += chunkSize - chunkOverlap;
      }
    }

    let indexedChunks = 0;

    for (const chunk of chunks) {
      try {
        const embedding = await this.gemini.embed(chunk.text);

        await this.qdrant.client.upsert(this.qdrant.collection, {
          points: [
            {
              id: crypto.randomUUID(),
              vector: embedding,
              payload: {
                articleId: chunk.articleId,
                articleTitle: chunk.articleTitle,
                chunk: chunk.text,
              },
            },
          ],
        });

        indexedChunks++;
      } catch (error) {
        console.error('Indexing chunk failed:', error);
      }
    }

    return {
      indexedArticles: articles.length,
      indexedChunks,
      vectorCollection: this.qdrant.collection,
    };
  }

  async search(query: string, limit = 5) {
    if (!query) {
      throw new HttpException('Query is required', HttpStatus.BAD_REQUEST);
    }

    const embedding = await this.gemini.embed(query);

    const results = await this.qdrant.client.search(this.qdrant.collection, {
      vector: embedding,
      limit: Math.min(limit, 20),
    });

    return {
      results: results.map((result) => ({
        articleId: result.payload?.articleId,
        articleTitle: result.payload?.articleTitle,
        chunk: result.payload?.chunk,
        similarity: result.score,
      })),
    };
  }

  async chat(question: string) {
    if (!question) {
      throw new HttpException('Question is required', HttpStatus.BAD_REQUEST);
    }

    const embedding = await this.gemini.embed(question);

    const results = await this.qdrant.client.search(this.qdrant.collection, {
      vector: embedding,
      limit: 5,
    });

    const context = results.map((result) => result.payload?.chunk).join('\n\n');

    const prompt = `
You are a Knowledge Hub assistant.

Answer ONLY using the provided context.

If the answer is not present in the context,
say that the information was not found.

Context:
${context}

Question:
${question}
`;

    const answer = await this.gemini.generate(prompt);

    return {
      answer,
      sources: results.map((result) => ({
        articleId: result.payload?.articleId,
        articleTitle: result.payload?.articleTitle,
        relevantChunk: result.payload?.chunk,
      })),
      conversationId: crypto.randomUUID(),
    };
  }

  async removeArticle(articleId: string) {
    const search = await this.qdrant.client.scroll(this.qdrant.collection, {
      filter: {
        must: [
          {
            key: 'articleId',
            match: {
              value: articleId,
            },
          },
        ],
      },
      limit: 1,
    });

    if (!search.points.length) {
      throw new HttpException(
        'Article vectors not found',
        HttpStatus.NOT_FOUND,
      );
    }

    await this.qdrant.client.delete(this.qdrant.collection, {
      filter: {
        must: [
          {
            key: 'articleId',
            match: {
              value: articleId,
            },
          },
        ],
      },
    });
  }
}
