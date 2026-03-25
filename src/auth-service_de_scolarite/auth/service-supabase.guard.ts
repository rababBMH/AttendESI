// src/auth-service_de_scolarite/auth/supabase-scolarite.guard.ts
import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { SupabaseService } from '../../auth-student/auth/supabase/supabase.service';
import { PrismaService } from '../../prisma.service';

@Injectable()
export class SupabaseScolariteGuard implements CanActivate {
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

    // ✅ Chercher uniquement dans ServiceScolarite
    const scolarite = await this.prisma.serviceScolarite.findFirst({
      where: {
        OR: [
          { auth_id: user.id },
          { email: user.email },
        ],
      },
      select: {
        id: true,
        nom: true,
        prenom: true,
        email: true,
        role: true,
        auth_id: true,
        niveaux_autorises: true, // ✅
      },
    });

    if (!scolarite) {
      throw new UnauthorizedException('Accès refusé — compte scolarité introuvable');
    }

    if (!scolarite.auth_id) {
      await this.prisma.serviceScolarite.update({
        where: { id: scolarite.id },
        data: { auth_id: user.id },
      });
    }

    request.user = {
      ...user,
      scolariteId: scolarite.id,
      nom: scolarite.nom,
      prenom: scolarite.prenom,
      role: scolarite.role,
      niveaux_autorises: scolarite.niveaux_autorises, // ✅
    };

    return true;
  }
}