import { describe, it, expect } from 'vitest';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { CreateUserDto } from '../dto/user-dto';
import { UpdatePasswordDto } from '../dto/user-dto';

describe('User Dto Validation', () => {
  describe('CreateUserDto Validation', () => {
    it('should fail if required fields are missing', async () => {
      const dto = plainToInstance(CreateUserDto, {});

      const errors = await validate(dto);

      expect(errors[0].constraints).toBeDefined();
    });

    it('should fail if login is empty', async () => {
      const dto = plainToInstance(CreateUserDto, {
        login: '',
        password: '123456',
      });

      const errors = await validate(dto);

      expect(errors.some((e) => e.property === 'login')).toBe(true);
    });

    it('should fail if password is too short', async () => {
      const dto = plainToInstance(CreateUserDto, {
        login: 'test',
        password: '123',
      });

      const errors = await validate(dto);

      expect(errors.some((e) => e.property === 'password')).toBe(true);
    });

    it('should fail if role is invalid enum', async () => {
      const dto = plainToInstance(CreateUserDto, {
        login: 'test',
        password: '123456',
        role: 'superadmin',
      });

      const errors = await validate(dto);

      expect(errors.some((e) => e.property === 'role')).toBe(true);
    });

    it('should pass with valid payload', async () => {
      const dto = plainToInstance(CreateUserDto, {
        login: 'test',
        password: '123456',
        role: 'viewer',
      });

      const errors = await validate(dto);

      expect(errors.length).toBe(0);
    });
  });

  describe('UpdatePasswordDto Validation', () => {
    it('should fail if fields are missing', async () => {
      const dto = plainToInstance(UpdatePasswordDto, {});

      const errors = await validate(dto);

      expect(errors[0].constraints).toBeDefined();
    });

    it('should fail if newPassword is too short', async () => {
      const dto = plainToInstance(UpdatePasswordDto, {
        oldPassword: 'oldpass',
        newPassword: '123',
      });

      const errors = await validate(dto);

      expect(errors.some((e) => e.property === 'newPassword')).toBe(true);
    });

    it('should pass with valid data', async () => {
      const dto = plainToInstance(UpdatePasswordDto, {
        oldPassword: 'oldpass',
        newPassword: 'newpassword',
      });

      const errors = await validate(dto);

      expect(errors.length).toBe(0);
    });
  });
});
