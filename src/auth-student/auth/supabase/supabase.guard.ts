import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { SupabaseService } from './supabase.service';

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  constructor(private readonly supabaseService: SupabaseService) {}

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


    request.user = user;

    return true; 
  }
}