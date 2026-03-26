import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:scolarite/core/assets/images.dart';
import 'package:scolarite/core/styling/app_styles.dart';
import 'package:scolarite/core/widgets/spacing.dart';

class PlanningScreen extends StatefulWidget {
  const PlanningScreen({super.key});

  @override
  State<PlanningScreen> createState() => _PlanningSceenState();
}

class _PlanningSceenState extends State<PlanningScreen> {
  String selectedNiveau = "1 CS";
  String selectedType = "Emploi du Temps";

  final List<String> niveaux = ["1 CS", "2 CS", "3 CS"];
  final List<String> types = ["Emploi du Temps", "Examens", "Rattrapage"];
  final grouped = groupPlanning();

  final jours = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi"];
  final heures = ["08:00-09:30", "09:00-11:00", "11:00-12:30", "14:00-15:30"];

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
            padding: EdgeInsets.symmetric(horizontal: 30.w, vertical: 0.h),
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
                        onPressed: () {},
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
                HeightSpace(20),
                //time table
                Expanded(
                  child: SingleChildScrollView(
                    child: Container(
                      decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(26.r),
                        border: Border.all(
                          color: Color(0xff123A7A),
                          width: 1.w,
                        ),
                        color: Color(0xFFA9C5E1),
                      ),

                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Padding(
                            padding: EdgeInsets.only(left: 50.w, top: 30.h),
                            child: Text(
                              "Emploi du Temps",
                              style: AppStyles.blueDBw800.copyWith(
                                color: Color(0xff213656),
                              ),
                            ),
                          ),
                          Divider(color: Color(0xff123A7A)),

                          Padding(
                            padding: EdgeInsets.all(20.w),
                            child: Table(
                              border: TableBorder.all(
                                color: Color(0xff123A7A),
                                borderRadius: BorderRadius.only(
                                  topLeft: Radius.circular(25.r),
                                  topRight: Radius.circular(25.r),
                                ),
                              ),
                              columnWidths: const {0: FixedColumnWidth(120)},
                              children: [
                                /// HEADER
                                TableRow(
                                  decoration: BoxDecoration(
                                    borderRadius: BorderRadius.only(
                                      topLeft: Radius.circular(25.r),
                                      topRight: Radius.circular(25.r),
                                    ),
                                    color: Color(0xffDBEDFF),
                                  ),
                                  children: [
                                    const SizedBox(),
                                    ...jours.map(
                                      (j) => Center(
                                        child: Padding(
                                          padding: EdgeInsets.all(8),
                                          child: Text(
                                            j,
                                            style: AppStyles.blueDBw800
                                                .copyWith(
                                                  color: Color(0xff213656),
                                                ),
                                          ),
                                        ),
                                      ),
                                    ),
                                  ],
                                ),

                                /// ROWS
                                ...heures.map((heure) {
                                  return TableRow(
                                    decoration: BoxDecoration(
                                      color: Color(0xffE3EDF8),
                                    ),
                                    children: [
                                      /// HEURE COLUMN
                                      Padding(
                                        padding: EdgeInsets.all(8),
                                        child: Text(
                                          heure,
                                          style: AppStyles.black16wBold,
                                        ),
                                      ),

                                      /// DAYS
                                      ...jours.map((jour) {
                                        final items =
                                            grouped[jour]?[heure] ?? [];
                                        return Padding(
                                          padding: EdgeInsets.all(8),
                                          child: items.isEmpty
                                              ? const SizedBox()
                                              : buildCell(items),
                                        );
                                      }).toList(),
                                    ],
                                  );
                                }).toList(),
                              ],
                            ),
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

class PlanningItem {
  final String jour;
  final String heure;
  final String matiere;
  final String prof;
  final String salle;

  PlanningItem({
    required this.jour,
    required this.heure,
    required this.matiere,
    required this.prof,
    required this.salle,
  });
}

Map<String, Map<String, List<PlanningItem>>> groupPlanning() {
  Map<String, Map<String, List<PlanningItem>>> result = {};

  for (var item in planningData) {
    result.putIfAbsent(item.jour, () => {});
    result[item.jour]!.putIfAbsent(item.heure, () => []);
    result[item.jour]![item.heure]!.add(item);
  }

  return result;
}

Widget buildCell(List<PlanningItem> items) {
  return Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: List.generate(items.length, (index) {
      final item = items[index];
      return Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Center(child: Text(item.matiere, style: AppStyles.blackpetit)),
          Center(
            child: Text(
              "${item.prof} ${item.salle}",
              style: AppStyles.blackpetit,
            ),
          ),

          if (index != items.length - 1)
            SizedBox(
              width: double.infinity,
              child: Divider(color: Color(0xff123A7A), height: 10),
            ),
        ],
      );
    }),
  );
}

final List<PlanningItem> planningData = [
  /// ================= DIMANCHE =================
  PlanningItem(
    jour: "Dimanche",
    heure: "08:00-09:30",
    matiere: "Cours Architecture évoluée",
    prof: "Mr. BENSENANE",
    salle: "Amphi D",
  ),

  /// 09:00-11:00
  PlanningItem(
    jour: "Dimanche",
    heure: "09:00-11:00",
    matiere: "TD Architecture évoluée G1",
    prof: "Mr. BENSENANE",
    salle: "TP07",
  ),
  PlanningItem(
    jour: "Dimanche",
    heure: "09:00-11:00",
    matiere: "TD Architecture évoluée G2",
    prof: "Mr. BENSENANE",
    salle: "TP02",
  ),
  PlanningItem(
    jour: "Dimanche",
    heure: "09:00-11:00",
    matiere: "TD Réseaux 2 G3",
    prof: "Mme IRATNI",
    salle: "TP12",
  ),
  PlanningItem(
    jour: "Dimanche",
    heure: "09:00-11:00",
    matiere: "TD Sécurité Info G4",
    prof: "Mme SOUYAH",
    salle: "Salle 04",
  ),
  PlanningItem(
    jour: "Dimanche",
    heure: "09:00-11:00",
    matiere: "TD Système Exploitation G5",
    prof: "Mme NAIB",
    salle: "TP16",
  ),
  PlanningItem(
    jour: "Dimanche",
    heure: "09:00-11:00",
    matiere: "TD ACSI G6",
    prof: "Mme KLOUCHE",
    salle: "Salle 03",
  ),

  /// 11:00-12:30
  PlanningItem(
    jour: "Dimanche",
    heure: "11:00-12:30",
    matiere: "TD Réseaux 2 G1",
    prof: "Mme IRATNI",
    salle: "TP12",
  ),
  PlanningItem(
    jour: "Dimanche",
    heure: "11:00-12:30",
    matiere: "TD Architecture évoluée G2",
    prof: "Mr. BENSENANE",
    salle: "TP07",
  ),
  PlanningItem(
    jour: "Dimanche",
    heure: "11:00-12:30",
    matiere: "TD Sécurité Info G3",
    prof: "Mme SOUYAH",
    salle: "Salle 04",
  ),

  /// 14:00-15:30
  PlanningItem(
    jour: "Dimanche",
    heure: "14:00-15:30",
    matiere: "TD Réseaux 2 G2",
    prof: "Mme IRATNI",
    salle: "TP16",
  ),
  PlanningItem(
    jour: "Dimanche",
    heure: "14:00-15:30",
    matiere: "TD Architecture évoluée G3",
    prof: "Mr. BENSENANE",
    salle: "TP02",
  ),
  PlanningItem(
    jour: "Dimanche",
    heure: "14:00-15:30",
    matiere: "TD Sécurité Info G4",
    prof: "Mme SOUYAH",
    salle: "Salle 04",
  ),

  /// ================= LUNDI =================
  PlanningItem(
    jour: "Lundi",
    heure: "08:00-09:30",
    matiere: "Cours Système d'exploitation",
    prof: "Mme BABA-AHMED",
    salle: "Amphi D",
  ),
  PlanningItem(
    jour: "Lundi",
    heure: "09:00-11:00",
    matiere: "Cours L.O.W",
    prof: "Mr. BENSLIMANE",
    salle: "Amphi D",
  ),
  PlanningItem(
    jour: "Lundi",
    heure: "11:00-12:30",
    matiere: "Anglais G1",
    prof: "Mme KIES",
    salle: "Amphi D",
  ),
  PlanningItem(
    jour: "Lundi",
    heure: "11:00-12:30",
    matiere: "TD Système Exploitation G2",
    prof: "Mme NAIB",
    salle: "TP07",
  ),
  PlanningItem(
    jour: "Lundi",
    heure: "14:00-15:30",
    matiere: "TD Système Exploitation G1",
    prof: "Mme NAIB",
    salle: "TP08",
  ),

  /// ================= MARDI =================
  PlanningItem(
    jour: "Mardi",
    heure: "08:00-09:30",
    matiere: "Cours ACSI",
    prof: "Mr. MALIKI",
    salle: "Amphi D",
  ),
  PlanningItem(
    jour: "Mardi",
    heure: "09:00-11:00",
    matiere: "Cours gestion des projets",
    prof: "Mr. BENSABER",
    salle: "Amphi D",
  ),
  PlanningItem(
    jour: "Mardi",
    heure: "14:00-15:30",
    matiere: "Encadrement projets",
    prof: "",
    salle: "14h-16h",
  ),

  /// ================= MERCREDI =================
  PlanningItem(
    jour: "Mercredi",
    heure: "08:00-09:30",
    matiere: "Cours Réseaux 2",
    prof: "Mme IRATNI",
    salle: "Amphi D",
  ),
  PlanningItem(
    jour: "Mercredi",
    heure: "09:00-11:00",
    matiere: "TP ACSI G1",
    prof: "Mr. KECHAR",
    salle: "TP13",
  ),
  PlanningItem(
    jour: "Mercredi",
    heure: "11:00-12:30",
    matiere: "TD Réseaux 2 G6",
    prof: "Mme IRATNI",
    salle: "TP12",
  ),
  PlanningItem(
    jour: "Mercredi",
    heure: "14:00-15:30",
    matiere: "Cours collectif ACSI",
    prof: "Mr. MALIKI",
    salle: "Amphi D",
  ),

  /// ================= JEUDI =================
  PlanningItem(
    jour: "Jeudi",
    heure: "08:00-09:30",
    matiere: "Cours Sécurité Informatique",
    prof: "Mme SOUYAH",
    salle: "Amphi D",
  ),
  PlanningItem(
    jour: "Jeudi",
    heure: "09:00-11:00",
    matiere: "TD Sécurité Info G1",
    prof: "Mme SOUYAH",
    salle: "Salle 04",
  ),
  PlanningItem(
    jour: "Jeudi",
    heure: "11:00-12:30",
    matiere: "TD gestion projets G2",
    prof: "Mme NEMDI",
    salle: "Salle 02",
  ),
  PlanningItem(
    jour: "Jeudi",
    heure: "14:00-15:30",
    matiere: "TD Architecture évoluée G6",
    prof: "Mr. DAOUDI",
    salle: "TP11",
  ),
];
