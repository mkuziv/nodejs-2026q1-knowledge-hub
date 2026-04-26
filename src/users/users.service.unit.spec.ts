import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('bcryptjs', () => ({
  hash: vi.fn(),
  compare: vi.fn(),
}));

import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { PrismaService } from '../../prisma/prisma.service';
import { BadRequestException } from '@nestjs/common';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { ForbiddenError, NotFoundError } from '../common/errors/custom-errors';

describe('UsersService', () => {
  let service: UsersService;

  const prismaMock = {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      findMany: vi.fn(),
      delete: vi.fn(),
    },
    comment: {
      deleteMany: vi.fn(),
    },
    article: {
      updateMany: vi.fn(),
    },
    $transaction: vi.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    vi.clearAllMocks();
  });

  // ---------------- CREATE USER ----------------

  it('should hash password before saving', async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    prismaMock.user.create.mockResolvedValue({});

    (bcrypt.hash as any).mockResolvedValue('hashedPassword');

    await service.createUser({ login: 'test', password: '123456' });

    expect(bcrypt.hash).toHaveBeenCalledWith('123456', 10);
  });

  it('should assign default role VIEWER', async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    prismaMock.user.create.mockResolvedValue({});

    (bcrypt.hash as any).mockResolvedValue('hashedPassword');

    await service.createUser({ login: 'test', password: '123456' });

    expect(prismaMock.user.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          role: Role.VIEWER,
        }),
      }),
    );
  });

  it('should call prisma.create with hashed password', async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    prismaMock.user.create.mockResolvedValue({});

    (bcrypt.hash as any).mockResolvedValue('hashedPassword');

    await service.createUser({ login: 'test', password: '123456' });

    expect(prismaMock.user.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          password: 'hashedPassword',
        }),
      }),
    );
  });

  it('should throw if user already exists and not call create', async () => {
    prismaMock.user.findUnique.mockResolvedValue({ id: '1' });

    await expect(
      service.createUser({ login: 'test', password: '123456' }),
    ).rejects.toThrow(BadRequestException);

    expect(prismaMock.user.create).not.toHaveBeenCalled();
  });

  // ---------------- GET USER ----------------

  it('should return user by id', async () => {
    prismaMock.user.findUnique.mockResolvedValue({
      id: '1',
      login: 'test',
      role: Role.VIEWER,
    });

    const result = await service.getUser('1');

    expect(result).toBeDefined();
    expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
      where: { id: '1' },
      select: expect.any(Object),
    });
  });

  it('should throw if user not found', async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);

    await expect(service.getUser('1')).rejects.toThrow(NotFoundError);
  });

  // ---------------- UPDATE PASSWORD ----------------

  it('should update password successfully', async () => {
    prismaMock.user.findUnique.mockResolvedValue({
      id: '1',
      password: 'oldHash',
    });

    prismaMock.user.update.mockResolvedValue({});

    (bcrypt.compare as any).mockResolvedValue(true);
    (bcrypt.hash as any).mockResolvedValue('newHash');

    await service.updatePassword('1', {
      oldPassword: 'old',
      newPassword: 'newpassword',
    });

    expect(bcrypt.compare).toHaveBeenCalledWith('old', 'oldHash');
    expect(bcrypt.hash).toHaveBeenCalledWith('newpassword', 10);
    expect(prismaMock.user.update).toHaveBeenCalled();
  });

  it('should throw if old password is incorrect', async () => {
    prismaMock.user.findUnique.mockResolvedValue({
      id: '1',
      password: 'oldHash',
    });

    (bcrypt.compare as any).mockResolvedValue(false);

    await expect(
      service.updatePassword('1', {
        oldPassword: 'wrong',
        newPassword: 'newpassword',
      }),
    ).rejects.toThrow(ForbiddenError);
  });

  it('should throw if user not found on update', async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);

    await expect(
      service.updatePassword('1', {
        oldPassword: 'old',
        newPassword: 'newpassword',
      }),
    ).rejects.toThrow(NotFoundError);
  });

  // ---------------- DELETE USER ----------------

  it('should delete user and related data in transaction', async () => {
    prismaMock.user.findUnique.mockResolvedValue({ id: '1' });

    const txMock = {
      comment: { deleteMany: vi.fn() },
      article: { updateMany: vi.fn() },
      user: { delete: vi.fn() },
    };

    prismaMock.$transaction.mockImplementation(async (cb) => cb(txMock));

    const result = await service.deleteUser('1');

    expect(txMock.comment.deleteMany).toHaveBeenCalledWith({
      where: { authorId: '1' },
    });

    expect(txMock.article.updateMany).toHaveBeenCalledWith({
      where: { authorId: '1' },
      data: { authorId: null },
    });

    expect(txMock.user.delete).toHaveBeenCalledWith({
      where: { id: '1' },
    });

    expect(result).toEqual({ message: 'User deleted successfully' });
  });

  it('should throw if user not found on delete', async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);

    await expect(service.deleteUser('1')).rejects.toThrow(NotFoundError);
  });

  // ---------------- FIND BY LOGIN ----------------

  it('should return user with password by login', async () => {
    prismaMock.user.findUnique.mockResolvedValue({
      id: '1',
      login: 'test',
      password: 'hash',
    });

    const result = await service.findByLoginWithPassword('test');

    expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
      where: { login: 'test' },
      select: expect.objectContaining({
        password: true,
      }),
    });

    expect(result).toBeDefined();
  });
});
