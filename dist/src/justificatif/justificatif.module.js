"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JustificatifModule = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const justificatif_service_1 = require("./justificatif.service");
const justificatif_controller_1 = require("./justificatif.controller");
const prisma_service_1 = require("../prisma.service");
const auth_module_1 = require("../auth-student/auth.module");
let JustificatifModule = class JustificatifModule {
};
exports.JustificatifModule = JustificatifModule;
exports.JustificatifModule = JustificatifModule = __decorate([
    (0, common_1.Module)({
        imports: [
            platform_express_1.MulterModule.register({ dest: './uploads/justificatifs' }),
            auth_module_1.AuthModule,
        ],
        controllers: [justificatif_controller_1.JustificatifController],
        providers: [justificatif_service_1.JustificatifService, prisma_service_1.PrismaService],
    })
], JustificatifModule);
//# sourceMappingURL=justificatif.module.js.map