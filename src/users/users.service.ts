import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { CreateUserDto, UpdatePasswordDto } from './dto/user-dto';
import { User, PublicUser, UserRole } from './users.model';
import { CommentsService } from 'src/comments/comments.service';
import { ArticlesService } from 'src/articles/articles.service';

@Injectable()
export class UsersService {
  constructor(
    private readonly commentsService: CommentsService,
    private readonly articlesService: ArticlesService,
  ) {}
  users: User[] = [];

  getUsers(): PublicUser[] {
    return this.users.map((user) => ({
      id: user.id,
      login: user.login,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    }));
  }

  getUser(id: string): PublicUser | null {
    const user = this.users.find((user) => user.id === id);
    if (!user) {
      return null;
    }

    return {
      id: user.id,
      login: user.login,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  createUser(createUserDto: CreateUserDto): PublicUser {
    if (this.users.find((u) => u.login === createUserDto.login)) {
      throw new BadRequestException('User with this login already exists');
    }

    const newUser: User = {
      ...createUserDto,
      role: createUserDto.role || UserRole.VIEWER,
      id: randomUUID(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    this.users.push(newUser);

    const { id, role, createdAt, updatedAt } = newUser;
    return { id, login: newUser.login, role, createdAt, updatedAt };
  }

  updatePassword(id: string, dto: UpdatePasswordDto): PublicUser {
    const user = this.users.find((u) => u.id === id);
    if (!user) throw new NotFoundException(`User with id ${id} not found`);
    if (user.password !== dto.oldPassword) {
      throw new ForbiddenException('Old password is incorrect');
    }

    user.password = dto.newPassword;
    user.updatedAt = Date.now();

    const { id: userId, login, role, createdAt, updatedAt } = user;
    return { id: userId, login, role, createdAt, updatedAt };
  }

  deleteUser(id: string): void {
    const index = this.users.findIndex((u) => u.id === id);
    if (index === -1)
      throw new NotFoundException(`User with id ${id} not found`);
    this.commentsService.deleteCommentsByUserId(id);

    this.articlesService.updateArticlesForDeletedUser(id);

    this.users.splice(index, 1);
  }
}
