import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { ContacterAdminService } from './contacter-admin.service';
import { CreateContacterAdminDto } from './dto/create-contacter-admin.dto';
import { UpdateContacterAdminDto } from './dto/update-contacter-admin.dto';
import { SupabaseAuthGuard } from '../auth-student/auth/supabase/supabase.guard';
import { ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { SupabaseProfGuard } from '../auth-prof/auth/prof-supabase.guard';

@Controller('contacter-admin')
export class ContacterAdminController {
  constructor(private readonly contacterAdminService: ContacterAdminService) {}

  @Post('send')
  @ApiBearerAuth()
  @UseGuards(SupabaseAuthGuard)
  @ApiResponse({ status: 201, description: 'Demande envoyée avec succès.' })
  @ApiResponse({ status: 401, description: 'Interdit - Accès non autorisé.' })
  async sendToAdmin(@Body() dto: CreateContacterAdminDto, @Req() req: any) {
    const authId = req.user.id;

    return this.contacterAdminService.createRequest(dto, authId);
  }

  @Post('sendProfToAdmin')
  @ApiBearerAuth()
  @UseGuards(SupabaseProfGuard)
  @ApiResponse({ status: 201, description: 'Demande envoyée avec succès.' })
  @ApiResponse({ status: 401, description: 'Interdit - Accès non autorisé.' })
  async sendToProfAdmin(@Body() dto: CreateContacterAdminDto, @Req() req: any) {
    const authId = req.user.id;

    return this.contacterAdminService.createProfRequest(dto, authId);
  }

}
