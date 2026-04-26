import { describe, it, expect, vi, beforeEach } from 'vitest';
import { JwtGuard } from './jwt.guard';
import { UnauthorizedException } from '@nestjs/common';

describe('JwtGuard', () => {
  let guard: JwtGuard;

  const jwtService = {
    verify: vi.fn(),
  };

  beforeEach(() => {
    guard = new JwtGuard(jwtService as any);
    vi.clearAllMocks();
  });

  const createContext = (authorization?: string) => {
    const req = {
      headers: authorization ? { authorization } : {},
    };

    return {
      switchToHttp: () => ({
        getRequest: () => req,
      }),
    } as any;
  };

  it('should throw if no authorization header', () => {
    const ctx = createContext();

    expect(() => guard.canActivate(ctx)).toThrow(UnauthorizedException);
  });

  it('should throw if header is invalid format', () => {
    const ctx = createContext('InvalidToken');

    expect(() => guard.canActivate(ctx)).toThrow(UnauthorizedException);
  });

  it('should throw if jwt verify fails', () => {
    jwtService.verify.mockImplementation(() => {
      throw new Error('invalid');
    });

    const ctx = createContext('Bearer token');

    expect(() => guard.canActivate(ctx)).toThrow(UnauthorizedException);
  });

  it('should return true and attach user', () => {
    jwtService.verify.mockReturnValue({ id: '1', role: 'USER' });

    const ctx = createContext('Bearer token');

    const result = guard.canActivate(ctx);

    expect(result).toBe(true);
    expect(jwtService.verify).toHaveBeenCalled();

    const req = ctx.switchToHttp().getRequest();
    expect(req.user).toEqual({ id: '1', role: 'USER' });
  });
});
