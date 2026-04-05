import {
  Controller,
  Get,
  Param,
  NotFoundException,
  ParseUUIDPipe,
  Body,
  Post,
  Put,
  Delete,
} from '@nestjs/common';
import { UsersService, userWithoutPassword } from './user.service';
import { CreateUserDto, UpdatePasswordDto } from './dto/user-dto';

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

  @Post()
  create(@Body() createUserDto: CreateUserDto): userWithoutPassword {
    const userToReturn = this.usersService.createUser(createUserDto);
    return userToReturn;
  }

  @Put(':id')
  updatePassword(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: UpdatePasswordDto,
  ): userWithoutPassword {
    return this.usersService.updatePassword(id, dto);
  }

  @Delete(':id')
  deleteUser(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): void {
    this.usersService.deleteUser(id);
  }
}
