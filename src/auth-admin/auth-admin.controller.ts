import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { AuthAdminService } from './auth-admin.service';
import { CreateAuthAdminDto, ResetPasswordDto } from './dto/create-auth-admin.dto';
import { UpdateAuthAdminDto } from './dto/update-auth-admin.dto';
import { ApiBody, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SupabaseAuthGuard } from '../auth-student/auth/supabase/supabase.guard';
import { RefreshTokenDto, SendOtpDto, VerifyOtpDto } from '../auth-student/dto/create-auth.dto';


@Controller('auth-admin')
export class AuthAdminController {
  constructor(private readonly authAdminService: AuthAdminService) {}

  @Post('logIn')
  @ApiOperation({ summary: 'Login and receive a JWT token' })
  @ApiBody({ type: CreateAuthAdminDto })
  @ApiResponse({ status: 200, description: 'Login successful, returns JWT' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  logIn(@Body() authCredentialsDto: CreateAuthAdminDto) {
    return this.authAdminService.loginAdmin(authCredentialsDto);
  }

  ////REFRESH TOKEN
  @Post('refresh')
  @ApiOperation({ summary: 'Refresh access token' })
  async refresh(@Body() refreshTokenDto: RefreshTokenDto) { 
    return await this.authAdminService.refreshToken(refreshTokenDto.refresh_token);
  }
  
  @Post('logOut')
  @UseGuards(SupabaseAuthGuard)
  @ApiOperation({ summary: 'Logout the current user' })
  @ApiResponse({ status: 200, description: 'Logout successful' })
  @ApiResponse({ status: 401, description: 'Unauthorized - invalid token' })
  logOut() {
    return this.authAdminService.logOut();
  }

  @Post('sync')
  sync() {
    return this.authAdminService.sync();
  }

  @Post('send-otp')
  sendOtp(@Body() sendOtpDto: SendOtpDto) {
    return this.authAdminService.sendOtp(sendOtpDto);
  }

  @Post('verify-otp')
  verifyOtp(@Body() verifyOtpDto: VerifyOtpDto) {
    return this.authAdminService.verifyOtp(verifyOtpDto);
  }

  @Post('reset-password')
  resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    return this.authAdminService.resetPassword(resetPasswordDto);
  }}
