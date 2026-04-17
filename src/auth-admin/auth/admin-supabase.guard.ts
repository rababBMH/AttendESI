import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { SupabaseService } from '../../auth-student/auth/supabase/supabase.service';
import { PrismaService } from '../../prisma.service';

// ... نفس الاستيرادات

@Injectable()
export class SupabaseAdminGuard implements CanActivate {
  constructor(
    private readonly supabaseService: SupabaseService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    const authHeader = request.headers['authorization'];
    if (!authHeader) throw new UnauthorizedException('Token d\'administration manquant');

    // ❌ الخطأ كان هنا: كان token عبارة عن مصفوفة
    // ✅ التصحيح: نأخذ العنصر الثاني من المصفوفة (index 1) للحصول على التوكن فقط
    const token = authHeader.split(' ')[1]; 

    if (!token) throw new UnauthorizedException('Format du token invalide');

    // الآن token هو String، وسيعمل Supabase بشكل صحيح
    const { data: { user }, error } = await this.supabaseService.client.auth.getUser(token);
    
    if (error || !user) {
      console.error("Supabase Auth Error:", error?.message);
      throw new UnauthorizedException('Session admin invalide ou expirée');
    }

    const admin = await this.prisma.admin.findFirst({
      where: {
        OR: [
          { auth_id: user.id },
          { email: user.email },
        ],
      },
      select: {
        id: true,
        nom: true,
        email: true,
        role: true,
        auth_id: true,
      },
    });

    if (!admin) {
      throw new UnauthorizedException('Accès refusé — Ce compte n\'a pas de privilèges Administrateur');
    }

    if (!admin.auth_id) {
      await this.prisma.admin.update({
        where: { id: admin.id },
        data: { auth_id: user.id },
      });
    }

    request.user = {
      ...user,
      adminId: admin.id,
      nom: admin.nom,
      role: admin.role,
    };

    return true;
  }
}