"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthServiceDeScolariteModule = void 0;
const common_1 = require("@nestjs/common");
const auth_service_de_scolarite_service_1 = require("./auth-service_de_scolarite.service");
const auth_service_de_scolarite_controller_1 = require("./auth-service_de_scolarite.controller");
const supabase_service_1 = require("../auth-student/auth/supabase/supabase.service");
const prisma_service_1 = require("../prisma.service");
const auth_prof_service_1 = require("../auth-prof/auth-prof.service");
const auth_service_1 = require("../auth-student/auth.service");
const service_supabase_guard_1 = require("./auth/service-supabase.guard");
let AuthServiceDeScolariteModule = class AuthServiceDeScolariteModule {
};
exports.AuthServiceDeScolariteModule = AuthServiceDeScolariteModule;
exports.AuthServiceDeScolariteModule = AuthServiceDeScolariteModule = __decorate([
    (0, common_1.Module)({
        controllers: [auth_service_de_scolarite_controller_1.AuthServiceDeScolariteController],
        providers: [auth_service_de_scolarite_service_1.AuthServiceDeScolariteService, supabase_service_1.SupabaseService, service_supabase_guard_1.SupabaseScolariteGuard, prisma_service_1.PrismaService, auth_prof_service_1.EnseignantService, auth_service_1.AuthService],
    })
], AuthServiceDeScolariteModule);
//# sourceMappingURL=auth-service_de_scolarite.module.js.map