import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    super({
      datasources: {
        db: { url: process.env.DATABASE_URL },
      },
      log: ['error', 'warn'],
    });
  }
  async onModuleInit() {
    // اختياري: لا تقومي باستدعاء $connect يدوياً إذا كانت تسبب Timeout
    // Prisma ستتصل تلقائياً عند أول استعلام
    try {
      await this.$connect();
      console.log('✅ Connected to Supabase Database');
    } catch (error) {
      console.error('❌ Database connection failed:', error);
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}