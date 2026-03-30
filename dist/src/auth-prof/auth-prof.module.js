"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthProfModule = void 0;
const common_1 = require("@nestjs/common");
const auth_prof_service_1 = require("./auth-prof.service");
const auth_prof_controller_1 = require("./auth-prof.controller");
const prisma_service_1 = require("../prisma.service");
const supabase_service_1 = require("../auth-student/auth/supabase/supabase.service");
const auth_service_1 = require("../auth-student/auth.service");
let AuthProfModule = class AuthProfModule {
};
exports.AuthProfModule = AuthProfModule;
exports.AuthProfModule = AuthProfModule = __decorate([
    (0, common_1.Module)({
        controllers: [auth_prof_controller_1.AuthProfController],
        providers: [auth_prof_service_1.EnseignantService, supabase_service_1.SupabaseService, prisma_service_1.PrismaService, auth_service_1.AuthService],
    })
], AuthProfModule);
//# sourceMappingURL=auth-prof.module.js.map