import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { AuthServiceDeScolariteService } from './auth-service_de_scolarite.service';
import { CreateAuthServiceDeScolariteDto, ResetPasswordDto } from './dto/create-auth-service_de_scolarite.dto';
import { RefreshTokenDto, SendOtpDto, VerifyOtpDto } from '../auth-student/dto/create-auth.dto';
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
////REFRESH TOKEN
@Post('refresh')
@ApiOperation({ summary: 'Refresh access token' })
async refresh(@Body() refreshTokenDto: RefreshTokenDto) { 
  return await this.authServiceDeScolariteService.refreshToken(refreshTokenDto.refresh_token);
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
  sendOtp(@Body() sendOtpDto: SendOtpDto) {
    return this.authServiceDeScolariteService.sendOTP(sendOtpDto);
  }

  @Post('verify-otp')
  verifyOtp(@Body() verifyOtpDto: VerifyOtpDto) {
    return this.authServiceDeScolariteService.verifyOTP(verifyOtpDto);
  }

  @Post('reset-password')
  resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    return this.authServiceDeScolariteService.resetPassword(resetPasswordDto);
  }
}
