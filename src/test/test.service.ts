// src/test/test.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateTestDto } from './dto/create-test.dto';
import { firebaseAdmin } from '../config/firebase.config';
import { response } from 'express';

@Injectable()
export class TestService {
  constructor(private prisma: PrismaService) {}

  async create(createTestDto: CreateTestDto) {
    // 1. حفظ في قاعدة البيانات
    const test = await this.prisma.test.create({
      data: {
        titre: createTestDto.titre,
        niveau: createTestDto.niveau,
        specialite: createTestDto.specialite || null,
        groupe: createTestDto.groupe ? Number(createTestDto.groupe) : null,
        matiereId: createTestDto.matiereId,
        date: new Date(createTestDto.date),
        heureDebut: createTestDto.heureDebut,
        heureFin: createTestDto.heureFin,
        profId: createTestDto.profId,
      },
      include: { matiere: true } 
    });

    
    let topic = createTestDto.niveau.replace(/\s+/g, '_');
    if (createTestDto.specialite) topic += `_${createTestDto.specialite}`;
    if (createTestDto.groupe) topic += `_G${createTestDto.groupe}`;

    
    const message = {
      notification: {
        title: `📝 ${test.titre}`,
        body: `Examen de ${test.matiere.nom_matiere} le ${createTestDto.date}`,
      },
      topic: topic,
      data: {
        type: 'TEST_NOTIFICATION',
        matiereId: test.matiereId.toString(),
        testId: test.id.toString(),
      },
    };

    try {
      await firebaseAdmin.messaging().send(message);
      console.log('🚀 2. SERVICE LOG: Message envoyé à Firebase avec succès !');
    console.log('🆔 ID du Message:', response);
    } catch (error) {
      console.error('FCM Error:', error);
    }

    return test;
  }

  async findAll() {
    return this.prisma.test.findMany({ include: { matiere: true } });
  }
}