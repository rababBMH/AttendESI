"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminModule = void 0;
const common_1 = require("@nestjs/common");
const admin_service_1 = require("./admin.service");
const admin_controller_1 = require("./admin.controller");
const prisma_service_1 = require("../prisma.service");
const supabase_service_1 = require("../auth-student/auth/supabase/supabase.service");
let AdminModule = class AdminModule {
};
exports.AdminModule = AdminModule;
exports.AdminModule = AdminModule = __decorate([
    (0, common_1.Module)({
        controllers: [admin_controller_1.AdminController, admin_controller_1.AdminControllerEtudiants, admin_controller_1.AdminControllerEnseignants, admin_controller_1.AdminControllerScolarite, admin_controller_1.AdminControllerEmploi, admin_controller_1.AdminControllerExclusion, admin_controller_1.AdminControllerProfil, admin_controller_1.AdminControllerNotification, admin_controller_1.AdminControllerSearch, admin_controller_1.AdminControllerImport],
        providers: [admin_service_1.AdminService, prisma_service_1.PrismaService, supabase_service_1.SupabaseService],
    })
], AdminModule);
//# sourceMappingURL=admin.module.js.map