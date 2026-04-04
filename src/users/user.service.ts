import { Injectable } from '@nestjs/common';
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
}
