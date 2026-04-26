import { Injectable, BadRequestException } from '@nestjs/common';
import { Comment } from './comments.model';
import { randomUUID } from 'crypto';
import { CreateCommentDto, UpdateCommentDto } from './dto/comment-dto';
import { ArticlesService } from '../articles/articles.service';
import { NotFoundError } from 'src/common/errors/custom-errors';

@Injectable()
export class CommentsService {
  comments: Comment[] = [];

  constructor(private readonly articlesService: ArticlesService) {}

  getCommentsByArticle(articleId: string): Comment[] {
    return this.comments.filter((comment) => comment.articleId === articleId);
  }

  getComment(id: string): Comment {
    const comment = this.comments.find((c) => c.id === id);
    if (!comment) throw new NotFoundError(`Comment with id ${id} not found`);
    return comment;
  }

  async createComment(dto: CreateCommentDto): Promise<Comment> {
    if (!this.articlesService.getArticle(dto.articleId)) {
      throw new BadRequestException(
        `Article with id ${dto.articleId} does not exist`,
      );
    }

    const newComment: Comment = {
      id: randomUUID(),
      articleId: dto.articleId,
      content: dto.content,
      authorId: dto.authorId || null,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    this.comments.push(newComment);
    return newComment;
  }

  async updateComment(id: string, dto: UpdateCommentDto): Promise<Comment> {
    const comment = this.comments.find((c) => c.id === id);
    if (!comment) throw new NotFoundError(`Comment with id ${id} not found`);

    Object.assign(comment, dto, { updatedAt: Date.now() });
    return comment;
  }

  deleteComment(id: string): void {
    const index = this.comments.findIndex((c) => c.id === id);
    if (index === -1)
      throw new NotFoundError(`Comment with id ${id} not found`);
    this.comments.splice(index, 1);
  }

  deleteCommentsByUserId(userId: string): void {
    this.comments = this.comments.filter(
      (comment) => comment.authorId !== userId,
    );
  }
}
