import 'package:admin/core/styling/app_colors.dart';
import 'package:admin/core/styling/app_styles.dart';

import 'package:admin/core/widgets/spacing.dart';
import 'package:admin/features/gestion_comptes/widget/boxes.dart';
import 'package:admin/features/gestion_comptes/widget/search.dart';
import 'package:admin/features/gestion_comptes/widget/student_table.dart';
import 'package:flutter/material.dart';

import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:intl/intl.dart';

class Etudiant extends StatefulWidget {
  const Etudiant({super.key});

  @override
  State<Etudiant> createState() => _EtudiantState();
}

class _EtudiantState extends State<Etudiant> {
  final _formKey = GlobalKey<FormState>();
  final TextEditingController _Controller = TextEditingController();
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF0F4FF),
      appBar: AppBar(
        backgroundColor: AppColors.whiteColor,
        toolbarHeight: 125.h,
        elevation: 0,
        centerTitle: false,
        titleSpacing: 20.w,
        title: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Column(
              mainAxisAlignment: MainAxisAlignment.start,
              children: [
                Text(
                  "Etudiant",
                  style: AppStyles.white24w700.copyWith(
                    color: const Color(0xFF0969BB),
                    fontSize: 23.sp,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                HeightSpace(8),
                Text(
                  DateFormat(
                    '    EEEE d MMMM yyyy',
                    'fr_FR',
                  ).format(DateTime.now()),
                  style: AppStyles.white20w700.copyWith(
                    color: Color(0xFF828282),
                    fontSize: 13.sp,
                  ),
                ),
              ],
            ),
            Spacer(),

            Form(
              key: _formKey,
              child: CustomSearchField(
                controller: _Controller,
                width: 250.w,
                onChanged: (value) {
                  print("User is searching for: $value");
                },
                validator: (value) {
                  if (value == null || value.isEmpty) {
                    return "Le champ ne peut pas être vide";
                  }
                  return null;
                },
              ),
            ),
          ],
        ),
      ),
      body: SingleChildScrollView(
        child: Column(
          children: [
            HeightSpace(33),
            SizedBox(
              height: 70.h,
              child: ListView(
                scrollDirection: Axis.horizontal,
                children: [
                  WidthSpace(30),
                  CreateAccountButton(
                    onPressed: () {},
                    text: "Créer un compte",
                    icon: Icons.add, // Custom icon 1
                  ),
                  SizedBox(width: 10.w),
                  CreateAccountButton(
                    onPressed: () {},
                    text: "Importer fichier Excel",
                    icon: Icons.cloud_upload_outlined, // Custom icon 2
                  ),
                  SizedBox(width: 10.w),
                  CreateAccountButton(
                    onPressed: () {},
                    text: "Etudiant Archiver",
                    icon: Icons.person_outline, // Custom icon 3
                  ),
                ],
              ),
            ),
            HeightSpace(30),
            StudentsTable(
              students: [
                Student(
                  nom: "Benzaamia",
                  prenom: "Anfel",
                  email: "a.benzaamia@esi-sba.dz",
                  niveau: "1re année",
                  specialite: "-",
                  groupe: "groupe 1",
                  matricule: "32055901",
                  dateNaissance: "03-01-2005",
                  lieuNaissance: "Chlef",
                ),
                Student(
                  nom: "Benzaamia",
                  prenom: "Anfel",
                  email: "a.benzaamia@esi-sba.dz",
                  niveau: "1re année",
                  specialite: "-",
                  groupe: "groupe 1",
                  matricule: "32055901",
                  dateNaissance: "03-01-2005",
                  lieuNaissance: "Chlef",
                ),
                Student(
                  nom: "houda",
                  prenom: "houda",
                  email: "a.benzaamia@esi-sba.dz",
                  niveau: "1re année",
                  specialite: "-",
                  groupe: "groupe 1",
                  matricule: "32055901",
                  dateNaissance: "03-01-2005",
                  lieuNaissance: "Chlef",
                ),
              ],
              onSupprimer: (student) {
                print("Supprimer: ${student.nom}");
                // TODO: show confirmation dialog, then delete
              },
              onModifier: (student) {
                print("Modifier: ${student.nom}");
                // TODO: open edit dialog/page
              },
              onArchiver: (student) {
                print("Archiver: ${student.nom}");
                // TODO: archive logic
              },
            ),
          ],
        ),
      ),
    );
  }
}
