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
exports.AppService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("./prisma.service");
const supabase_service_1 = require("./auth-student/auth/supabase/supabase.service");
let AppService = class AppService {
    prisma;
    supabase;
    constructor(prisma, supabase) {
        this.prisma = prisma;
        this.supabase = supabase;
    }
    async onModuleInit() {
        console.log('🚀 Checking for unsynced users across all tables...');
        await this.syncAll();
    }
    isValidUUID(uuid) {
        const regex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
        return regex.test(uuid);
    }
    async syncAll() {
        try {
            await this.syncTable('etudiant', 'student');
            await this.syncTable('professeur', 'teacher');
            await this.syncTable('admin', 'admin');
            await this.syncTable('serviceScolarite', 'admin_scolarite');
            console.log('✅ Master Sync process finished.');
        }
        catch (error) {
            console.error('❌ Master Sync failed:', error);
        }
    }
    async syncTable(modelName, role) {
        const prismaModel = modelName.charAt(0).toLowerCase() + modelName.slice(1);
        const model = this.prisma[prismaModel];
        if (!model)
            return;
        const records = await model.findMany();
        for (const record of records) {
            if (!this.isValidUUID(record.id)) {
                console.log(`🔄 Syncing ${role}: ${record.email}...`);
                const { data, error } = await this.supabase.client.auth.admin.createUser({
                    email: record.email,
                    password: record.password || 'Temp123456!',
                    email_confirm: true,
                    user_metadata: { role: role }
                });
                let userId = data?.user?.id;
                if (error && error.message.includes('already been registered')) {
                    const { data: userList } = await this.supabase.client.auth.admin.listUsers();
                    const existingUser = userList.users.find(u => u.email === record.email);
                    userId = existingUser?.id;
                }
                if (userId) {
                    try {
                        await this.prisma.$executeRawUnsafe(`UPDATE "${modelName}" SET auth_id = $1::uuid WHERE email = $2`, userId, record.email);
                        console.log(`✅ Successfully linked AuthID for: ${record.email}`);
                    }
                    catch (dbError) {
                        console.error(`❌ SQL Update failed for ${record.email}:`, dbError);
                    }
                }
            }
        }
    }
};
exports.AppService = AppService;
exports.AppService = AppService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        supabase_service_1.SupabaseService])
], AppService);
//# sourceMappingURL=app.service.js.map