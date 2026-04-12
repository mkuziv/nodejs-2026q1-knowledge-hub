import { PrismaClient, Role, ArticleStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // USERS
  const admin = await prisma.user.create({
    data: {
      login: 'admin',
      password: '123456',
      role: Role.ADMIN,
    },
  });

  const editor = await prisma.user.create({
    data: {
      login: 'editor',
      password: '123456',
      role: Role.EDITOR,
    },
  });

  // CATEGORIES
  const tech = await prisma.category.create({ data: { name: 'Tech' } });
  const life = await prisma.category.create({ data: { name: 'Life' } });
  const news = await prisma.category.create({ data: { name: 'News' } });

  // TAGS
  const tags = await Promise.all([
    prisma.tag.create({ data: { name: 'nestjs' } }),
    prisma.tag.create({ data: { name: 'docker' } }),
    prisma.tag.create({ data: { name: 'prisma' } }),
    prisma.tag.create({ data: { name: 'backend' } }),
    prisma.tag.create({ data: { name: 'api' } }),
  ]);

  // ARTICLES
  const articles = await Promise.all([
    prisma.article.create({
      data: {
        title: 'Tech Article',
        content: 'About NestJS',
        status: ArticleStatus.PUBLISHED,
        authorId: admin.id,
        categoryId: tech.id,
        tags: {
          connect: [{ id: tags[0].id }, { id: tags[1].id }],
        },
      },
    }),

    prisma.article.create({
      data: {
        title: 'Life Article',
        content: 'About life',
        status: ArticleStatus.DRAFT,
        authorId: editor.id,
        categoryId: life.id,
        tags: {
          connect: [{ id: tags[3].id }],
        },
      },
    }),

    prisma.article.create({
      data: {
        title: 'News Article',
        content: 'Breaking news',
        status: ArticleStatus.PUBLISHED,
        authorId: admin.id,
        categoryId: news.id,
        tags: {
          connect: [{ id: tags[4].id }],
        },
      },
    }),
  ]);

  // COMMENTS
  await prisma.comment.create({
    data: {
      content: 'Nice article!',
      authorId: editor.id,
      articleId: articles[0].id,
    },
  });
}

main()
  .catch((e) => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });
