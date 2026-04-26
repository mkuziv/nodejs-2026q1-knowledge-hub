import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateUserDto, UpdatePasswordDto } from './dto/user-dto';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { ForbiddenError, NotFoundError } from '../common/errors/custom-errors';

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

    if (!user) throw new NotFoundError(`User with id ${id} not found`);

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

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        login: dto.login,
        password: hashedPassword,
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
    const user = await this.prisma.user.findUnique({ where: { id } });

    if (!user) throw new NotFoundError(`User with id ${id} not found`);

    const match = await bcrypt.compare(dto.oldPassword, user.password);
    if (!match) throw new ForbiddenError('Old password is incorrect');

    const hashedNewPassword = await bcrypt.hash(dto.newPassword, 10);

    return this.prisma.user.update({
      where: { id },
      data: { password: hashedNewPassword },
      select: {
        id: true,
        login: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  // DELETE USER
  async deleteUser(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundError(`User with id ${id} not found`);

    await this.prisma.$transaction(async (tx) => {
      await tx.comment.deleteMany({ where: { authorId: id } });
      await tx.article.updateMany({
        where: { authorId: id },
        data: { authorId: null },
      });
      await tx.user.delete({ where: { id } });
    });

    return { message: 'User deleted successfully' };
  }

  async findByLoginWithPassword(login: string) {
    return this.prisma.user.findUnique({
      where: { login },
      select: {
        id: true,
        login: true,
        password: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }
}
