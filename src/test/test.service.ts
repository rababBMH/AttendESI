// src/test/test.service.ts
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateTestDto } from './dto/create-test.dto';
import { firebaseAdmin } from '../config/firebase.config';


@Injectable()
export class TestService {
  constructor(private prisma: PrismaService) {}
private cleanTopic(name: string): string {
    return name.trim().replace(/\s+/g, '_').replace(/[^a-zA-Z0-9-_.~%]/g, '');
  }
  

  async getMatieresByNiveauGroupsAndProf(
  niveau: string,
  specialite: string | null,
  groupes: string[], // مصفوفة من الأفواج المختارة من Flutter
  profAuthId: string
) {
  const niveauDecoded = decodeURIComponent(niveau).trim();
  const specialiteDecoded = specialite && specialite !== 'null' 
    ? decodeURIComponent(specialite).trim() 
    : null;

  // 1. جلب المواد التي يدرّسها الأستاذ في هذا المستوى/التخصص
  // مع تضمين سجلات التوقيت (Emplois du temps) للتحقق من الأفواج
  const matieres = await this.prisma.matiere.findMany({
    where: {
      professors_auth_ids: { has: profAuthId },
      situation: { equals: niveauDecoded, mode: 'insensitive' },
      ...(specialiteDecoded
        ? { specialite: { has: specialiteDecoded } }
        : {
            OR: [
              { specialite: { equals: [] } },
              { specialite: { equals: null } }
            ]
          }
      ),
    },
    include: {
      emploisDuTemps: {
        where: {
          professeur: { auth_id: profAuthId }
        },
        select: { groupe: true }
      }
    }
  });

  // 2. تطبيق منطق التقاطع (Intersection): 
  // المادة مقبولة فقط إذا كان الأستاذ يدرّسها لكل فوج من الأفواج المختارة (groupes)
  const matieresCommunes = matieres.filter(matiere => {
    // استخراج كافة الأفواج التي يدرّسها الأستاذ في هذه المادة
    const groupesEnseignes = matiere.emploisDuTemps.flatMap(e => e.groupe);
    
    // التحقق من أن كل فوج مختار موجود في قائمة الأفواج التي يدرّسها الأستاذ لهذه المادة
    return groupes.every(g => groupesEnseignes.includes(g));
  });

  // 3. تنسيق النتيجة النهائية
  return matieresCommunes.map(m => ({
    id: m.id,
    nom_matiere: m.nom_matiere,
  })).sort((a, b) => a.nom_matiere.localeCompare(b.nom_matiere));
}  


  async create(createTestDto: CreateTestDto, profAuthId: string) {
    const targetDate = new Date(createTestDto.date);

    // 1. التحقق من عدم تداخل المواعيد (Overlap Check)
    const overlappingTest = await this.prisma.test.findFirst({
      where: {
        date: targetDate,
        niveau: createTestDto.niveau,
        specialite: createTestDto.specialite || null,
        groupe: { hasSome: createTestDto.groupe }, // التأكد من نوع المصفوفة
        AND: [
          { heureDebut: { lt: createTestDto.heureFin } },
          { heureFin: { gt: createTestDto.heureDebut } }
        ]
      },
    });

    if (overlappingTest) {
      throw new ConflictException(
        `Conflit d'horaire : Un test (${overlappingTest.titre}) est déjà prévu.`
      );
    }

    // 2. جلب البيانات الأساسية لضمان وجودها وصياغة الإشعار
    const [prof, matiere] = await Promise.all([
      this.prisma.professeur.findUnique({ where: { auth_id: profAuthId } }),
      this.prisma.matiere.findUnique({ where: { id: createTestDto.matiereId } })
    ]);

    if (!prof || !matiere) throw new NotFoundException("Données introuvables (Prof ou Matière)");

    const senderName = `M. ${prof.nom} ${prof.prenom}`;

    // 3. إنشاء الاختبار
    const test = await this.prisma.test.create({
      data: {
        dateAbsence: null, 
        titre: createTestDto.titre,
        niveau: createTestDto.niveau,
        specialite: createTestDto.specialite || null,
        type: "Test Normale",
        groupe: createTestDto.groupe,
        matiereId: createTestDto.matiereId,
        date: targetDate,
        heureDebut: createTestDto.heureDebut,
        heureFin: createTestDto.heureFin,
        salle: createTestDto.salle,
        profId: profAuthId,
      }
    });

    // 4. تنسيق الإشعار وإرساله
    const dateFormatted = targetDate.toLocaleDateString('fr-FR', {
      day: 'numeric', month: 'long', year: 'numeric',
    });

    // تنظيف اسم الـ Topic لتجنب خطأ Malformed Topic
    let topic = this.cleanTopic(createTestDto.niveau);
    if (createTestDto.specialite) topic += `_${this.cleanTopic(createTestDto.specialite)}`;

    const notificationTitle = `📝 ${test.titre}`;
    const notificationContent = 
      `📚 Module: ${matiere.nom_matiere}\n` +
      `📅 Date: ${dateFormatted}\n` +
      `🕒 Horaire: ${test.heureDebut} à ${test.heureFin}\n` +
      `👤 Par: ${senderName}\n` +
      `📍 Cible: ${test.niveau} ${test.specialite || ''}`+
      `📍 Salle: ${test.salle}\n`;

    const fcmMessage = {
      notification: { title: notificationTitle, body: notificationContent },
      topic: topic,
      data: { type: 'TEST_NOTIFICATION', testId: test.id.toString() },
    };

    try {
      await firebaseAdmin.messaging().send(fcmMessage);
      await this.prisma.notification.create({
        data: {
          title: notificationTitle,
          content: notificationContent,
          from: senderName,
          auth_sender: profAuthId,
          targetSituation: test.niveau,
          targetGroup: test.groupe, // حفظ المصفوفة كاملة
          isGlobal: false, 
        }
      });
    } catch (error) {
      console.error('FCM/DB Notification Error:', error);
    }

    return test;
  }
  

 async getEligibleAbsentsForRemplacement(
    matiereId: number,
    dateAbsence: string,
    niveau: string,
    specialite: string,
    groupIds: number[],
  ) {
    const targetDate = new Date(dateAbsence);

   
    const absenceRecords = await this.prisma.absence.findMany({
      where: {
        matiereId: matiereId,
        dateAbsence: targetDate,
        groupe: { in: groupIds },
      },
      select: { absences: true },
    });

   
    const allAbsentIds = [...new Set(absenceRecords.flatMap((r) => r.absences))];

    if (allAbsentIds.length === 0) return [];

   
    const validJustifs = await this.prisma.justificatif.findMany({
      where: {
        studentAuthId: { in: allAbsentIds },
        status: 'Valide',
        matiereIds: { has: matiereId },
        dateAbsenceDebut: { lte: targetDate },
        dateAbsenceFin: { gte: targetDate },
      },
      select: { studentAuthId: true },
    });

    const eligibleStudentIds = validJustifs.map((j) => j.studentAuthId);

    if (eligibleStudentIds.length === 0) return [];

    // 3. جلب بيانات الطلاب النهائية مع الفلترة بالمستوى والتخصص
    return await this.prisma.etudiant.findMany({
      where: {
        auth_id: { in: eligibleStudentIds },
        situation: niveau,
        specialite: specialite,
        groupe: { in: groupIds }
      },
      
    });
  }
  async createRemplacement(dto: any, profAuthId: string) {
  // 1. جلب بيانات الأستاذ والمادة للتنسيق
  const [prof, matiere] = await Promise.all([
    this.prisma.professeur.findUnique({ where: { auth_id: profAuthId } }),
    this.prisma.matiere.findUnique({ where: { id: dto.matiereId } })
  ]);

  const senderName = `M. ${prof?.nom} ${prof?.prenom}`;

  // 2. حفظ التعويض في جدول Test
  const remplacement = await this.prisma.test.create({
    data: {
      titre: dto.titre,
      type: "Remplacement", // تحديد النوع
      niveau: dto.niveau,
      specialite: dto.specialite,
      groupe: dto.groupIds.map(Number), // مصفوفة المجموعات
      targetStudentIds: dto.targetStudentIds, // الطلاب المختارين فقط
      matiereId: dto.matiereId,
      date: new Date(dto.date),
      dateAbsence: new Date(dto.dateAbsence),
      heureDebut: dto.heureDebut,
      heureFin: dto.heureFin,
      salle: dto.salle,
      profId: profAuthId,
    }
  });

  // 3. صياغة الرسالة المفصلة
  const dateStr = new Date(dto.date).toLocaleDateString('fr-FR');
  const detailedBody = 
    `📢 Remplacement Test: ${dto.titre}\n` +
    `📚 Module: ${matiere?.nom_matiere}\n` +
    `📅 Date: ${dateStr} \n` +
    `🕒 Horaire: ${dto.heureDebut} à ${dto.heureFin}\n`+
    `📍 Salle: ${dto.salle}\n` +
    `👤 Par: ${senderName}`;

  // 4. إرسال التنبيهات (FCM)
  // ملاحظة: بما أن الإرسال لمجموعة محددة من الطلاب، يفضل استخدام tokens 
  // أو إرسالها لـ Topic المجموعة مع فلترة في Flutter، 
  // ولكن هنا سنرسلها كـ Notification عامة للمستهدفين
  const fcmMessage = {
    notification: { title: "Remplacement d'Examen", body: detailedBody },
    // نستخدم Topic المستوى أو التخصص للتنبيه السريع
    topic: dto.niveau.replace(/\s+/g, '_'), 
    data: { type: 'REMPLACEMENT', testId: remplacement.id.toString() }
  };

  try {
    await firebaseAdmin.messaging().send(fcmMessage);

    // 5. حفظ التنبيه في جدول Notification لكي يظهر في Inbox الطالب
    await this.prisma.notification.create({
      data: {
        title: "Remplacement d'Examen",
        content: detailedBody,
        from: senderName,
        auth_sender: profAuthId,
        targetSituation: dto.niveau,
        targetStudentId: dto.targetStudentIds,
        isGlobal: false,
      }
    });
  } catch (e) { console.error("FCM Error", e); }

  return remplacement;
}
}