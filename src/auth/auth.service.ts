import { Injectable, BadRequestException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { CreateUserDto } from '../users/dto/user-dto';
import { LoginDto } from './dto/login.dto';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { ForbiddenError } from '../common/errors/custom-errors';

interface JwtPayload {
  userId: string;
  login: string;
  role: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async signup(dto: CreateUserDto) {
    const user = await this.usersService.createUser(dto);
    return user;
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByLoginWithPassword(dto.login);
    if (!user) throw new ForbiddenError('Invalid credentials');

    const passwordMatches = await bcrypt.compare(dto.password, user.password);
    if (!passwordMatches) throw new ForbiddenError('Invalid credentials');

    const payload: JwtPayload = {
      userId: user.id,
      login: user.login,
      role: user.role,
    };

    const accessToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_SECRET_KEY!,
      expiresIn: process.env.TOKEN_EXPIRE_TIME ?? '1h',
    } as any);

    const refreshToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_SECRET_REFRESH_KEY!,
      expiresIn: process.env.TOKEN_REFRESH_EXPIRE_TIME ?? '24h',
    } as any);

    return { accessToken, refreshToken };
  }

  async refresh(refreshToken: string) {
    if (!refreshToken)
      throw new BadRequestException('No refresh token provided');

    try {
      const payload = this.jwtService.verify<JwtPayload>(refreshToken, {
        secret: process.env.JWT_SECRET_REFRESH_KEY!,
      });

      const newPayload: JwtPayload = {
        userId: payload.userId,
        login: payload.login,
        role: payload.role,
      };

      const accessToken = this.jwtService.sign(newPayload, {
        secret: process.env.JWT_SECRET_KEY,
        expiresIn: process.env.TOKEN_EXPIRE_TIME || '1h',
      } as any);

      const newRefreshToken = this.jwtService.sign(newPayload, {
        secret: process.env.JWT_SECRET_REFRESH_KEY,
        expiresIn: process.env.TOKEN_REFRESH_EXPIRE_TIME || '24h',
      } as any);

      return { accessToken, refreshToken: newRefreshToken };
    } catch (err) {
      throw new ForbiddenError('Invalid or expired refresh token');
    }
  }
}
