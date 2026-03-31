import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:scolarite/core/assets/images.dart';
import 'package:scolarite/core/styling/app_styles.dart';
import 'package:scolarite/core/widgets/spacing.dart';
import 'package:scolarite/features/planning/widget/exam_table.dart';
import 'package:scolarite/features/planning/widget/planning_table.dart';

class PlanningScreen extends StatefulWidget {
  const PlanningScreen({super.key});

  @override
  State<PlanningScreen> createState() => _PlanningSceenState();
}

class _PlanningSceenState extends State<PlanningScreen> {
  String selectedNiveau = "1 CS";
  String selectedType = "Emploi du Temps";

  final List<String> niveaux = ["1 CS", "2 CS", "3 CS"];
  final List<String> types = ["Emploi du Temps", "Examens"];

  /// ================= DATA =================
  List<PlanningItem> emploiData = mockPlanning;
  List<ExamUI> examData = mockExamens;

  Map<String, Map<String, List<PlanningItem>>> grouped = {};
  List<String> jours = [];
  List<String> heures = [];
  Map<String, Map<String, Map<String, List<ExamUI>>>> groupedExam = {};

  /// ================= LOADERS =================
  void loadEmploi() {
    grouped = groupPlanning(emploiData);
    jours = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi"];
    heures = ["08:00-09:30", "09:00-11:00", "11:00-12:30", "14:00-15:30"];
    setState(() {});
  }

  void loadExamens() {
    groupedExam = groupExam(examData);
    setState(() {});
  }

  Widget _buildDropdown({
    required String title,
    required String value,
    required List<String> items,
    required double width,
    required Function(String?) onChanged,
  }) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.center,
      children: [
        Text(title, style: AppStyles.grey67Bold),
        HeightSpace(8),
        Container(
          width: width,
          height: 55.h,
          padding: EdgeInsets.symmetric(horizontal: 12.w),
          decoration: BoxDecoration(
            color: const Color(0xffF0F6FC),
            borderRadius: BorderRadius.circular(12.r),
            boxShadow: const [
              BoxShadow(
                color: Colors.black12,
                blurRadius: 2,
                offset: Offset(0, 4),
              ),
            ],
          ),
          child: DropdownButtonFormField<String>(
            initialValue: value,
            onChanged: onChanged,
            isExpanded: true,
            icon: const Icon(Icons.keyboard_arrow_down),
            dropdownColor: const Color(0xffF0F6FC),
            elevation: 0,
            decoration: const InputDecoration(
              border: InputBorder.none,
              contentPadding: EdgeInsets.zero,
            ),
            items: items.map((e) {
              return DropdownMenuItem(
                value: e,
                child: Center(child: Text(e, style: AppStyles.grey82Bold)),
              );
            }).toList(),
          ),
        ),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Stack(
        children: [
          Positioned.fill(child: Image.asset(Images.group, fit: BoxFit.fill)),
          Padding(
            padding: EdgeInsets.only(top: 26.h, right: 50.w, left: 50.w),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text("Planning", style: AppStyles.blueBBw800),
                HeightSpace(5),

                /// FILTER ROW
                Row(
                  children: [
                    _buildDropdown(
                      title: "Niveau",
                      value: selectedNiveau,
                      items: niveaux,
                      width: 160.w,
                      onChanged: (val) {
                        setState(() => selectedNiveau = val!);
                      },
                    ),
                    WidthSpace(30),
                    _buildDropdown(
                      title: "Type de Planning",
                      value: selectedType,
                      items: types,
                      width: 230.w,
                      onChanged: (val) {
                        setState(() => selectedType = val!);
                      },
                    ),
                    WidthSpace(150),

                    /// BUTTON
                    Padding(
                      padding: EdgeInsets.only(top: 22.h),
                      child: ElevatedButton(
                        onPressed: () {
                          if (selectedType == "Emploi du Temps") {
                            loadEmploi();
                          } else {
                            loadExamens();
                          }
                        },
                        style: ElevatedButton.styleFrom(
                          backgroundColor: const Color(0xFFA9C5E1),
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
                          style: AppStyles.black45Bold.copyWith(
                            fontSize: 15.sp,
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
                HeightSpace(30),
                //time table
                Expanded(
                  child: SingleChildScrollView(
                    child: Container(
                      decoration: BoxDecoration(
                        border: Border.all(color: Color(0xff123A7A)),
                        borderRadius: BorderRadius.circular(26.r),
                        color: Color(0xFFA9C5E1),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Padding(
                            padding: EdgeInsets.only(left: 50.w, top: 30.h),
                            child: Text(
                              selectedType == "Emploi du Temps"
                                  ? "Emploi du Temps"
                                  : "Planning des Examens",
                              style: AppStyles.blueDBw800.copyWith(
                                color: Color(0xff213656),
                              ),
                            ),
                          ),
                          Divider(color: Color(0xff123A7A)),

                          Padding(
                            padding: EdgeInsets.all(20.w),
                            child: selectedType == "Emploi du Temps"
                                ? PlanningTable(grouped: grouped)
                                : ExamTable(groupedExam: groupedExam),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
