import {
  Controller,
  Get,
  Param,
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
import { NotFoundError } from 'src/common/errors/custom-errors';

@ApiTags('users')
@Controller('user')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  async findAllUsers(): Promise<PublicUser[]> {
    return this.usersService.getUsers();
  }

  @Get(':id')
  async findUserById(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): Promise<PublicUser> {
    const user = await this.usersService.getUser(id);

    if (!user) {
      throw new NotFoundError(`User with id ${id} not found`);
    }

    return user;
  }

  @Post()
  async create(@Body() createUserDto: CreateUserDto): Promise<PublicUser> {
    const userToReturn = await this.usersService.createUser(createUserDto);
    return userToReturn;
  }

  @Put(':id')
  async updatePassword(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: UpdatePasswordDto,
  ): Promise<PublicUser> {
    return this.usersService.updatePassword(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteUser(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): Promise<void> {
    await this.usersService.deleteUser(id);
  }
}
