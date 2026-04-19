import { Role } from '@prisma/client';
export interface User {
  id: string;
  login: string;
  password: string;
  role: Role;
  createdAt: Date;
  updatedAt: Date;
}

export interface PublicUser {
  id: string;
  login: string;
  role: Role;
  createdAt: Date;
  updatedAt: Date;
}
