import 'package:animated_snack_bar/animated_snack_bar.dart';
import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:go_router/go_router.dart';
import 'package:prof/core/navigation/app_routes.dart';
import 'package:prof/core/styling/app_colors.dart';
import 'package:prof/core/styling/app_styles.dart';
import 'package:prof/core/utils/snack_bar.dart';
import 'package:prof/core/widgets/Bottons.dart';
import 'package:prof/core/widgets/spacing.dart';
import 'package:prof/features/etudiant/marquer_absence.dart/widgets/my_stepper.dart';

class MarquerAbsence1 extends StatefulWidget {
  const MarquerAbsence1({super.key});

  @override
  State<MarquerAbsence1> createState() => _MarquerAbsence1State();
}

class _MarquerAbsence1State extends State<MarquerAbsence1> {
  List<String> niveaux = ['L1', 'L2', 'L3'];
  List<String> specialites = ["Informatique", "SI", "IA"];

  String? selectedNiveau;
  String? selectedSpecialite;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        backgroundColor: AppColors.greyColor,
        elevation: 0,
        automaticallyImplyLeading: true,
        centerTitle: true,
        title: Text("Marquer les Absences", style: AppStyles.blueA20w700),
        toolbarHeight: 209.h,
        bottom: PreferredSize(
          preferredSize: Size.fromHeight(0),
          child: Padding(
            padding: EdgeInsets.only(bottom: 16.h),
            child: MyStepper(currentStep: 1),
          ),
        ),
      ),
      body: SafeArea(
        child: Column(
          children: [
            // Scrollable lists
            Expanded(
              child: SingleChildScrollView(
                padding: EdgeInsets.symmetric(horizontal: 25.w),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    HeightSpace(30),
                    Text(
                      "Niveau",
                      style: AppStyles.blueA15w500.copyWith(
                        fontSize: 18.sp,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    HeightSpace(10),

                    Column(
                      children: niveaux.map((item) {
                        return Container(
                          padding: EdgeInsets.symmetric(horizontal: 16.w),
                          margin: EdgeInsets.symmetric(vertical: 8.h),
                          decoration: BoxDecoration(
                            color: Color(0xFFE4EEFA),
                            borderRadius: BorderRadius.circular(20.r),
                            boxShadow: [
                              BoxShadow(
                                color: Colors.grey.withOpacity(0.3),
                                blurRadius: 4,
                                offset: Offset(0, 2),
                              ),
                            ],
                          ),
                          child: CheckboxListTile(
                            title: Text(item, style: AppStyles.black15w600),
                            value: selectedNiveau == item,
                            onChanged: (bool? value) {
                              setState(() {
                                if (value == true) {
                                  selectedNiveau = item;
                                } else {
                                  selectedNiveau = null;
                                }
                              });
                            },
                            activeColor: AppColors.blueColorA,
                            checkColor: Colors.white,
                            controlAffinity: ListTileControlAffinity.trailing,
                            contentPadding: EdgeInsets.zero,
                          ),
                        );
                      }).toList(),
                    ),

                    HeightSpace(24),
                    Text(
                      "Spécialité:",
                      style: AppStyles.blueA15w500.copyWith(
                        fontSize: 18.sp,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    HeightSpace(10),

                    Column(
                      children: specialites.map((item) {
                        return Container(
                          padding: EdgeInsets.symmetric(horizontal: 16.w),
                          margin: EdgeInsets.symmetric(vertical: 8.h),
                          decoration: BoxDecoration(
                            color: Color(0xFFE4EEFA),
                            borderRadius: BorderRadius.circular(20.r),
                            boxShadow: [
                              BoxShadow(
                                color: Colors.grey.withOpacity(0.3),
                                blurRadius: 4,
                                offset: Offset(0, 2),
                              ),
                            ],
                          ),
                          child: CheckboxListTile(
                            title: Text(item, style: AppStyles.black15w600),
                            value: selectedSpecialite == item,
                            onChanged: (bool? value) {
                              setState(() {
                                if (value == true) {
                                  selectedSpecialite = item;
                                } else {
                                  selectedSpecialite = null;
                                }
                              });
                            },
                            activeColor: AppColors.blueColorA,
                            checkColor: Colors.white,
                            controlAffinity: ListTileControlAffinity.trailing,
                            contentPadding: EdgeInsets.zero,
                          ),
                        );
                      }).toList(),
                    ),

                    HeightSpace(30), // space above button
                  ],
                ),
              ),
            ),

            // Button always at bottom
            Padding(
              padding: EdgeInsets.symmetric(horizontal: 25.w, vertical: 16.h),
              child: Bottons(
                onPress: () {
                  if (selectedNiveau == null || selectedSpecialite == null) {
                    ShowSnackBar.showAnimatedSnackDialog(
                      context: context,
                      message:
                          "Veuillez sélectionner un élément dans chaque liste.",
                      type: AnimatedSnackBarType.error,
                    );
                    return;
                  }

                  // Navigate to next page
                  context.pushNamed(AppRoutes.marquerabsence2);
                },
                title: "Suivant",
                textstyle: AppStyles.white15w700,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
