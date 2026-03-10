"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const supabase_service_1 = require("../auth-student/auth/supabase/supabase.service");
let NotificationsService = class NotificationsService {
    prisma;
    supabase;
    constructor(prisma, supabase) {
        this.prisma = prisma;
        this.supabase = supabase;
    }
    async getSenderName(authId) {
        if (!authId) {
            console.warn("⚠️ Warning: authId is undefined. Using default sender.");
            return "Administration ESI-SBA";
        }
        const prof = await this.prisma.professeur.findUnique({
            where: {
                auth_id: authId
            },
            select: { nom: true, prenom: true }
        });
        if (prof)
            return `${prof.prenom} ${prof.nom}`;
        const admin = await this.prisma.admin.findUnique({
            where: { auth_id: authId }
        });
        return admin?.nom || "Administration ESI-SBA";
    }
    async sendNotification(dto, authId) {
        const senderName = await this.getSenderName(authId);
        console.log(`📤 Sending notification from: ${senderName} (authId: ${authId})`);
        return await this.prisma.notification.create({
            data: {
                title: dto.title,
                content: dto.content,
                from: senderName,
                targetStudentId: dto.target_student_id,
                targetGroup: dto.target_group,
                targetSituation: dto.target_situation,
                isGlobal: dto.is_global,
            },
        });
    }
    async getHistory(studentAuthId) {
        const student = await this.prisma.etudiant.findUnique({
            where: { auth_id: studentAuthId }
        });
        if (!student)
            return [];
        return await this.prisma.notification.findMany({
            where: {
                OR: [
                    { isGlobal: true },
                    { targetSituation: student.situation },
                    { targetGroup: student.groupe },
                    { targetStudentId: studentAuthId }
                ]
            },
            orderBy: { createdAt: 'desc' }
        });
    }
};
exports.NotificationsService = NotificationsService;
exports.NotificationsService = NotificationsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, supabase_service_1.SupabaseService])
], NotificationsService);
//# sourceMappingURL=notifications.service.js.map