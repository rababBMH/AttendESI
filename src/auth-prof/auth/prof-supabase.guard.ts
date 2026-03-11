// src/auth-prof/auth/supabase/supabase-prof.guard.ts
import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { SupabaseService } from '../../auth-student/auth/supabase/supabase.service';

@Injectable()
export class SupabaseProfGuard implements CanActivate {
  constructor(
    private readonly supabaseService: SupabaseService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    const authHeader = request.headers['authorization'];
    if (!authHeader) throw new UnauthorizedException('Token manquant');

    const token = authHeader.split(' ')[1];
    const { data: { user }, error } = await this.supabaseService.client.auth.getUser(token);
    if (error || !user) throw new UnauthorizedException('Token invalide ou expiré');

    // ✅ cherche dans table professeur
    const prof = await this.prisma.professeur.findFirst({
      where: {
        OR: [
          { auth_id: user.id },
          { email: user.email },
        ],
      },
      select: { id_prof: true, nom: true, prenom: true, email: true, role: true, auth_id: true },
    });

    if (!prof) throw new UnauthorizedException('Professeur introuvable');

    // Lier auth_id si NULL
    if (!prof.auth_id) {
      await this.prisma.professeur.update({
        where: { id_prof: prof.id_prof },
        data: { auth_id: user.id },
      });
    }

    request.user = {
      ...user,
      profId: prof.id_prof,
      nom: prof.nom,
      prenom: prof.prenom,
      role: prof.role,
    };

    return true;
  }
}