import 'package:animated_snack_bar/animated_snack_bar.dart';
import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:prof/core/styling/app_colors.dart';
import 'package:prof/core/styling/app_styles.dart';
import 'package:prof/core/utils/snack_bar.dart';
import 'package:prof/core/widgets/Bottons.dart';
import 'package:prof/core/widgets/spacing.dart';
import 'package:prof/features/etudiant/marquer_absence/widgets/student_card.dart';

class ListeEtudiant extends StatefulWidget {
  const ListeEtudiant({super.key});

  @override
  State<ListeEtudiant> createState() => _ListeEtudiantState();
}

class _ListeEtudiantState extends State<ListeEtudiant> {
  final List<Student> kStudents = [
    const Student(id: 1, name: 'Benzaamia Anfal', matricule: '32055901'),
    const Student(id: 2, name: 'Meziane Lina', matricule: '32055902'),
    const Student(id: 3, name: 'Ouadah Rayan', matricule: '32055903'),
    const Student(id: 4, name: 'Boulahia Sara', matricule: '32055904'),
    const Student(id: 1, name: 'Benzaamia Anfal', matricule: '32055901'),
    const Student(id: 2, name: 'Meziane Lina', matricule: '32055902'),
    const Student(id: 3, name: 'Ouadah Rayan', matricule: '32055903'),
    const Student(id: 4, name: 'Boulahia Sara', matricule: '32055904'),
    const Student(id: 1, name: 'Benzaamia Anfal', matricule: '32055901'),
    const Student(id: 2, name: 'Meziane Lina', matricule: '32055902'),
    const Student(id: 3, name: 'Ouadah Rayan', matricule: '32055903'),
    const Student(id: 4, name: 'Boulahia Sara', matricule: '32055904'),
    const Student(id: 1, name: 'Benzaamia Anfal', matricule: '32055901'),
    const Student(id: 2, name: 'Meziane Lina', matricule: '32055902'),
    const Student(id: 3, name: 'Ouadah Rayan', matricule: '32055903'),
    const Student(id: 4, name: 'Boulahia Sara', matricule: '32055904'),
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
                    return StudentCard(
                      fullname: student.name,
                      matricule: student.matricule,
                      status: attendance[student.id],
                      onSelect: (value) {
                        setState(() {
                          attendance[student.id] = value;
                        });
                      },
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

  const Student({
    required this.id,
    required this.name,
    required this.matricule,
  });
}
