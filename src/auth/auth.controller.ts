import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthCredentialsDto } from './dto/create-auth.dto';
import { ApiBody, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SupabaseAuthGuard } from './auth/supabase/supabase.guard';

@Controller('authStudent')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
////LOGIN STUDENT
  @Post('logIn')
  @ApiOperation({ summary: 'Login and receive a JWT token' })
  @ApiBody({ type: AuthCredentialsDto })
  @ApiResponse({ status: 200, description: 'Login successful, returns JWT' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  findAll(@Body() AuthCredentialsDto: AuthCredentialsDto) {
    return this.authService.loginStudent(AuthCredentialsDto);
  }

////REFRESH TOKEN
@Post('refresh')
  @ApiOperation({ summary: 'Refresh the JWT token' })
  async refresh(@Body('refreshToken') refreshToken: string) {
    return await this.authService.refresh(refreshToken);
  }
///LOGOUT STUDENT
  @UseGuards(SupabaseAuthGuard) 
  @Post('logOut')
  @ApiOperation({ summary: 'Logout the current user' })
  @ApiResponse({ status: 200, description: 'Logout successful' })
  @ApiResponse({ status: 401, description: 'Unauthorized - invalid token' })
  async logOut() {
    return this.authService.logoutStudent();
  }

  @Post('sync-students')
  @ApiOperation({ summary: 'Sync all students from DB to Supabase Auth' })
  async sync() {
    return await this.authService.syncStudentsToAuth();
  }
}


