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
    async getHistory(studentAuthId) {
        const student = await this.prisma.etudiant.findUnique({
            where: { auth_id: studentAuthId },
            select: {
                situation: true,
                groupe: true
            }
        });
        if (!student)
            throw new common_1.NotFoundException("Étudiant non trouvé");
        return await this.prisma.notification.findMany({
            where: {
                OR: [
                    { isGlobal: true },
                    { targetStudentId: { has: studentAuthId } },
                    {
                        AND: [
                            { targetSituation: student.situation },
                            {
                                OR: [
                                    { targetGroup: { has: student.groupe } },
                                    { targetGroup: { isEmpty: true } }
                                ]
                            }
                        ]
                    }
                ]
            },
            orderBy: { createdAt: 'desc' }
        });
    }
    async getProfessorNotifications(profAuthId) {
        const notifications = await this.prisma.notification.findMany({
            where: {
                targetStudentId: {
                    has: profAuthId
                }
            },
            orderBy: {
                createdAt: 'desc'
            },
        });
        return notifications.map(notif => ({
            id: notif.id,
            title: notif.title,
            content: notif.content,
            sender: "Administration",
            date: notif.createdAt,
        }));
    }
    async getScolariteNotifications(ScolariteAuthId) {
        const notifications = await this.prisma.notification.findMany({
            where: {
                targetStudentId: {
                    has: ScolariteAuthId
                }
            },
            orderBy: {
                createdAt: 'desc'
            },
        });
        return notifications.map(notif => ({
            id: notif.id,
            title: notif.title,
            content: notif.content,
            sender: "Administration",
            date: notif.createdAt,
        }));
    }
};
exports.NotificationsService = NotificationsService;
exports.NotificationsService = NotificationsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, supabase_service_1.SupabaseService])
], NotificationsService);
//# sourceMappingURL=notifications.service.js.map