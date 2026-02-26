import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { AuthProfService } from './auth-prof.service';
import { CreateAuthProfDto } from './dto/create-auth-prof.dto';
import { UpdateAuthProfDto } from './dto/update-auth-prof.dto';

@Controller('auth-prof')
export class AuthProfController {
  constructor(private readonly authProfService: AuthProfService) {}

  @Post()
  create(@Body() createAuthProfDto: CreateAuthProfDto) {
    return this.authProfService.create(createAuthProfDto);
  }

  @Get()
  findAll() {
    return this.authProfService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.authProfService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateAuthProfDto: UpdateAuthProfDto) {
    return this.authProfService.update(+id, updateAuthProfDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.authProfService.remove(+id);
  }
}
