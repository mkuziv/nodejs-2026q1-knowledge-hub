import {
  Controller,
  Get,
  Param,
  NotFoundException,
  ParseUUIDPipe,
} from '@nestjs/common';
import { UsersService, userWithoutPassword } from './user.service';

@Controller('user')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  findAllUsers(): userWithoutPassword[] {
    return this.usersService.getUsers();
  }

  @Get(':id')
  findUserById(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): userWithoutPassword {
    const user = this.usersService.getUser(id);

    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

    return user;
  }
}
