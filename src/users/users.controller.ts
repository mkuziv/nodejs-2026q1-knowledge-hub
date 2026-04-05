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
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto, UpdatePasswordDto } from './dto/user-dto';
import { PublicUser } from './users.model';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('users')
@Controller('user')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  findAllUsers(): PublicUser[] {
    return this.usersService.getUsers();
  }

  @Get(':id')
  findUserById(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): PublicUser {
    const user = this.usersService.getUser(id);

    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

    return user;
  }

  @Post()
  create(@Body() createUserDto: CreateUserDto): PublicUser {
    const userToReturn = this.usersService.createUser(createUserDto);
    return userToReturn;
  }

  @Put(':id')
  updatePassword(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: UpdatePasswordDto,
  ): PublicUser {
    return this.usersService.updatePassword(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteUser(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): void {
    this.usersService.deleteUser(id);
  }
}
