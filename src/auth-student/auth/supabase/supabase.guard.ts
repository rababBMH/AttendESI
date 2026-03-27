import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { SupabaseService } from './supabase.service';
import { PrismaService } from '../../../prisma.service';

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  constructor(
    private readonly supabaseService: SupabaseService,
    private readonly prisma: PrismaService, 
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    
    const authHeader = request.headers['authorization'];
    if (!authHeader) {
      console.log('No Authorization header found');
      throw new UnauthorizedException('il y a un problème avec le token');
    }

    const token = authHeader.split(' ')[1];

    // 2. Vérification du token via Supabase
    const { data: { user }, error } = await this.supabaseService.client.auth.getUser(token);

    if (error || !user) {
      console.log('Supabase Auth Error:', error?.message);
      throw new UnauthorizedException('Le token est invalide ou a expiré');
    }
    // ✅ NOUVEAU : récupérer studentId et groupe depuis la BDD
    const student = await this.prisma.etudiant.findFirst({
      where: { auth_id: user.id },
      select: { id: true, groupe: true, nom: true, prenom: true, email: true, role: true },
    });

    if (!student) {
      throw new UnauthorizedException('Étudiant introuvable');
    }

    // ✅ NOUVEAU : attacher studentId et groupe au request
    request.user = {
      ...user,
      studentId: student.id,
      groupe: student.groupe,
      nom: student.nom,
      prenom: student.prenom,
      role: student.role,
    };

    request.user = user;

    return true; 
  }
}