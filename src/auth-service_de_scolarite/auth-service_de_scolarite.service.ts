import { Injectable } from '@nestjs/common';
import { CreateAuthServiceDeScolariteDto } from './dto/create-auth-service_de_scolarite.dto';
import {EnseignantService} from '../auth-prof/auth-prof.service';
@Injectable()
export class AuthServiceDeScolariteService {
  constructor(private readonly enseignantService: EnseignantService) {}
  ////LogIn SERVICE DE SCOLARITE
  async logIn(createAuthServiceDeScolariteDto: CreateAuthServiceDeScolariteDto) {
    return this.enseignantService.loginProf(createAuthServiceDeScolariteDto);
  }

  ////LogOut SERVICE DE SCOLARITE
  async logOut() {
    return this.enseignantService.logoutProf();
  }

  ////Sync SERVICE DE SCOLARITE
  async sync() {
    return await this.enseignantService.syncProfToAuth();
  }
}
