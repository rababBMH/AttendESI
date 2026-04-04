import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:scolarite/core/styling/app_styles.dart';
import 'package:scolarite/core/widgets/spacing.dart';
import 'package:scolarite/features/absences/widgets/buttons.dart';

class ModifierAbsencesDetail extends StatefulWidget {
   final VoidCallback onCancel;
  const ModifierAbsencesDetail({super.key, required this.onCancel});

  @override
  State<ModifierAbsencesDetail> createState() => _ModifierAbsencesDetailState();
}

class _ModifierAbsencesDetailState extends State<ModifierAbsencesDetail> {
  @override
  void initState() {
    super.initState();
    filteredStudents = students;
  }

  void _filterStudents(String query) {
    setState(() {
      if (query.isEmpty) {
        filteredStudents = students;
      } else {
        filteredStudents = students.where((student) {
          final fullName = "${student["nom"]} ${student["prenom"]}"
              .toLowerCase();

          return fullName.contains(query.toLowerCase());
        }).toList();
      }
    });
  }

  List<Map<String, dynamic>> filteredStudents = [];
  final TextEditingController _searchController = TextEditingController();
  List<Map<String, dynamic>> students = [
    {"nom": "El Mansouri", "prenom": "Amine", "present": true},
    {"nom": "Abid", "prenom": "saadia", "present": true},
    {"nom": "Benali", "prenom": "Youssef", "present": true},
    {"nom": "Kazi", "prenom": "Mohammed", "present": true},
    {"nom": "Idrissi", "prenom": "Khouloud", "present": false},
    {"nom": "Idrissi", "prenom": "Khouloud", "present": false},
    {"nom": "Idrissi", "prenom": "Khouloud", "present": false},
  ];
  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Row(
          crossAxisAlignment: CrossAxisAlignment.center,
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text("Modification ", style: AppStyles.blueBBw800),
                HeightSpace(12),
                Text(
                  "   Liste des etudiants",
                  style: AppStyles.black18w500.copyWith(
                    fontWeight: FontWeight.w700,
                  ),
                ),
                HeightSpace(12),
                Text(
                  "           1CS-Salle A2-Analyse Numerique", //variable
                  style: AppStyles.black45Bold12,
                ),
              ],
            ),
            Text('Lundi 10 Mai 2026', style: AppStyles.grey13w700), //variable
          ],
        ),
        HeightSpace(30),
        Padding(
          padding: EdgeInsets.symmetric(horizontal: 50.w, vertical: 5.h),
          child: Container(
            height: 760.h,
            padding: EdgeInsets.all(30.h),
            decoration: BoxDecoration(
              color: Color(0xffDCECFF),
              borderRadius: BorderRadius.circular(20.r),
              border: Border.all(color: Color(0xff1351FE), width: 1.w),
            ),
            child: Column(
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    //search
                    Container(
                      height: 50.h,
                      width: 300.w,
                      padding: EdgeInsets.symmetric(horizontal: 10.w),
                      decoration: BoxDecoration(
                        boxShadow: const [
                          BoxShadow(
                            color: Colors.black12,
                            blurRadius: 2,
                            offset: Offset(0, 4),
                          ),
                        ],
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(54.r),
                      ),
                      child: TextField(
                        onChanged: _filterStudents,
                        controller: _searchController,
                        textInputAction: TextInputAction.search,
                        onSubmitted: (value) {},
                        style: AppStyles.grey13Bold.copyWith(
                          fontSize: 12.sp,
                          color: const Color(0xff454545),
                        ),
                        decoration: const InputDecoration(
                          prefixIcon: Icon(Icons.search_sharp),
                          hintText: "Rechercher par étudiant",
                          border: InputBorder.none,
                        ),
                      ),
                    ),
                    //buttons
                    Row(
                      children: [
                        topButton(
                          title: "Tous Present",
                          icon: Icons.person_outline_outlined,
                          onPressed: () {
                            setState(() {
                              for (var s in students) {
                                s["present"] = true;
                              }
                            });
                          },
                        ),
                        WidthSpace(20),
                        topButton(
                          title: "Tous Absent",
                          icon: Icons.person_off_outlined,
                          onPressed: () {
                            setState(() {
                              for (var s in students) {
                                s["present"] = false;
                              }
                            });
                          },
                        ),
                      ],
                    ),
                  ],
                ),

                HeightSpace(50),

                /// HEADER
                Row(
                  children: [
                    _headerCell("#", 2),
                    _headerCell("Nom", 3),
                    _headerCell("Prénom", 3),
                    _headerCell("Statut", 4),
                  ],
                ),

                HeightSpace(12),

                Divider(color: Color(0xff98BFE5), height: 2.w),

                /// LIST
                Expanded(
                  child: ListView.builder(
                    itemCount: filteredStudents.length,
                    itemBuilder: (context, index) {
                      var student = filteredStudents[index];
                      return Column(
                        children: [
                          Row(
                            children: [
                              _cell("${index + 1}", 2),
                              _cell(student["nom"], 3),
                              _cell(student["prenom"], 3),

                              /// Toggle + status
                              Expanded(
                                flex: 4,
                                child: Row(
                                  mainAxisAlignment: MainAxisAlignment.center,
                                  children: [
                                    Transform.scale(
                                      scale: 0.75,
                                      child: Switch(
                                        padding: EdgeInsets.all(6),
                                        value: student["present"],
                                        onChanged: (val) {
                                          setState(() {
                                            student["present"] = val;
                                          });
                                        },
                                        activeColor: Colors.white,
                                        activeTrackColor: const Color(
                                          0xffA5D6A7,
                                        ),
                                        inactiveThumbColor: const Color(
                                          0xffEF9A9A,
                                        ),
                                        inactiveTrackColor: Colors.white,
                                      ),
                                    ),
                                    WidthSpace(40),
                                    Container(
                                      padding: EdgeInsets.symmetric(
                                        horizontal: 12,
                                        vertical: 6,
                                      ),
                                      decoration: BoxDecoration(
                                        color: student["present"]
                                            ? Color(0xff90C28E)
                                            : Color(0xffCF8686),
                                        borderRadius: BorderRadius.circular(
                                          6.r,
                                        ),
                                      ),
                                      child: Text(
                                        student["present"]
                                            ? "Present"
                                            : "Absent",
                                        style: TextStyle(color: Colors.white),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ),

                          Divider(color: Colors.blue.shade100),
                        ],
                      );
                    },
                  ),
                ),

                HeightSpace(20),

                /// BUTTONS BOTTOM
                Row(
                  mainAxisAlignment: MainAxisAlignment.start,
                  children: [
                    bottomButton(
                      title: "Annuler",
                      backgroundColor: Color(0xffFAFCFE),
                      textColor: Color(0xff123A7A),
                      onPressed:
                        widget.onCancel
                     
                    ),
                    WidthSpace(20),
                    bottomButton(
                      title: "Modifier",
                      backgroundColor: Color(0xff1E3A8A),
                      textColor: Color(0xffFAFCFE),
                      onPressed: () {
                        // action valider
                      },
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}

Widget _headerCell(String text, int flex) {
  return Expanded(
    flex: flex,
    child: Center(child: Text(text, style: AppStyles.black3ASemiBold)),
  );
}

Widget _cell(String text, int flex) {
  return Expanded(
    flex: flex,
    child: Center(
      child: Text(
        text,
        style: AppStyles.black16wBold.copyWith(fontSize: 14.sp),
      ),
    ),
  );
}
