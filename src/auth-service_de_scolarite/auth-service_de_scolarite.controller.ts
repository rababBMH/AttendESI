import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { AuthServiceDeScolariteService } from './auth-service_de_scolarite.service';
import { CreateAuthServiceDeScolariteDto, ResetPasswordDto } from './dto/create-auth-service_de_scolarite.dto';
import { UpdateAuthServiceDeScolariteDto } from './dto/update-auth-service_de_scolarite.dto';
import { ApiBody, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SupabaseAuthGuard } from '../auth-student/auth/supabase/supabase.guard';

@Controller('auth-service-de-scolarite')
export class AuthServiceDeScolariteController {
  constructor(private readonly authServiceDeScolariteService: AuthServiceDeScolariteService) {}

 ////LOGIN SERVICE DE SCOLARITE
    @Post('logIn')
    @ApiOperation({ summary: 'Login and receive a JWT token' })
    @ApiBody({ type: CreateAuthServiceDeScolariteDto })
    @ApiResponse({ status: 200, description: 'Login successful, returns JWT' })
    @ApiResponse({ status: 401, description: 'Invalid credentials' })
    findAll(@Body() AuthCredentialsDto: CreateAuthServiceDeScolariteDto) {
      return this.authServiceDeScolariteService.loginScolarite(AuthCredentialsDto);
    }

    ////LOGOUT PROFESSEUR
      @UseGuards(SupabaseAuthGuard) 
      @Post('logOut')
      @ApiOperation({ summary: 'Logout the current user' })
      @ApiResponse({ status: 200, description: 'Logout successful' })
      @ApiResponse({ status: 401, description: 'Unauthorized - invalid token' })
      async logOut() {
        return this.authServiceDeScolariteService.logOut();
      }

      ////SYNC PROFESSORS
  @Post('sync-professors')
  @ApiOperation({ summary: 'Sync all professors from DB to Supabase Auth' })
  async sync() {
    return await this.authServiceDeScolariteService.sync();
  }

  @Post('send-otp')
  sendOtp(@Body('email') email: string) {
    return this.authServiceDeScolariteService.sendOTP(email);
  }

  @Post('verify-otp')
  verifyOtp(@Body() verifyOtpDto: { email: string; otp: string }) {
    return this.authServiceDeScolariteService.verifyOTP(verifyOtpDto.email, verifyOtpDto.otp);
  }

  @Post('reset-password')
  resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    return this.authServiceDeScolariteService.resetPassword(resetPasswordDto);
  }
}
