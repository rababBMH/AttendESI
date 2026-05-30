// src/test/test.service.ts
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateTestDto } from './dto/create-test.dto';
import { firebaseAdmin } from '../config/firebase.config';
import * as admin from 'firebase-admin';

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


/**
   * 1. إنشاء اختبار عادي وإرسال إشعار مباشر لجميع الطلاب المستهدفين (بديل الـ Topic الفاشل)
   */
  async create(createTestDto: any, profAuthId: string) {
    const targetDate = new Date(createTestDto.date);

    // التحقق من عدم تداخل المواعيد (Overlap Check)
    const overlappingTest = await this.prisma.test.findFirst({
      where: {
        date: targetDate,
        niveau: createTestDto.niveau,
        specialite: createTestDto.specialite || null,
        groupe: { hasSome: createTestDto.groupe }, 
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

    // جلب بيانات الأستاذ والمادة بشكل تتابعي
    const prof = await this.prisma.professeur.findUnique({ where: { auth_id: profAuthId } });
    if (!prof) throw new NotFoundException("Professeur introuvable");

    const matiere = await this.prisma.matiere.findUnique({ where: { id: createTestDto.matiereId } });
    if (!matiere) throw new NotFoundException("Matière introuvable");

    const senderName = `M. ${prof.nom} ${prof.prenom}`;

    // إنشاء الاختبار في قاعدة البيانات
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

    // تنسيق محتوى الإشعار
    const dateFormatted = targetDate.toLocaleDateString('fr-FR', {
      day: 'numeric', month: 'long', year: 'numeric',
    });

    const notificationTitle = `📝 ${test.titre}`;
    const notificationContent = 
      `📚 Module: ${matiere.nom_matiere}\n` +
      `📅 Date: ${dateFormatted}\n` +
      `🕒 Horaire: ${test.heureDebut} à ${test.heureFin}\n` +
      `📍 Salle: ${test.salle}\n` +
      `👤 Par: ${senderName}`;

    // 🌟 خطوة الإنقاذ: جلب توكنات كل الطلاب المشتركين في هذا المستوى، التخصص، والأفواج المستهدفة
    try {
      const targetStudents = await this.prisma.etudiant.findMany({
        where: {
          situation: createTestDto.niveau,
          specialite: createTestDto.specialite || null,
          groupe: { in: createTestDto.groupe.map(Number) }, // فلترة بناءً على قائمة الأفواج المرسلة
          fcmToken: { not: null } // جلب فقط الطلاب الذين يملكون توكن مسجل
        },
        select: { fcmToken: true, auth_id: true }
      });

      console.log(`📡 [FCM] جاري إرسال إشعارات مباشرة لـ ${targetStudents.length} طالب مستهدف...`);

      // إرسال الإشعار لكل طالب بشكل مباشر ومضمون
      for (const student of targetStudents) {
        if (student.fcmToken) {
          try {
            const fcmMessage = {
              notification: { title: notificationTitle, body: notificationContent },
              token: student.fcmToken, // إرسال مباشر للجهاز مثل الـ Remplacement
              data: { 
                type: 'TEST_NOTIFICATION', 
                testId: String(test.id) 
              },
            };

            await admin.messaging().send(fcmMessage);
          } catch (fcmError) {
            console.error(`❌ فشل الإرسال المباشر للطالب ذو المعرف: ${student.auth_id}`);
          }
        }
      }

      console.log('✅ [FCM] تم الانتهاء من إرسال كافة الإشعارات المباشرة بنجاح!');

      // حفظ التنبيه في قاعدة البيانات للأرشيف الداخلي للتطبيق
      await this.prisma.notification.create({
        data: {
          title: notificationTitle,
          content: notificationContent,
          from: senderName,
          auth_sender: profAuthId,
          targetSituation: test.niveau,
          targetGroup: test.groupe, 
          isGlobal: false, 
        }
      });

    } catch (dbFcmError) {
      console.error('❌ حدث خطأ أثناء معالجة التوكنات الجماعية:', dbFcmError);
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
  // 1. Récupération des informations du prof et de la matière
  const [prof, matiere] = await Promise.all([
    this.prisma.professeur.findUnique({ where: { auth_id: profAuthId } }),
    this.prisma.matiere.findUnique({ where: { id: dto.matiereId } })
  ]);

  if (!prof || !matiere) {
    throw new NotFoundException("Professeur ou Matière introuvable.");
  }

  const senderName = `M. ${prof.nom} ${prof.prenom}`;
  const targetDate = new Date(dto.date);

  // 2. Vérification du conflit d'horaire pour la salle (Overlap Check)
  const overlappingTest = await this.prisma.test.findFirst({
    where: {
      date: targetDate,
      salle: dto.salle,
      AND: [
        { heureDebut: { lt: dto.heureFin } },
        { heureFin: { gt: dto.heureDebut } }
      ]
    },
  });

  if (overlappingTest) {
    throw new ConflictException(
      `Conflit d'horaire : La salle ${dto.salle} est déjà réservée pour (${overlappingTest.titre}).`
    );
  }

  // 3. Enregistrement du remplacement dans la table Test
  const remplacement = await this.prisma.test.create({
    data: {
      titre: dto.titre,
      type: "REMPLACEMENT", 
      niveau: dto.niveau,
      specialite: dto.specialite || null,
      groupe: dto.groupIds ? dto.groupIds.map(Number) : [], 
      targetStudentIds: dto.targetStudentIds || [], // Liste des UUIDs des étudiants spécifiques
      matiereId: dto.matiereId,
      date: targetDate,
      dateAbsence: dto.dateAbsence ? new Date(dto.dateAbsence) : null,
      heureDebut: dto.heureDebut,
      heureFin: dto.heureFin,
      salle: dto.salle,
      profId: profAuthId,
    }
  });

  // 4. Formatage du message de notification
  const dateStr = targetDate.toLocaleDateString('fr-FR', {
    day: 'numeric', month: 'long', year: 'numeric'
  });
  
  const detailedBody = 
    `📢 Remplacement d'Examen (Ciblé): ${dto.titre}\n` +
    `📚 Module: ${matiere.nom_matiere}\n` +
    `📅 Date: ${dateStr} \n` +
    `🕒 Horaire: ${dto.heureDebut} à ${dto.heureFin}\n`+
    `📍 Salle: ${dto.salle}\n` +
    `👤 Par: ${senderName}`;

  // 🌟 5. Envoi des notifications individuelles (Uniquement aux étudiants spécifiques)
  if (dto.targetStudentIds && dto.targetStudentIds.length > 0) {
    for (const studentAuthId of dto.targetStudentIds) {
      try {
        // Récupérer le token FCM de l'étudiant spécifique en utilisant la fonction corrigée
        const token = await this.getFcmToken(studentAuthId);
        
        if (token) {
          const fcmMessage = {
            notification: { title: "Remplacement d'Examen Individuel", body: detailedBody },
            token: token, // Envoi direct au device de l'étudiant
            data: { type: 'REMPLACEMENT', testId: remplacement.id.toString() }
          };
          
          await firebaseAdmin.messaging().send(fcmMessage);
          console.log(` Notification envoyée avec succès à l'étudiant: ${studentAuthId}`);
        }
      } catch (fcmError) {
        console.error(`❌ Échec d'envoi FCM pour l'étudiant ${studentAuthId}:`, fcmError);
      }
    }
  }

  // 6. Sauvegarde de la notification dans la DB pour l'historique (Inbox)
  try {
    await this.prisma.notification.create({
      data: {
        title: "Remplacement d'Examen Spécifique",
        content: detailedBody,
        from: senderName,
        auth_sender: profAuthId,
        targetSituation: dto.niveau,
        targetStudentId: dto.targetStudentIds, // Sauvegarde de la liste pour filtrage dans l'App
        isGlobal: false,
      }
    });
  } catch (dbError) {
    console.error("Erreur lors de la sauvegarde de la notification en DB:", dbError);
  }

  return remplacement;
}

async getFcmToken(authId: string): Promise<string | null> {
  const cleanAuthId = String(authId).trim();

  try {
    
    const student = await this.prisma.etudiant.findFirst({
      where: { 
        auth_id: cleanAuthId 
      },
      select: { fcmToken: true }
    });

    if (student) return student.fcmToken;

    
    const prof = await this.prisma.professeur.findFirst({
      where: { 
        auth_id: cleanAuthId 
      },
      select: { fcmToken: true }
    });

    return prof?.fcmToken || null;
  } catch (error) {
    console.error("Erreur lors de la récupération du token FCM:", error);
    return null;
  }
}
}