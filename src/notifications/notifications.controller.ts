import { Controller, Get, Post, Body, Patch, Param, Delete, Req ,UseGuards} from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { UpdateNotificationDto } from './dto/update-notification.dto';
import { SupabaseAuthGuard } from '../auth-student/auth/supabase/supabase.guard';
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  // @Post('send')
  // @ApiBearerAuth()
  // @ApiResponse({ status: 201, description: 'Notification envoyée avec succès.' })
  // @ApiResponse({ status: 401, description: 'Non autorisé.' })
  // @UseGuards(SupabaseAuthGuard) 
  // async create(@Body() createDto: CreateNotificationDto, @Req() req) {
  //   const authId = req.user.id;
  //   return this.notificationsService.sendNotification(createDto, authId );
  // }

  @Get('my-inbox')
  @ApiBearerAuth()
  @ApiResponse({ status: 201, description: 'Historique de Notifications :' })
  @ApiResponse({ status: 401, description: 'Non autorisé.' })
  @UseGuards(SupabaseAuthGuard)
  async findAll(@Req() req) {
    return this.notificationsService.getHistory(req.user.id);
  }
}
