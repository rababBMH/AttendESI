"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthAdminModule = void 0;
const common_1 = require("@nestjs/common");
const auth_admin_service_1 = require("./auth-admin.service");
const auth_admin_controller_1 = require("./auth-admin.controller");
const supabase_service_1 = require("../auth-student/auth/supabase/supabase.service");
const prisma_service_1 = require("../prisma.service");
const auth_prof_service_1 = require("../auth-prof/auth-prof.service");
const auth_service_1 = require("../auth-student/auth.service");
let AuthAdminModule = class AuthAdminModule {
};
exports.AuthAdminModule = AuthAdminModule;
exports.AuthAdminModule = AuthAdminModule = __decorate([
    (0, common_1.Module)({
        controllers: [auth_admin_controller_1.AuthAdminController],
        providers: [auth_admin_service_1.AuthAdminService, supabase_service_1.SupabaseService, prisma_service_1.PrismaService, auth_prof_service_1.EnseignantService, auth_service_1.AuthService],
    })
], AuthAdminModule);
//# sourceMappingURL=auth-admin.module.js.map