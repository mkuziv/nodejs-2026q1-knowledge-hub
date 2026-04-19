import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateUserDto, UpdatePasswordDto } from './dto/user-dto';
import { Role } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  // GET ALL USERS
  async getUsers() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        login: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  // GET USER BY ID
  async getUser(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        login: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

    return user;
  }

  // CREATE USER
  async createUser(dto: CreateUserDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: { login: dto.login },
    });

    if (existingUser) {
      throw new BadRequestException('User with this login already exists');
    }

    const user = await this.prisma.user.create({
      data: {
        login: dto.login,
        password: dto.password,
        role: Role.VIEWER,
      },
      select: {
        id: true,
        login: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return user;
  }

  // UPDATE PASSWORD
  async updatePassword(id: string, dto: UpdatePasswordDto) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

    if (user.password !== dto.oldPassword) {
      throw new ForbiddenException('Old password is incorrect');
    }

    return this.prisma.user.update({
      where: { id },
      data: {
        password: dto.newPassword,
      },
      select: {
        id: true,
        login: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  // DELETE USER (Advanced: relations handling)
  async deleteUser(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

    await this.prisma.$transaction(async (tx) => {
      // delete comments
      await tx.comment.deleteMany({
        where: { authorId: id },
      });

      // detach user from articles
      await tx.article.updateMany({
        where: { authorId: id },
        data: { authorId: null },
      });

      // delete user
      await tx.user.delete({
        where: { id },
      });
    });

    return { message: 'User deleted successfully' };
  }
}
