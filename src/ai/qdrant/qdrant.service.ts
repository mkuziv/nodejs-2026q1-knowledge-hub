import { Injectable, OnModuleInit } from '@nestjs/common';

import { QdrantClient } from '@qdrant/js-client-rest';

@Injectable()
export class QdrantService implements OnModuleInit {
  client = new QdrantClient({
    url: process.env.RAG_VECTOR_DB_URL,
  });

  collection = process.env.RAG_VECTOR_COLLECTION || 'knowledge_hub_articles';

  async onModuleInit() {
    const collections = await this.client.getCollections();

    const exists = collections.collections.some(
      (c) => c.name === this.collection,
    );

    if (!exists) {
      await this.client.createCollection(this.collection, {
        vectors: {
          size: 768,
          distance: 'Cosine',
        },
      });
    }
  }
}
