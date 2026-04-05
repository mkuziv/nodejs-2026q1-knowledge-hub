import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Put,
  Delete,
  ParseUUIDPipe,
} from '@nestjs/common';
import { CommentsService } from './comments.service';
import { Comment } from './comments.model';
import { CreateCommentDto, UpdateCommentDto } from './dto/comment-dto';

@Controller('comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Get('article/:articleId')
  findCommentsByArticle(
    @Param('articleId', new ParseUUIDPipe()) articleId: string,
  ): Comment[] {
    return this.commentsService.getCommentsByArticle(articleId);
  }

  @Get(':id')
  findCommentById(@Param('id', new ParseUUIDPipe()) id: string): Comment {
    return this.commentsService.getComment(id);
  }

  @Post()
  create(@Body() dto: CreateCommentDto): Promise<Comment> {
    return this.commentsService.createComment(dto);
  }

  @Put(':id')
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateCommentDto,
  ): Promise<Comment> {
    return this.commentsService.updateComment(id, dto);
  }

  @Delete(':id')
  delete(@Param('id', new ParseUUIDPipe()) id: string): void {
    this.commentsService.deleteComment(id);
  }
}
