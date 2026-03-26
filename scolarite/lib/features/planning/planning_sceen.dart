import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:scolarite/core/assets/images.dart';
import 'package:scolarite/core/styling/app_styles.dart';

class PlanningSceen extends StatefulWidget {
  const PlanningSceen({super.key});

  @override
  State<PlanningSceen> createState() => _PlanningSceenState();
}

class _PlanningSceenState extends State<PlanningSceen> {
  String selectedNiveau = "1 CS";
  String selectedType = "Emploi du Temps";

  final List<String> niveaux = ["1 CS", "2 CS", "3 CS"];
  final List<String> types = ["Emploi du Temps", "Examens", "Rattrapage"];
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Stack(
        children: [
          Positioned.fill(child: Image.asset(Images.group, fit: BoxFit.fill)),
          Padding(
            padding: EdgeInsets.symmetric(horizontal: 30.w, vertical: 26.h),
            child: Column(
              children: [
                Text("Planning", style: AppStyles.blueBBw800),
                //filter
                Row(
                  children: [
                    /// NIVEAU
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text("Niveau", style: AppStyles.grey20w500),
                          SizedBox(height: 8.h),
                          Container(
                            padding: EdgeInsets.symmetric(horizontal: 12.w),
                            decoration: BoxDecoration(
                              color: Colors.white,
                              borderRadius: BorderRadius.circular(12.r),
                              boxShadow: [
                                BoxShadow(
                                  color: Colors.black12,
                                  blurRadius: 6,
                                  offset: Offset(0, 2),
                                ),
                              ],
                            ),
                            child: DropdownButton<String>(
                              value: selectedNiveau,
                              isExpanded: true,
                              underline: SizedBox(),
                              icon: Icon(Icons.keyboard_arrow_down),
                              items: niveaux.map((e) {
                                return DropdownMenuItem(
                                  value: e,
                                  child: Text(e),
                                );
                              }).toList(),
                              onChanged: (value) {
                                setState(() {
                                  selectedNiveau = value!;
                                });
                              },
                            ),
                          ),
                        ],
                      ),
                    ),

                    SizedBox(width: 16.w),

                    /// TYPE DE PLANNING
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text("Type de Planning", style: AppStyles.grey20w500),
                          SizedBox(height: 8.h),
                          Container(
                            padding: EdgeInsets.symmetric(horizontal: 12.w),
                            decoration: BoxDecoration(
                              color: Colors.white,
                              borderRadius: BorderRadius.circular(12.r),
                              boxShadow: [
                                BoxShadow(
                                  color: Colors.black12,
                                  blurRadius: 6,
                                  offset: Offset(0, 2),
                                ),
                              ],
                            ),
                            child: DropdownButton<String>(
                              value: selectedType,
                              isExpanded: true,
                              underline: SizedBox(),
                              icon: Icon(Icons.keyboard_arrow_down),
                              items: types.map((e) {
                                return DropdownMenuItem(
                                  value: e,
                                  child: Text(e),
                                );
                              }).toList(),
                              onChanged: (value) {
                                setState(() {
                                  selectedType = value!;
                                });
                              },
                            ),
                          ),
                        ],
                      ),
                    ),

                    SizedBox(width: 16.w),

                    /// BUTTON FILTRER
                    Padding(
                      padding: EdgeInsets.only(top: 22.h),
                      child: ElevatedButton(
                        onPressed: () {
                          // action filtre
                          print(selectedNiveau);
                          print(selectedType);
                        },
                        style: ElevatedButton.styleFrom(
                          backgroundColor: Color(
                            0xFF7EA6C4,
                          ), // proche de ton UI
                          padding: EdgeInsets.symmetric(
                            horizontal: 20.w,
                            vertical: 12.h,
                          ),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(12.r),
                          ),
                          elevation: 3,
                        ),
                        child: Text(
                          "Filtrer",
                          style: TextStyle(
                            color: Colors.white,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
