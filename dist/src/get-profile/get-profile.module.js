"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetProfileModule = void 0;
const common_1 = require("@nestjs/common");
const get_profile_service_1 = require("./get-profile.service");
const get_profile_controller_1 = require("./get-profile.controller");
const supabase_service_1 = require("../auth-student/auth/supabase/supabase.service");
const prisma_service_1 = require("../prisma.service");
let GetProfileModule = class GetProfileModule {
};
exports.GetProfileModule = GetProfileModule;
exports.GetProfileModule = GetProfileModule = __decorate([
    (0, common_1.Module)({
        controllers: [get_profile_controller_1.GetProfileController],
        providers: [get_profile_service_1.GetProfileService, supabase_service_1.SupabaseService, prisma_service_1.PrismaService],
    })
], GetProfileModule);
//# sourceMappingURL=get-profile.module.js.map