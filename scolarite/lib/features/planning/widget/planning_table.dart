import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:scolarite/core/styling/app_styles.dart';

class PlanningItem {
  final String jour, heure, matiere, prof, salle;

  PlanningItem(this.jour, this.heure, this.matiere, this.prof, this.salle);
}

class PlanningTable extends StatefulWidget {
  final Map<String, Map<String, List<PlanningItem>>> grouped;
  const PlanningTable({super.key, required this.grouped});

  @override
  State<PlanningTable> createState() => _PlanningTableState();
}

class _PlanningTableState extends State<PlanningTable> {
  @override
  Widget build(BuildContext context) {
    final jours = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi"];
    final heures = ["08:00-09:30", "09:00-11:00", "11:00-12:30", "14:00-15:30"];
    final grouped = widget.grouped;
    return SingleChildScrollView(
      child: Table(
        border: TableBorder.all(
          color: Color(0xff123A7A),
          borderRadius: BorderRadius.only(
            topLeft: Radius.circular(25.r),
            topRight: Radius.circular(25.r),
          ),
        ),
        columnWidths: {0: FixedColumnWidth(120.w)},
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
            children: [const SizedBox(), ...jours.map((j) => _headerCell(j))],
          ),

          /// ROWS
          ...heures.map((heure) {
            return TableRow(
              decoration: BoxDecoration(color: Color(0xffe3edf8)),
              children: [
                _cell(heure),
                ...jours.map((jour) {
                  final items = grouped[jour]?[heure] ?? [];
                  return Padding(
                    padding: const EdgeInsets.all(4),
                    child: items.isEmpty ? const SizedBox() : buildCell(items),
                  );
                }),
              ],
            );
          }),
        ],
      ),
    );
  }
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

Widget _headerCell(String text) => Padding(
  padding: const EdgeInsets.all(8),
  child: Center(
    child: Text(
      text,
      style: AppStyles.blueDBw800.copyWith(color: Color(0xff213656)),
    ),
  ),
);

Widget _cell(String text) => Padding(
  padding: const EdgeInsets.all(8),
  child: Center(child: Text(text, style: AppStyles.blackpetit)),
);

Map<String, Map<String, List<PlanningItem>>> groupPlanning(
  List<PlanningItem> list,
) {
  Map<String, Map<String, List<PlanningItem>>> result = {};

  for (var item in list) {
    result.putIfAbsent(item.jour, () => {});
    result[item.jour]!.putIfAbsent(item.heure, () => []);
    result[item.jour]![item.heure]!.add(item);
  }

  return result;
}

final mockPlanning = [
  PlanningItem("Dimanche", "08:00-09:30", "Algo", "Mr A", "A1"),
  PlanningItem("Dimanche", "09:00-11:00", "Math", "Mr B", "A2"),
  PlanningItem("Lundi", "08:00-09:30", "Flutter", "Mme C", "B1"),
  PlanningItem("Mardi", "11:00-12:30", "POO", "Mr D", "C1"),
  PlanningItem("Mardi", "11:00-12:30", "POO", "Mr D", "C1"),
  PlanningItem("Mardi", "11:00-12:30", "POO", "Mr D", "C1"),
  PlanningItem("Mardi", "11:00-12:30", "POO", "Mr D", "C1"),
  PlanningItem("Mardi", "11:00-12:30", "POO", "Mr D", "C1"),
  PlanningItem("Mardi", "11:00-12:30", "POO", "Mr D", "C1"),
  PlanningItem("Mardi", "11:00-12:30", "POO", "Mr D", "C1"),
  PlanningItem("Mardi", "11:00-12:30", "POO", "Mr D", "C1"),
  PlanningItem("Mardi", "11:00-12:30", "POO", "Mr D", "C1"),
  PlanningItem("Mardi", "11:00-12:30", "POO", "Mr D", "C1"),
];
