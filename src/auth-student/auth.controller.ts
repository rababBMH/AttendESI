import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthCredentialsDto, RefreshTokenDto, ResetPasswordDto, SendOtpDto, VerifyOtpDto } from './dto/create-auth.dto';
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
@ApiOperation({ summary: 'Refresh access token' })
async refresh(@Body() refreshTokenDto: RefreshTokenDto) { // لاحظي استخدام الـ DTO هنا
  return await this.authService.refreshToken(refreshTokenDto.refresh_token);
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
////SYNC STUDENTS
  @Post('sync-students')
  @ApiOperation({ summary: 'Sync all students from DB to Supabase Auth' })
  async sync() {
    return await this.authService.syncStudentsToAuth();
  }
  /////SEND OTP
@Post('send-otp')
async sendOtp(@Body() sendOtpDto: SendOtpDto) {
  return this.authService.sendOtp(sendOtpDto.email);
}
///VERIFY OTP
@Post('verify-otp')
async verifyOtp(@Body() verifyOtpDto: VerifyOtpDto) {
  return this.authService.verifyResetOtp(verifyOtpDto.email, verifyOtpDto.otp);
}

//////RESET PASSWORD 

@Post('reset-password')
@ApiOperation({ summary: 'Réinitialiser le mot de passe' })
async resetPassword(@Body() resetDto: ResetPasswordDto) {
  return await this.authService.resetPassword(resetDto);
}
}


