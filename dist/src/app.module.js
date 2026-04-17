"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const auth_module_1 = require("./auth-student/auth.module");
const config_1 = require("@nestjs/config");
const supabase_service_1 = require("./auth-student/auth/supabase/supabase.service");
const auth_prof_module_1 = require("./auth-prof/auth-prof.module");
const auth_service_de_scolarite_module_1 = require("./auth-service_de_scolarite/auth-service_de_scolarite.module");
const auth_admin_module_1 = require("./auth-admin/auth-admin.module");
const prisma_service_1 = require("./prisma.service");
const get_profile_module_1 = require("./get-profile/get-profile.module");
const notifications_module_1 = require("./notifications/notifications.module");
const contacter_admin_module_1 = require("./contacter-admin/contacter-admin.module");
const justificatifs_module_1 = require("./justificatifs/justificatifs.module");
const emploi_module_1 = require("./emploi/emploi.module");
const absence_module_1 = require("./absence/absence.module");
const test_module_1 = require("./test/test.module");
const scolarite_function_module_1 = require("./scolarite-function/scolarite-function.module");
const admin_module_1 = require("./admin/admin.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [auth_module_1.AuthModule, config_1.ConfigModule.forRoot({
                isGlobal: true,
            }), auth_prof_module_1.AuthProfModule, scolarite_function_module_1.ScolariteFunctionModule, auth_service_de_scolarite_module_1.AuthServiceDeScolariteModule, auth_admin_module_1.AuthAdminModule, get_profile_module_1.GetProfileModule, notifications_module_1.NotificationsModule, contacter_admin_module_1.ContacterAdminModule, justificatifs_module_1.JustificatifsModule, emploi_module_1.EmploiModule, absence_module_1.AbsenceModule, test_module_1.TestModule, admin_module_1.AdminModule],
        controllers: [app_controller_1.AppController],
        providers: [app_service_1.AppService, supabase_service_1.SupabaseService, prisma_service_1.PrismaService],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map