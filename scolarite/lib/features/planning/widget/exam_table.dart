import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:scolarite/core/styling/app_styles.dart';

class ExamUI {
  final String date, horaire, promo, specialite, matiere, salle, surveillance;

  ExamUI(
    this.date,
    this.horaire,
    this.promo,
    this.specialite,
    this.matiere,
    this.salle,
    this.surveillance,
  );
}

class ExamTable extends StatefulWidget {
  final Map<String, Map<String, Map<String, List<ExamUI>>>> groupedExam;
  const ExamTable({super.key, required this.groupedExam});

  @override
  State<ExamTable> createState() => _ExamTableState();
}

class _ExamTableState extends State<ExamTable> {
  @override
  Widget build(BuildContext context) {
    final groupedExam = widget.groupedExam;
    return SingleChildScrollView(
      child: Table(
        border: TableBorder.all(
          color: Color(0xff123A7A),
          borderRadius: BorderRadius.only(
            topLeft: Radius.circular(25.r),
            topRight: Radius.circular(25.r),
          ),
        ),
        columnWidths: {
          0: FixedColumnWidth(120.w),
          1: FixedColumnWidth(120.w),
          2: FixedColumnWidth(80.w),
          3: FixedColumnWidth(150.w),
          4: FixedColumnWidth(200.w),
          5: FixedColumnWidth(150.w),
          6: FixedColumnWidth(250.w),
        },
        defaultVerticalAlignment: TableCellVerticalAlignment.middle,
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
              _headerCell("Date"),
              _headerCell("Horaire"),
              _headerCell("Promo"),
              _headerCell("Spécialité"),
              _headerCell("Matière"),
              _headerCell("Salle"),
              _headerCell("Surveillance"),
            ],
          ),

          /// DATA
          ...groupedExam.entries
              .map((dateEntry) {
                final date = dateEntry.key;
                final horairesMap = dateEntry.value;

                bool firstDate = true;

                List<TableRow> dateRows = [];

                horairesMap.forEach((horaire, promoMap) {
                  bool firstHoraire = true;

                  promoMap.forEach((promo, exams) {
                    dateRows.add(
                      TableRow(
                        decoration: const BoxDecoration(
                          color: Color(0xffe3edf8),
                        ),
                        children: [
                          _cell(firstDate ? date : ""),
                          _cell(firstHoraire ? horaire : ""),
                          _cell(promo),
                          buildExamCell(exams, (e) => e.specialite),
                          buildExamCell(exams, (e) => e.matiere),
                          buildExamCell(exams, (e) => e.salle),
                          buildExamCell(exams, (e) => e.surveillance),
                        ],
                      ),
                    );

                    firstDate = false;
                    firstHoraire = false;
                  });
                });

                return dateRows;
              })
              .expand((e) => e),
        ],
      ),
    );
  }
}

Widget buildExamCell(List<ExamUI> items, String Function(ExamUI e) selector) {
  return Padding(
    padding: EdgeInsets.all(10.w),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: List.generate(items.length, (index) {
        final item = items[index];

        return Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Center(child: Text(selector(item), style: AppStyles.blackpetit)),

            if (index != items.length - 1)
              SizedBox(
                width: double.infinity,
                child: Divider(color: const Color(0xff123A7A), height: 10),
              ),
          ],
        );
      }),
    ),
  );
}

Widget _headerCell(String text) => Padding(
  padding: EdgeInsets.all(10.w),
  child: Center(
    child: Text(
      text,
      style: AppStyles.blueDBw800.copyWith(color: Color(0xff213656)),
    ),
  ),
);

Widget _cell(String text) => Padding(
  padding: EdgeInsets.all(10.w),
  child: Center(
    child: Text(text, style: AppStyles.blackpetit.copyWith(fontSize: 12.sp)),
  ),
);

Map<String, Map<String, Map<String, List<ExamUI>>>> groupExam(
  List<ExamUI> list,
) {
  final result = <String, Map<String, Map<String, List<ExamUI>>>>{};

  for (var item in list) {
    result.putIfAbsent(item.date, () => {});
    result[item.date]!.putIfAbsent(item.horaire, () => {});
    result[item.date]![item.horaire]!.putIfAbsent(item.promo, () => []);
    result[item.date]![item.horaire]![item.promo]!.add(item);
  }

  return result;
}

final mockExamens = [
  ExamUI(
    "17/05/2026",
    "08:00-10:00",
    "2CS",
    "ISI",
    "Algo",
    "Amphi A",
    "Prof X",
  ),
  ExamUI(
    "17/05/2026",
    "08:00-10:00",
    "2CS",
    "IA",
    "Algo11",
    "Amphi A",
    "Prof X",
  ),
  ExamUI(
    "18/05/2026",
    "08:00-10:00",
    "3CS",
    "ISI",
    "Algo",
    "Amphi A",
    "Prof X",
  ),
  ExamUI(
    "19/05/2026",
    "08:00-10:00",
    "2CS",
    "ISI",
    "Algo",
    "Amphi A",
    "Prof X",
  ),
  ExamUI(
    "17/05/2026",
    "10:00-11:00",
    "3CS",
    "ISI",
    "Algo",
    "Amphi A",
    "Prof X",
  ),
  ExamUI(
    "18/05/2026",
    "08:00-10:00",
    "2CS",
    "ISI",
    "Algo",
    "Amphi A",
    "Prof X",
  ),
  ExamUI(
    "18/05/2026",
    "08:00-10:00",
    "2CS",
    "ISI",
    "Algo",
    "Amphi A",
    "Prof X",
  ),
  ExamUI(
    "18/05/2026",
    "08:00-10:00",
    "2CS",
    "ISI",
    "Algo",
    "Amphi A",
    "Prof X",
  ),
  ExamUI(
    "18/05/2026",
    "08:00-10:00",
    "2CS",
    "ISI",
    "Algo",
    "Amphi A",
    "Prof X",
  ),
  ExamUI(
    "18/05/2026",
    "08:00-10:00",
    "2CS",
    "ISI",
    "Algo",
    "Amphi A",
    "Prof X",
  ),
  ExamUI(
    "18/05/2026",
    "08:00-10:00",
    "2CS",
    "ISI",
    "Algo",
    "Amphi A",
    "Prof X",
  ),
  ExamUI(
    "18/05/2026",
    "08:00-10:00",
    "2CS",
    "ISI",
    "Algo",
    "Amphi A",
    "Prof X",
  ),
  ExamUI(
    "18/05/2026",
    "08:00-10:00",
    "2CS",
    "ISI",
    "Algo",
    "Amphi A",
    "Prof X",
  ),
  ExamUI(
    "25/05/2026",
    "08:00-10:00",
    "2CS",
    "ISI",
    "Algo",
    "Amphi A",
    "Prof X",
  ),
  ExamUI(
    "20/05/2026",
    "08:00-10:00",
    "2CS",
    "ISI",
    "Algo",
    "Amphi A",
    "Prof X",
  ),
  ExamUI(
    "21/05/2026",
    "08:00-10:00",
    "2CS",
    "ISI",
    "Algo",
    "Amphi A",
    "Prof X",
  ),

  ExamUI("17/05/2026", "08:00-10:00", "2CS", "TU", "Algo", "Amphi A", "Prof X"),
];
