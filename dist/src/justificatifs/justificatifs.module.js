"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JustificatifsModule = void 0;
const common_1 = require("@nestjs/common");
const justificatifs_service_1 = require("./justificatifs.service");
const justificatifs_controller_1 = require("./justificatifs.controller");
const prisma_service_1 = require("../prisma.service");
const supabase_service_1 = require("../auth-student/auth/supabase/supabase.service");
let JustificatifsModule = class JustificatifsModule {
};
exports.JustificatifsModule = JustificatifsModule;
exports.JustificatifsModule = JustificatifsModule = __decorate([
    (0, common_1.Module)({
        controllers: [justificatifs_controller_1.JustificatifsController],
        providers: [justificatifs_service_1.JustificatifsService, supabase_service_1.SupabaseService, prisma_service_1.PrismaService, justificatifs_service_1.SupabaseServiceJ],
    })
], JustificatifsModule);
//# sourceMappingURL=justificatifs.module.js.map