import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsNotEmpty, IsString, IsEnum, MinLength, IsOptional, IsNumber } from 'class-validator';
export class CreateAdminDto {}
export class ArchiveStudentDto {
  @ApiProperty({ 
    example: 'user-uuid-123', 
    description: 'L\'identifiant unique (auth_id) de l\'étudiant (professeur)' 
  })
  authId: string;
}
export class UpdateEtudiantDto {
  @ApiProperty({ required: false })
  nom?: string;

  @ApiProperty({ required: false })
  prenom?: string;

  @ApiProperty({ required: false })
  email?: string;

  @ApiProperty({ required: false })
  niveau?: string;

  @ApiProperty({ required: false })
  specialite?: string;

  @ApiProperty({ required: false })
  groupe?: number;

  @ApiProperty({ required: false })
  matricule?: string;

  @ApiProperty({ required: false })
  maladeCr?: boolean;

  @ApiProperty({ required: true })
  dateNaissance?: Date;

  @ApiProperty({ required: true })
  willayaNaiss?: string;
}

export class CreateEtudiantDto {
  @ApiProperty({ required: true })
  nom: string;

  @ApiProperty({ required: true })
  prenom: string;

  @ApiProperty({ required: true })
  email?: string;

  @ApiProperty({ required: true, description: 'Le nouveau mot de passe (optionnel)' })
  password: string; // هذا الحقل سيذهب لـ Supabase فقط

  @ApiProperty({ required: true })
  niveau: string;

  @ApiProperty({ required: false })
  specialite?: string;

  @ApiProperty({ required: true })
  groupe: number;

  @ApiProperty({ required: true })
  matricule: string;

  @ApiProperty({ required: false })
  maladeCr?: boolean;

  @ApiProperty({ required: true })
  dateNaissance?: Date;

  @ApiProperty({ required: true })
  willayaNaiss?: string;
}

export class CreateProfDto {
  @ApiProperty({ required: true })
  nom: string;

  @ApiProperty({ required: true })
  prenom: string;

  @ApiProperty({ required: true })
  email: string;

  @ApiProperty({ required: true, description: 'Le mot de passe' })
  password: string; 

  @ApiProperty({ required: true })
  dateNaissance: Date;

  @ApiProperty({ required: true })
  willayaNaiss: string;

  @ApiProperty({ required: true })
  description: string;

  // الحقل الجديد لاستقبال قائمة المواد
  @ApiProperty({ required: true, example: ['Architecture', 'IOW'] })
  modules: string[]; 
}
export class UpdateProfDto {
  @ApiProperty({ required: false })
  nom?: string;

  @ApiProperty({ required: false })
  prenom?: string;

  @ApiProperty({ required: false })
  email?: string;

  @ApiProperty({ required: false })
  description?: string;

  @ApiProperty({ required: true })
  date_naissance: Date;

  @ApiProperty({ required: true })
  willaya_naiss: string;

  @ApiProperty({ 
    required: false, 
    type: [String], 
    description: 'Liste des noms des modules affectés à l\'enseignant',
    example: ['Architecture des ordinateurs', 'Réseaux'] 
  })
  modules?: string[];
}

export class CreateScolariteDto {
  @ApiProperty({ required: true })
  @IsString()
  @IsNotEmpty()
  nom: string;

  @ApiProperty({ required: true })
  @IsString()
  @IsNotEmpty()
  prenom: string;
  
  @ApiProperty({ required: true })
  @IsEmail({}, { message: 'Email invalide' })
  email: string;

  @ApiProperty({ required: true })
  @IsString()
  @MinLength(8, { message: 'Le mot de passe doit contenir au moins 8 caractères' })
  password: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsEnum(['preparatoire', 'superieure'])
  cycle?: string;

  // @ApiProperty({ required: true })
  // @IsString()
  // @IsNotEmpty()
  // niveau: string; // سيتم التحقق من تطابقه مع السيكل داخل الخدمة كما فعلتِ
}

export class UpdateScolariteDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  nom?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  prenom?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsEmail()
  email?: string;

  

  @ApiProperty({ required: false })
  @IsOptional()
  @IsEnum(['preparatoire', 'superieure'])
  cycle?: string;

  // @IsOptional()
  // @IsString()
  // niveau?: string;
}

// create-notification.dto.ts
export class SendReplyDto {
  @ApiProperty({ required: true, description: 'L\'identifiant unique (auth_id) de la cible (étudiant ou professeur)' })
  targetAuthId: string;

  @ApiProperty({ required: true, description: 'Le titre de la notification' })
  titre: string;

  @ApiProperty({ required: true, description: 'Le message de la notification' })
  message: string;
}

export class ExclusionActionDto {
  @ApiProperty({ 
    example: '86f2911a-5e60-4e44-b89e-3b7165378c60', 
    description: 'ID Auth de l étudiant' 
  })
  @IsString()
  @IsNotEmpty()
  studentAuthId: string;

  @ApiProperty({ 
    example: 12, 
    description: 'ID de la matière concernée' 
  })
  @IsNumber()
  @IsNotEmpty()
  matiereId: number;
}

export class ConfigurerSeuilDto {
  @ApiProperty({ 
    description: 'Le nombre maximal d\'absences autorisé avant l\'exclusion', 
    example: 3 
  })
  seuil: number;

  @ApiProperty({ 
    description: 'true = Absences justifiées + non justifiées | false = Uniquement non justifiées', 
    example: true 
  })
  methode: boolean;
}