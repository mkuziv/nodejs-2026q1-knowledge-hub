import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { CreateUserDto, UserRole, UpdatePasswordDto } from './dto/user-dto';
export interface User {
  id: string; // uuid v4
  login: string;
  password: string;
  role: 'admin' | 'editor' | 'viewer';
  createdAt: number; // timestamp of creation
  updatedAt: number; // timestamp of last update
}

export interface userWithoutPassword {
  id: string; // uuid v4
  login: string;
  role: 'admin' | 'editor' | 'viewer';
  createdAt: number; // timestamp of creation
  updatedAt: number; // timestamp of last update
}

@Injectable()
export class UsersService {
  users: User[] = [];

  getUsers(): userWithoutPassword[] {
    return this.users.map((user) => ({
      id: user.id,
      login: user.login,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    }));
  }

  getUser(id: string): userWithoutPassword | null {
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

  createUser(createUserDto: CreateUserDto): userWithoutPassword {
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

  updatePassword(id: string, dto: UpdatePasswordDto): userWithoutPassword {
    const user = this.users.find((u) => u.id === id);
    if (!user) throw new NotFoundException(`User with id ${id} not found`);
    if (user.password !== dto.oldPassword)
      throw new ForbiddenException('Old password is incorrect');

    user.password = dto.newPassword;
    user.updatedAt = Date.now();

    const { id: userId, role, createdAt, updatedAt } = user;
    return { id: userId, login: user.login, role, createdAt, updatedAt };
  }

  deleteUser(id: string): void {
    const index = this.users.findIndex((u) => u.id === id);
    if (index === -1)
      throw new NotFoundException(`User with id ${id} not found`);

    this.users.splice(index, 1);
  }
}
