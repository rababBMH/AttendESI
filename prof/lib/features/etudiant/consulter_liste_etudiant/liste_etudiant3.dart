import 'package:animated_snack_bar/animated_snack_bar.dart';
import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:prof/core/styling/app_colors.dart';
import 'package:prof/core/styling/app_styles.dart';
import 'package:prof/core/utils/snack_bar.dart';
import 'package:prof/core/widgets/Bottons.dart';
import 'package:prof/core/widgets/spacing.dart';
import 'package:prof/features/etudiant/consulter_liste_etudiant/widgets/information_card.dart';

class ListeEtudiant3 extends StatefulWidget {
  const ListeEtudiant3({super.key});

  @override
  State<ListeEtudiant3> createState() => _ListeEtudiant3State();
}

class _ListeEtudiant3State extends State<ListeEtudiant3> {
  final List<Student> kStudents = [
    const Student(
      id: 1,
      name: 'Benzaamia Anfal',
      matricule: '32055901',
      npresence: "8",
      nabsence: "2",
      njustifie: "1",
    ),
    const Student(
      id: 2,
      name: 'Meziane Lina',
      matricule: '32055902',
      npresence: "8",
      nabsence: "2",
      njustifie: "1",
    ),
    const Student(
      id: 3,
      name: 'Ouadah Rayan',
      matricule: '32055903',
      npresence: "8",
      nabsence: "2",
      njustifie: "1",
    ),
    const Student(
      id: 4,
      name: 'Boulahia Sara',
      matricule: '32055904',
      npresence: "8",
      nabsence: "2",
      njustifie: "1",
    ),
    const Student(
      id: 1,
      name: 'Benzaamia Anfal',
      matricule: '32055901',
      npresence: "8",
      nabsence: "2",
      njustifie: "1",
    ),
    const Student(
      id: 2,
      name: 'Meziane Lina',
      matricule: '32055902',
      npresence: "8",
      nabsence: "2",
      njustifie: "1",
    ),
    const Student(
      id: 3,
      name: 'Ouadah Rayan',
      matricule: '32055903',
      npresence: "8",
      nabsence: "2",
      njustifie: "1",
    ),
    const Student(
      id: 4,
      name: 'Boulahia Sara',
      matricule: '32055904',
      npresence: "8",
      nabsence: "2",
      njustifie: "1",
    ),
    const Student(
      id: 1,
      name: 'Benzaamia Anfal',
      matricule: '32055901',
      npresence: "8",
      nabsence: "2",
      njustifie: "1",
    ),
    const Student(
      id: 2,
      name: 'Meziane Lina',
      matricule: '32055902',
      npresence: "8",
      nabsence: "2",
      njustifie: "1",
    ),
    const Student(
      id: 3,
      name: 'Ouadah Rayan',
      matricule: '32055903',
      npresence: "8",
      nabsence: "2",
      njustifie: "1",
    ),
    const Student(
      id: 4,
      name: 'Boulahia Sara',
      matricule: '32055904',
      npresence: "8",
      nabsence: "2",
      njustifie: "1",
    ),
    const Student(
      id: 1,
      name: 'Benzaamia Anfal',
      matricule: '32055901',
      npresence: "8",
      nabsence: "2",
      njustifie: "1",
    ),
    const Student(
      id: 2,
      name: 'Meziane Lina',
      matricule: '32055902',
      npresence: "8",
      nabsence: "2",
      njustifie: "1",
    ),
    const Student(
      id: 3,
      name: 'Ouadah Rayan',
      matricule: '32055903',
      npresence: "8",
      nabsence: "2",
      njustifie: "1",
    ),
    const Student(
      id: 4,
      name: 'Boulahia Sara',
      matricule: '32055904',
      npresence: "8",
      nabsence: "2",
      njustifie: "1",
    ),
  ];

  Map<int, String?> attendance = {};

  @override
  void initState() {
    super.initState();
    for (var student in kStudents) {
      attendance[student.id] = null;
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text("Liste des étudiants", style: AppStyles.blueA20w700),
        centerTitle: true,
        backgroundColor: AppColors.greyColor,
        elevation: 0,
        toolbarHeight: 80.h,
        automaticallyImplyLeading: true,
      ),
      body: SafeArea(
        child: Padding(
          padding: EdgeInsets.symmetric(horizontal: 26.w),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              HeightSpace(38),
              Text(
                "Liste des étudiants:",
                style: AppStyles.blueA15w500.copyWith(
                  fontSize: 18.sp,
                  fontWeight: FontWeight.bold,
                ),
              ),
              HeightSpace(20),

              // Scrollable list
              Expanded(
                child: ListView.builder(
                  physics: BouncingScrollPhysics(),
                  itemCount: kStudents.length,
                  itemBuilder: (context, index) {
                    final student = kStudents[index];
                    return InformationCard(
                      issick: true,
                      fullname: student.name,
                      matricule: student.matricule,
                      nabsence: student.nabsence,
                      npresence: student.npresence,
                      njustifies: student.njustifie,
                    );
                  },
                ),
              ),

              Padding(
                padding: EdgeInsets.symmetric(horizontal: 20.w, vertical: 16.h),
                child: Bottons(
                  onPress: () {
                    ShowSnackBar.showAnimatedSnackDialog(
                      context: context,
                      message: "Veuillez vérifier tous les étudiants.",
                      type: AnimatedSnackBarType.error,
                    );
                  },
                  title: "Enregistrer",
                  textstyle: AppStyles.white15w700,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class Student {
  final int id;
  final String name;
  final String matricule;
  final String npresence;
  final String nabsence;
  final String njustifie;

  const Student({
    required this.id,
    required this.nabsence,
    required this.njustifie,
    required this.npresence,
    required this.name,
    required this.matricule,
  });
}
