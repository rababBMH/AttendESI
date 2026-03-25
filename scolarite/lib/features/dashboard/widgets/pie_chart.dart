import 'package:fl_chart/fl_chart.dart';
import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:scolarite/core/styling/app_styles.dart';
import 'package:scolarite/core/widgets/spacing.dart';

class AbsencePieChart extends StatefulWidget {
  final List<String> sessions; // ["Normale", "Examen"]
  final List<List<String>> labelsPerSession;
  final List<List<double>> valuesPerSession;
  final List<List<Color>> colorsPerSession;

  const AbsencePieChart({
    super.key,
    required this.sessions,
    required this.labelsPerSession,
    required this.valuesPerSession,
    required this.colorsPerSession,
  }) : assert(
          sessions.length == labelsPerSession.length &&
              sessions.length == valuesPerSession.length &&
              sessions.length == colorsPerSession.length,
          "Tous les tableaux doivent avoir la même longueur",
        );

  @override
  State<AbsencePieChart> createState() => _AbsencePieChartState();
}

class _AbsencePieChartState extends State<AbsencePieChart> {
  int selectedIndex = 0;

  @override
  Widget build(BuildContext context) {
    final labels = widget.labelsPerSession[selectedIndex];
    final values = widget.valuesPerSession[selectedIndex];
    final colors = widget.colorsPerSession[selectedIndex];

    /// sécurité (TRÈS IMPORTANT ⚠️)
    if (labels.length != values.length || values.length != colors.length) {
      return const Center(child: Text("Erreur de données"));
    }

    final total = values.fold<double>(0, (sum, e) => sum + e);

    return Container(
      height: 500.h,
      width: 100.w,
      padding: EdgeInsets.all(16.sp),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(12.r),
        border: Border.all(color: const Color(0xff386BBC)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          /// HEADER + DROPDOWN
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text("ABSENCE PAR TYPE", style: AppStyles.grey13w700),
              DropdownButton<int>(
                value: selectedIndex,
                underline: const SizedBox(),
                icon: Icon(
                  Icons.keyboard_arrow_down,
                  size: 18.sp,
                  color: const Color(0xff2F7EF8),
                ),
                items: List.generate(widget.sessions.length, (index) {
                  return DropdownMenuItem(
                    value: index,
                    child: Text(
                      widget.sessions[index],
                      style: AppStyles.black16wBold.copyWith(
                        color: const Color(0xff2F7EF8),
                      ),
                    ),
                  );
                }),
                onChanged: (value) {
                  if (value == null) return;
                  setState(() {
                    selectedIndex = value;
                  });
                },
              ),
            ],
          ),

          HeightSpace(40),

          /// PIE CHART
          Center(
            child: SizedBox(
              height: 200.h,
              width: 200.w,
              child: PieChart(
                PieChartData(
                  startDegreeOffset: -90,
                  sectionsSpace: 0,
                  centerSpaceRadius: 0,
                  sections: List.generate(values.length, (index) {
                    final percent =
                        total == 0 ? 0 : (values[index] / total) * 100;

                    return PieChartSectionData(
                      value: values[index],
                      color: colors[index],
                      radius: 100,
                      title: "${percent.toStringAsFixed(0)}%",
                      titleStyle: const TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.bold,
                        color: Colors.black,
                      ),
                    );
                  }),
                ),
              ),
            ),
          ),

          HeightSpace(40),

          /// LEGEND
          Wrap(
            alignment: WrapAlignment.center,
            spacing: 20,
            children: List.generate(labels.length, (index) {
              return Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Container(
                    width: 15.w,
                    height: 15.h,
                    decoration: BoxDecoration(
                      color: colors[index],
                      shape: BoxShape.circle,
                    ),
                  ),
                  WidthSpace(6),
                  Text(
                    labels[index],
                    style: TextStyle(
                      fontSize: 11.sp,
                      color: Colors.black54,
                    ),
                  ),
                ],
              );
            }),
          ),
        ],
      ),
    );
  }
}