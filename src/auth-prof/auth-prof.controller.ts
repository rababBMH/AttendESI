import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { EnseignantService } from './auth-prof.service';
import { CreateAuthProfDto, ResetPasswordDto } from './dto/create-auth-prof.dto';
import { UpdateAuthProfDto } from './dto/update-auth-prof.dto';
import { ApiBody, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SupabaseAuthGuard } from '../auth-student/auth/supabase/supabase.guard';
import { RefreshTokenDto, SendOtpDto, VerifyOtpDto } from '../auth-student/dto/create-auth.dto';

@Controller('auth-prof')
export class AuthProfController {
  constructor(private readonly authProfService: EnseignantService) {}

  ////LOGIN PROFESSEUR
    @Post('logIn')
    @ApiOperation({ summary: 'Login and receive a JWT token' })
    @ApiBody({ type: CreateAuthProfDto })
    @ApiResponse({ status: 200, description: 'Login successful, returns JWT' })
    @ApiResponse({ status: 401, description: 'Invalid credentials' })
    findAll(@Body() AuthCredentialsDto: CreateAuthProfDto) {
      return this.authProfService.loginProf(AuthCredentialsDto);
    }

    ////REFRESH TOKEN
    @Post('refresh')
    @ApiOperation({ summary: 'Refresh access token' })
    async refresh(@Body() refreshTokenDto: RefreshTokenDto) { 
      return await this.authProfService.refreshToken(refreshTokenDto.refresh_token);
    }
    
    ////LOGOUT PROFESSEUR
      @UseGuards(SupabaseAuthGuard) 
      @Post('logOut')
      @ApiOperation({ summary: 'Logout the current user' })
      @ApiResponse({ status: 200, description: 'Logout successful' })
      @ApiResponse({ status: 401, description: 'Unauthorized - invalid token' })
      async logOut() {
        return this.authProfService.logoutProf();
      }

      ////SYNC PROFESSORS
  @Post('sync-professors')
  @ApiOperation({ summary: 'Sync all professors from DB to Supabase Auth' })
  async sync() {
    return await this.authProfService.syncProfToAuth();
  }

  @Post('send-otp')
  sendOtp(@Body() sendOtpDto: SendOtpDto) {
    return this.authProfService.sendOtp(sendOtpDto);
  }

  @Post('verify-otp')
  verifyOtp(@Body() verifyOtpDto: VerifyOtpDto) {
    return this.authProfService.verifyOtp(verifyOtpDto);
  }

  @Post('reset-password')
  resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    return this.authProfService.resetPassword(resetPasswordDto);
  }
}
