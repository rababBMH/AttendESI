import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { ModifierAppelDto } from './dto/create-absence.dto';
import * as ExcelJS from 'exceljs';
import { Response } from 'express';
@Injectable()
export class AbsenceService {
  constructor(private prisma: PrismaService) {}

  async getAccueil(authId: string) {
  // 1. جلب بيانات الطالب الأساسية
  const student = await this.prisma.etudiant.findUnique({
    where: { auth_id: authId },
    select: {
      nom: true,
      prenom: true,
      groupe: true,
      situation: true,
      specialite: true,
    },
  });

  if (!student) throw new NotFoundException('Étudiant non trouvé');

  const today = new Date();
  const jours = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  const mois = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  const dateFormatted = `${jours[today.getDay()]}, ${today.getDate()} ${mois[today.getMonth()]}`;

  // 2. جلب المواد، الغيابات، المبررات، وسجلات الإقصاء الخاصة بالطالب في خطوة واحدة (Promise.all)
  const [allMatieres, absences, justificatifs, exclusionRecords] = await Promise.all([
    this.prisma.matiere.findMany({
      where: {
        situation: student.situation,
        OR: [
          { specialite: { has: student.specialite } },
          { specialite: { isEmpty: true } }
        ]
      }
    }),
    this.prisma.absence.findMany({
      where: { absences: { has: authId } }
    }),
    this.prisma.justificatif.findMany({
      where: {
        studentAuthId: authId,
        status: 'Valide' 
      }
    }),
    // 🌟 جلب جميع سجلات الإقصاء الخاصة بهذا الطالب لتفادي الحساب المتكرر
    this.prisma.exclusionRecord.findMany({
      where: { studentAuthId: authId }
    })
  ]);

  const taux_absence_par_module = allMatieres.map((matiere) => {
    // تصفية غيابات الطالب في هذه المادة
    const absencesMatiere = absences.filter((a) => a.matiereId === matiere.id);
    
    // تصفية الغيابات المبررة المقبولة
    const absencesJustifieesRecords = absencesMatiere.filter(absRecord => {
      return justificatifs.some(j => {
        const dateAbs = new Date(absRecord.dateAbsence);
        const debut = new Date(j.dateAbsenceDebut);
        const fin = new Date(j.dateAbsenceFin);
        const isWithinRange = dateAbs >= debut && dateAbs <= fin;
        const isMatiereIncluded = j.matiereIds.includes(matiere.id);

        return isWithinRange && isMatiereIncluded;
      });
    });

    const totalAbsences = absencesMatiere.length;
    const absencesJustifiees = absencesJustifieesRecords.length;
    const absencesNonJustifiees = totalAbsences - absencesJustifiees;

    // 🌟 البحث عن سجل الإقصاء الخاص بهذه المادة بالتحديد لهذا الطالب
    const recordMatiere = exclusionRecords.find(r => r.matiereId === matiere.id);
    
    // يكون الطالب مقصى فقط إذا كان السجل موجوداً وحالته "EXCLU"
    const isExclus = recordMatiere?.status === 'EXCLU';

    const totalSeancesMatiere = 5; // الحصص التقديرية للحساب المئوي في الواجهة

    return {
      matiereId: matiere.id,
      matiere: matiere.nom_matiere,
      total_absences: totalAbsences,
      absences_justifiees: absencesJustifiees,
      taux_total: Math.round((absencesNonJustifiees / totalSeancesMatiere) * 100),
      taux_justifie: Math.round((absencesJustifiees / totalSeancesMatiere) * 100),
      is_exclus: isExclus, // 🌟 القيمة المنطقية بناءً على الجدول المخصص لـ الـ Flutter
      status_exclusion: recordMatiere?.status ?? "AUCUN" // حقل إضافي اختياري لمعرفة الحالة بدقة (EXCLU, DEROGATION...)
    };
  });

  return {
    etudiant: {
      nom: student.nom,
      prenom: student.prenom,
      groupe: student.groupe,
      specialite: student.specialite,
    },
    date_aujourdhui: dateFormatted,
    taux_absence_par_module,
  };
}
  async getNiveaux(profAuthId: string) {
    const matieres = await this.prisma.matiere.findMany({
      where: {
        professors_auth_ids: {
          has: profAuthId,
        },
      },
      select: {
        situation: true,
      },
    });

    const niveauxUniques = new Set<string>();

    matieres.forEach(m => {
      if (m.situation && m.situation.trim() !== "") {
        niveauxUniques.add(m.situation.trim());
      }
    });

    const result = Array.from(niveauxUniques).sort();

    console.log('Liste des niveaux (Situations) pour le prof:', result);
    return result;
  }
  
async getOnlyExistingSpecialites() {
  const allMatieres = await this.prisma.matiere.findMany({
    select: {
      specialite: true,
    },
  });

  const specialitesUniques = new Set<string>();

  allMatieres.forEach((m: any) => {
    const specData = m.specialite;

    // 1. إذا كانت مصفوفة نصوص
    if (Array.isArray(specData)) {
      specData.forEach((s) => {
        // نتحقق أن القيمة نصية، ليست فارغة، ولا تمثل "Tronc Commun"
        if (typeof s === 'string' && s.trim() !== "" && s.trim().toLowerCase() !== "tronc commun") {
          specialitesUniques.add(s.trim());
        }
      });
    } 
    // 2. إذا كان نصاً مفرداً
    else if (typeof specData === 'string' && specData.trim() !== "" && specData.trim().toLowerCase() !== "tronc commun") {
      specialitesUniques.add(specData.trim());
    }
    // 3. حالة الـ NULL أو الفارغ: نتجاهلها تماماً (لا نضيف شيئاً للـ Set)
  });

  return Array.from(specialitesUniques).sort();
}
  async getGroupesByNiveau(niveau: string, profAuthId: string,specialite: string | null ) {
  const niveauDecoded = decodeURIComponent(niveau).trim();
  const specialiteDecoded = specialite ? decodeURIComponent(specialite).trim() : null;

  // 1. البحث في جدول التوقيت عن الحصص التابعة لهذا الأستاذ في هذا المستوى والتخصص
  const emploiRecords = await this.prisma.emploi_du_temps.findMany({
    where: {
      professeur: {
        auth_id: profAuthId // الربط عبر الـ UUID الخاص بالأستاذ
      },
      situation: {
        equals: niveauDecoded,
        mode: 'insensitive',
      },
      specialite: specialiteDecoded
        ? { equals: specialiteDecoded, mode: 'insensitive' }
        : { equals: null },
    },
    select: {
      groupe: true, // هذا الحقل عبارة عن String[] مثل ["1", "2"]
    },
  });

  // 2. استخراج المجموعات الفريدة وتحويلها إلى أرقام
  // استخدام Set لضمان عدم التكرار و flatMap لدمج المصفوفات
  const uniqueGroupes = [
    ...new Set(
      emploiRecords.flatMap((record) => record.groupe)
    ),
  ]
  .map(g => Number(g)) // تحويل من String إلى Number
  .filter(g => !isNaN(g)) // التأكد من أنها أرقام صالحة
  .sort((a, b) => a - b); // ترتيب تصاعدي

  console.log(`Groupes trouvés pour le prof ${profAuthId}:`, uniqueGroupes);
  return uniqueGroupes;
}

  async getMatieresByNiveauGroupAndProf(
    niveau: string,
    specialite: string | null,
    groupe: string,
    profAuthId: string
  ) {
    const niveauDecoded = decodeURIComponent(niveau).trim();
    const specialiteDecoded = specialite ? decodeURIComponent(specialite).trim() : null;

    return await this.prisma.matiere.findMany({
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
        emploisDuTemps: {
          some: {
            groupe: { has: groupe },
          }
        }
      },
      select: { id: true, nom_matiere: true },
      distinct: ['id'],
      orderBy: { nom_matiere: 'asc' },
    });
  }

  async getEtudiantsAppel(
    niveau: string, 
    specialite: string | null, 
    groupe: number, 
    matiereId: number
  ) {
    try {
      // 1. فك تشفير المعاملات وتنظيفها من الفراغات
      const niveauDecoded = decodeURIComponent(niveau).trim();
      const specialiteDecoded = specialite ? decodeURIComponent(specialite).trim() : null;

      // 2. جلب قائمة الـ auth_id للطلاب المستبعدين من هذه المادة تحديداً
      const excludedRecords = await this.prisma.exclusionRecord.findMany({
        where: { 
          matiereId: Number(matiereId), // التأكد من أنه رقم
          status: 'EXCLU' 
        },
        select: { studentAuthId: true }
      });

      // تحويل النتيجة إلى مصفوفة من النصوص (Strings)
      const idsToExclude = excludedRecords.map(ex => ex.studentAuthId);

      // 3. جلب الطلاب الذين يستوفون الشروط مع استثناء المستبعدين
      return await this.prisma.etudiant.findMany({
        where: {
          situation: { 
            equals: niveauDecoded, 
            mode: 'insensitive' 
          },
          specialite: specialiteDecoded 
            ? { equals: specialiteDecoded, mode: 'insensitive' } 
            : null,
          groupe: Number(groupe),
          // استثناء الطلاب الموجودين في قائمة المستبعدين
          auth_id: { 
            notIn: idsToExclude 
          }
        },
        select: {
          nom: true,
          prenom: true,
          auth_id: true,
          specialite: true,
          situation: true,
          groupe: true,
          matricule: true,
        },
        orderBy: [
          { nom: 'asc' }, // ترتيب أبجدي حسب اللقب
          { prenom: 'asc' } // ثم الاسم
        ],
      });
    } catch (error) {
      console.error("Erreur lors de la récupération de la liste d'appel:", error);
      throw error;
    }
  }

  async enregistrerAppelGlobal(matiereId: number, dateStr: string, absents: string[], presents: string[], groupe: number, niveau: string, specialite: string | null,profAuthId:string,heureDebut:string) {
    const dateAbsence = new Date(dateStr);

    const totalAppel = absents.length + presents.length;

    const countEtudiantsGroupe = await this.prisma.etudiant.count({
      where: {
        AND: [
          { situation: niveau },
          { specialite: specialite },
          { groupe: groupe }
        ]
      }
    });

    if (totalAppel < countEtudiantsGroupe) {
      console.warn(`Attention: Seuls ${totalAppel} étudiants sur ${countEtudiantsGroupe} ont été marqués.`);
    }

    const duplicats = absents.filter(id => presents.includes(id));
    if (duplicats.length > 0) {
      throw new BadRequestException('Un étudiant ne peut pas être à la fois présent et absent');
    }

    return await this.prisma.absence.create({
      data: {
        matiereId: matiereId,
        dateAbsence: dateAbsence,
        absences: absents,
        presences: presents,
        situation: niveau,
        groupe: groupe,
        specialite: specialite,
        profAuthId: profAuthId,
        heureDebut: heureDebut,
      }
    });
  }
  

   async genererSessionQRCode(
    matiereId: number,
    groupe: number,
    niveau: string,
    specialite: string | null,
    profAuthId: string,
    heureDebut: string,
    profLat: number, // 📍 Latitude reçue du téléphone du prof
    profLng: number  // 📍 Longitude reçue du téléphone du prof
  ) {
    const etudiantsDuGroupe = await this.prisma.etudiant.findMany({
      where: { situation: niveau, specialite, groupe },
      select: { auth_id: true }
    });

    const tousLesAuthIds = etudiantsDuGroupe.map(e => e.auth_id);

    const nouvelleSeance = await this.prisma.absence.create({
      data: {
        matiereId,
        dateAbsence: new Date(),
        absences: tousLesAuthIds,
        presences: [],
        situation: niveau,
        groupe,
        specialite,
        profAuthId,
        heureDebut,
        typeSeance: "QR_CODE",
        profLat, // 🌟 Sauvegarde du point de repère (le prof)
        profLng  // 🌟 Sauvegarde du point de repère (le prof)
      }
    });

    return {
      message: "Session QR Code créée avec succès",
      seanceId: nouvelleSeance.id
    };
  }

  // 2. L'étudiant scanne et fournit sa position GPS qui sera comparée à celle du prof
  async scannerQRCodeEtudiant(
    seanceId: number, 
    studentAuthId: string,
    studentLat: number, 
    studentLng: number
  ) {
    const seance = await this.prisma.absence.findUnique({
      where: { id: seanceId }
    });

    if (!seance) {
      throw new NotFoundException("Session de présence introuvable ou expirée.");
    }

    if (seance.presences.includes(studentAuthId)) {
      return { success: true, message: "Vous êtes déjà marqué présent." };
    }

    if (!seance.absences.includes(studentAuthId)) {
      throw new BadRequestException("Vous n'appartenez pas à ce groupe !");
    }

    // 🌟 Vérification de proximité avec l'enseignant
    if (seance.profLat !== null && seance.profLng !== null) {
      const distance = this.calculerDistance(studentLat, studentLng, seance.profLat, seance.profLng);
      
      const MAX_DISTANCE_SALLE = 25; // 25 mètres maximum entre le prof et l'étudiant

      if (distance > MAX_DISTANCE_SALLE) {
        throw new BadRequestException(`Tricherie détectée ! Vous êtes trop loin de l'enseignant (${Math.round(distance)}m).`);
      }
    } else {
      throw new BadRequestException("Données de localisation de l'enseignant manquantes pour cette session.");
    }

    // Si tout est bon, on valide la présence
    const nouvellesAbsences = seance.absences.filter(id => id !== studentAuthId);
    const nouvellesPresences = [...seance.presences, studentAuthId];

    await this.prisma.absence.update({
      where: { id: seanceId },
      data: {
        absences: nouvellesAbsences,
        presences: nouvellesPresences
      }
    });

    return { success: true, message: "Votre présence a été enregistrée avec succès !" };
  }

  // 🧮 Formule mathématique de Haversine pour calculer la distance exacte en mètres
  private calculerDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3; // Rayon de la Terre en mètres
    const phi1 = (lat1 * Math.PI) / 180;
    const phi2 = (lat2 * Math.PI) / 180;
    const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
    const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

    const a = Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
              Math.cos(phi1) * Math.cos(phi2) *
              Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance finale en mètres
  }
  async getListePourModification(
  matiereId: number,
  dateStr: string,
  niveau: string,
  specialite: string,
  groupe: number,
  heureDebut: string
) {
  // 1. إعداد نطاق التاريخ لليوم المحدد
  const startDate = new Date(dateStr);
  startDate.setUTCHours(0, 0, 0, 0);

  const endDate = new Date(dateStr);
  endDate.setUTCHours(23, 59, 59, 999);

  // 2. البحث عن سجل الغياب (الورقة) لهذه الحصة تحديداً
  const registre = await this.prisma.absence.findFirst({
    where: {
      matiereId: Number(matiereId),
      groupe: Number(groupe),
      situation: niveau,
      specialite: specialite,
      heureDebut: heureDebut,
      dateAbsence: {
        gte: startDate,
        lte: endDate
      }
    }
  });

  // ✅ الشرط الجديد: إذا لم يتم العثور على سجل (أي لم يتم أخذ الغياب بعد)
  // نعيد مصفوفة فارغة لكي لا تظهر القائمة في واجهة التعديل في Flutter
  if (!registre) {
    console.log(`Aucun registre d'absence trouvé pour le groupe ${groupe} le ${dateStr}`);
    return []; 
  }

  // 3. جلب قائمة الطلاب المنتمين لهذا القسم فقط في حال وجود سجل
  const etudiants = await this.prisma.etudiant.findMany({
    where: {
      situation: niveau,
      specialite: specialite,
      groupe: Number(groupe)
    },
    select: { auth_id: true, nom: true, prenom: true,matricule:true }
  });

  // 4. بناء القائمة مع تحديد حالة كل طالب (حاضر P أو غائب A)
  return etudiants.map(etudiant => {
    const isAbsent = registre.absences.some(id => String(id) === String(etudiant.auth_id));
    const isPresent = registre.presences.some(id => String(id) === String(etudiant.auth_id));

    return {
      authId: etudiant.auth_id,
      nomComplet: `${etudiant.nom} ${etudiant.prenom}`,
      status: isAbsent ? 'A' : (isPresent ? 'P' : 'INDEFINI'),
      matricule: etudiant.matricule
    };
  });
}
  async ModifierAppel(dto: ModifierAppelDto) {
    const dateObj = new Date(dto.dateStr);
    dateObj.setUTCHours(0, 0, 0, 0);

    return await this.prisma.absence.update({
      where: {
        matiereId_dateAbsence_groupe_situation_specialite_heureDebut: {
          matiereId: dto.matiereId,
          dateAbsence: dateObj,
          groupe: dto.groupe,
          situation: dto.niveau,
          specialite: dto.specialite,
          heureDebut: dto.heureDebut
        }
      },
      data: {
        absences: dto.absents,
        presences: dto.presents,
      }
    });
  }

 async getEtudiantsAvecStatistiques(niveau: string,  groupe: number, matiereId: number,specialite: string) {
 const groupeInt = Number(groupe);
  const matiereIdInt = Number(matiereId);

  const etudiants = await this.prisma.etudiant.findMany({
    where: { 
      situation: niveau,
      specialite: specialite,
      groupe: groupeInt,
    },
    select: { auth_id: true, nom: true, prenom: true ,maladeCr:true, matricule:true}
  });

  // 2. جلب كل سجلات الغياب لهذه المادة وهذا القسم
  const allAbsenceRecords = await this.prisma.absence.findMany({
    where: { 
      matiereId: matiereId, 
      groupe: groupe,
      situation: niveau,
      specialite: specialite
    }
  });
const totalSessionsCount = allAbsenceRecords.length;
  // 3. جلب المبررات المقبولة فقط لهؤلاء الطلاب وفي هذه المادة
  const validJustificatifs = await this.prisma.justificatif.findMany({
    where: {
      status: 'Valide',
      matiereIds: { has: matiereId } // جلب المبررات التي تشمل هذه المادة فقط
    }
  });

  // 4. حساب الإحصائيات لكل طالب
  return etudiants.map(student => {
    // تحديد الحصص التي تغيب فيها هذا الطالب تحديداً
    const sessionsOùIlEstAbsent = allAbsenceRecords.filter(record =>
      record.absences.includes(student.auth_id)
    );

    // حساب الغيابات المبررة بناءً على الفترة الزمنية والمادة
    const absencesJustifieesCount = sessionsOùIlEstAbsent.filter(session => {
      const dateAbsence = new Date(session.dateAbsence);

      return validJustificatifs.some(j => {
        const debut = new Date(j.dateAbsenceDebut);
        const fin = new Date(j.dateAbsenceFin);

        return (
          j.studentAuthId === student.auth_id && // المبرر يخص الطالب
          dateAbsence >= debut &&                // التاريخ ضمن الفترة
          dateAbsence <= fin
        );
      });
    }).length;

    return {
      nomComplet: `${student.nom} ${student.prenom}`,
      authId: student.auth_id,
      matricule: student.matricule,
      maladeCr: student.maladeCr,
      totalAbsences: sessionsOùIlEstAbsent.length,
      totalPresences: totalSessionsCount - sessionsOùIlEstAbsent.length,
      absencesJustifiees: absencesJustifieesCount,
      absencesNonJustifiees: sessionsOùIlEstAbsent.length - absencesJustifieesCount
    };
  });
}

async exportStatsToExcel(niveau: string, specialite: string, groupe: any, matiereId: any, res: Response) {
  // 1. تحويل المعاملات القادمة من الـ Controller إلى أرقام فوراً
  const groupeInt = Number(groupe);
  const matiereIdInt = Number(matiereId);

  // 2. تمرير الأرقام للدالة الحسابية (لتجنب خطأ Prisma بالداخل)
  const data = await this.getEtudiantsAvecStatistiques(niveau, groupeInt, matiereIdInt,specialite);
  
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Statistiques Présence');

  // إعداد العناوين
  worksheet.columns = [
    { header: 'ID Auth', key: 'authId', width: 25 },
    { header: 'Nom Complet', key: 'nomComplet', width: 30 },
    { header: 'avoirMaladieCronique',key:'maladeCr',width:20},
    { header: 'Présences', key: 'totalPresences', width: 12 },
    { header: 'Absences Total', key: 'totalAbsences', width: 15 },
    { header: 'Justifiées', key: 'absencesJustifiees', width: 15 },
    { header: 'Non Justifiées', key: 'absencesNonJustifiees', width: 15 },
  ];

  // إضافة البيانات المحسوبة
  worksheet.addRows(data);

  // تنسيق جمالي للجدول
  worksheet.getRow(1).font = { bold: true };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFD3D3D3' } // لون رمادي فاتح للعناوين
  };

  // إرسال الملف
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename=Stats_${niveau}_G${groupeInt}.xlsx`);

  await workbook.xlsx.write(res);
  res.end();
}
async checkStudentAssiduiteAlerts(studentAuthId: string) {
    // 1. جلب بيانات الطالب الأساسية لمعرفة مستواه وتخصصه
    const student = await this.prisma.etudiant.findUnique({
      where: { auth_id: studentAuthId },
      select: { situation: true, specialite: true }
    });

    if (!student) throw new NotFoundException('Étudiant non trouvé');

    // 2. جلب جميع المواد الخاصة بمستوى الطالب (مثلاً: 4CS)
    const matieres = await this.prisma.matiere.findMany({
      where: { situation: student.situation },
      select: { id: true, nom_matiere: true, nombre_exclus: true }
    });

    const alerts = [];

    // 3. حساب الغيابات بناءً على مصفوفة الـ String[] في الـ Schema الجديد
    for (const matiere of matieres) {
      
      // حساب عدد الأسطر (الحصص) التي تم تسجيل الطالب فيها كغائب
      const absenceCount = await this.prisma.absence.count({
        where: {
          matiereId: matiere.id,
          situation: student.situation,
          // تصفية حسب التخصص إذا كان متوفراً
          specialite: student.specialite ? student.specialite : null,
          absences: {
            has: studentAuthId // 🌟 البحث عن الـ authId الخاص بالطالب داخل مصفوفة الغائبين
          }
        }
      });

      // 4. تطبيق معادلة التنبيه الذكية (absences >= nombre_exclus - 1)
      const threshold = matiere.nombre_exclus - 1;

      if (absenceCount >= threshold && absenceCount < matiere.nombre_exclus) {
        alerts.push({
          matiereName: matiere.nom_matiere,
          currentAbsences: absenceCount,
          maxAllowed: matiere.nombre_exclus,
          message: `Attention : vous avez ${absenceCount} absences. Ne dépassez pas ce seuil, risque d'exclusion.`
        });
      }
    }

    return alerts;
  }
}
