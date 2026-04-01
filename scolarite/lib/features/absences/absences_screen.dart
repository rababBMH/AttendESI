import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:intl/intl.dart';
import 'package:scolarite/core/assets/images.dart';
import 'package:scolarite/core/styling/app_styles.dart';
import 'package:scolarite/core/widgets/bottons.dart';
import 'package:scolarite/core/widgets/spacing.dart';
import 'package:scolarite/features/absences/marque_absences.dart';
import 'package:scolarite/features/absences/widgets/custom_dropdown.dart';

class AbsencesScreen extends StatefulWidget {
  const AbsencesScreen({super.key});

  @override
  State<AbsencesScreen> createState() => _AbsencesScreenState();
}

class _AbsencesScreenState extends State<AbsencesScreen> {
  bool showStudents = false;

  String getFormattedDate() {
    final now = DateTime.now();
    return DateFormat("EEEE d MMMM yyyy", "fr_FR").format(now);
  }

  String niveau = "1CS";
  String module = "ACSI";
  String salle = "A02";
  String date = "10/05/2026";
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Stack(
        children: [
          Positioned.fill(child: Image.asset(Images.group, fit: BoxFit.fill)),
          Padding(
            padding: EdgeInsets.symmetric(horizontal: 30.w, vertical: 26.h),
            child: showStudents ? MarquerAbsences() : _buildFiltersPage(),
          ),
        ],
      ),
    );
  }

  Widget _buildFiltersPage() {
    return Column(
      children: [
        Row(
          crossAxisAlignment: CrossAxisAlignment.center,
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text("Absences", style: AppStyles.blueBBw800),
                HeightSpace(12),
                Text(
                  "   Sélection de l’examen",
                  style: AppStyles.black18w500.copyWith(
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ],
            ),
            Text(getFormattedDate(), style: AppStyles.grey13w700),
          ],
        ),
        HeightSpace(80),
        Center(
          child: Container(
            height: 750.h,
            width: 750.w,
            decoration: BoxDecoration(
              color: Color(0xffDCECFF),
              borderRadius: BorderRadius.circular(20.r),
              border: Border.all(color: Color(0xff1351FE), width: 1.w),
            ),
            child: Padding(
              padding: const EdgeInsets.all(8.0),
              child: Column(
                children: [
                  Row(
                    children: [
                      Image.asset(Images.filter, width: 100.w, height: 100.h),
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            "Filtres de l’examen",
                            style: AppStyles.blueBBw800,
                          ),
                          HeightSpace(10),
                          Text(
                            "Sélectionnez les critères pour afficher la liste des étudiants",
                            style: AppStyles.grey67Bold,
                          ),
                        ],
                      ),
                    ],
                  ),
                  Divider(color: Color(0xff98BFE5)),
                  HeightSpace(50),

                  Row(
                    children: [
                      Expanded(
                        child: CustomDropdown(
                          title: "Niveau",
                          value: niveau,
                          items: ["1CS", "2CS", "3CS"],
                          onChanged: (val) {
                            if (val != null) {
                              setState(() => niveau = val);
                            }
                          },
                        ),
                      ),
                      Expanded(
                        child: CustomDropdown(
                          title: "Module",
                          value: module,
                          items: ["ACSI", "Math", "Algo"],
                          onChanged: (val) {
                            if (val != null) {
                              setState(() => module = val);
                            }
                          },
                        ),
                      ),
                    ],
                  ),

                  HeightSpace(70),

                  Row(
                    children: [
                      Expanded(
                        child: CustomDropdown(
                          title: "Salle/Amphi",
                          value: salle,
                          items: ["A01", "A02", "B01"],
                          onChanged: (val) {
                            if (val != null) {
                              setState(() => salle = val); 
                            }
                          },
                        ),
                      ),
                      Expanded(
                        child: CustomDropdown(
                          title: "Date de la séance",
                          value: date,
                          items: ["10/05/2026", "11/05/2026"],
                          onChanged: (val) {
                            if (val != null) {
                              setState(() => date = val); 
                            }
                          },
                        ),
                      ),
                    ],
                  ),

                  HeightSpace(80),

                  Center(
                    child: Bottons(
                      title: 'Afficher les etudiants',
                      onPress: () {
                        setState(() {
                          showStudents = true;
                        });
                      },
                      radius: 22.r,
                      width: 250.w,
                      style: AppStyles.white20w700.copyWith(fontSize: 16.sp),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ],
    );
  }
}
