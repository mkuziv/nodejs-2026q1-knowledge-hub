import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AuthService } from './auth.service';
import { BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { ForbiddenError } from '../common/errors/custom-errors';

vi.mock('bcryptjs');

describe('AuthService', () => {
  let service: AuthService;

  const usersService = {
    createUser: vi.fn(),
    findByLoginWithPassword: vi.fn(),
  };

  const jwtService = {
    sign: vi.fn(),
    verify: vi.fn(),
  };

  beforeEach(() => {
    service = new AuthService(usersService as any, jwtService as any);
    vi.clearAllMocks();
  });

  // ---------------- SIGNUP ----------------

  it('should call usersService.createUser on signup', async () => {
    usersService.createUser.mockResolvedValue({ id: '1' });

    const result = await service.signup({
      login: 'test',
      password: '123',
    } as any);

    expect(usersService.createUser).toHaveBeenCalled();
    expect(result).toEqual({ id: '1' });
  });

  // ---------------- LOGIN ----------------

  it('should throw if user not found', async () => {
    usersService.findByLoginWithPassword.mockResolvedValue(null);

    await expect(
      service.login({ login: 'test', password: '123' } as any),
    ).rejects.toThrow(ForbiddenError);
  });

  it('should throw if password is incorrect', async () => {
    usersService.findByLoginWithPassword.mockResolvedValue({
      id: '1',
      login: 'test',
      password: 'hashed',
      role: 'USER',
    });

    (bcrypt.compare as any).mockResolvedValue(false);

    await expect(
      service.login({ login: 'test', password: '123' } as any),
    ).rejects.toThrow(ForbiddenError);
  });

  it('should return tokens on valid login', async () => {
    usersService.findByLoginWithPassword.mockResolvedValue({
      id: '1',
      login: 'test',
      password: 'hashed',
      role: 'USER',
    });

    (bcrypt.compare as any).mockResolvedValue(true);

    jwtService.sign.mockReturnValueOnce('access-token');
    jwtService.sign.mockReturnValueOnce('refresh-token');

    const result = await service.login({
      login: 'test',
      password: '123',
    } as any);

    expect(result).toEqual({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
    });

    expect(jwtService.sign).toHaveBeenCalledTimes(2);
  });

  // ---------------- REFRESH ----------------

  it('should throw if no refresh token provided', async () => {
    await expect(service.refresh('' as any)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('should throw if refresh token invalid', async () => {
    jwtService.verify.mockImplementation(() => {
      throw new Error('invalid');
    });

    await expect(service.refresh('token')).rejects.toThrow(ForbiddenError);
  });

  it('should return new tokens on valid refresh', async () => {
    jwtService.verify.mockReturnValue({
      userId: '1',
      login: 'test',
      role: 'USER',
    });

    jwtService.sign
      .mockReturnValueOnce('new-access')
      .mockReturnValueOnce('new-refresh');

    const result = await service.refresh('valid-token');

    expect(result).toEqual({
      accessToken: 'new-access',
      refreshToken: 'new-refresh',
    });

    expect(jwtService.sign).toHaveBeenCalledTimes(2);
  });
});
