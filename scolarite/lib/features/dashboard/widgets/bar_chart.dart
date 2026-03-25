import 'package:fl_chart/fl_chart.dart';
import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:scolarite/core/styling/app_styles.dart';
import 'package:scolarite/core/widgets/spacing.dart';

class AbsenceBarChart extends StatefulWidget {
  final List<String> levels;
  final List<List<String>> modulesPerLevel;
  final List<List<double>> valuesPerLevel;
  final String title;

  const AbsenceBarChart({
    super.key,
    required this.levels,
    required this.modulesPerLevel,
    required this.valuesPerLevel,
    this.title = "ABSENCE PAR MODULE",
  }) : assert(
         levels.length == modulesPerLevel.length &&
             levels.length == valuesPerLevel.length,
         "Tous les tableaux doivent avoir la même longueur",
       );

  @override
  State<AbsenceBarChart> createState() => _AbsenceBarChartState();
}

class _AbsenceBarChartState extends State<AbsenceBarChart> {
  late int selectedIndex;

  @override
  void initState() {
    super.initState();
    selectedIndex = 0;
  }

  @override
  Widget build(BuildContext context) {
    final modules = widget.modulesPerLevel[selectedIndex];
    final values = widget.valuesPerLevel[selectedIndex];
    final maxY = (values.isEmpty)
        ? 10.0
        : values.reduce((a, b) => a > b ? a : b).toDouble() + 10.0;

    return Container(
      padding: EdgeInsets.all(16.sp),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(12.r),
        border: Border.all(color: const Color(0xff386BBC)),
      ),
      child: Column(
        children: [
          /// HEADER + DROPDOWN
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(widget.title, style: AppStyles.grey13w700),
              DropdownButton<int>(
                value: selectedIndex,
                underline: const SizedBox(),
                icon: Icon(
                  Icons.keyboard_arrow_down,
                  size: 18.sp,
                  color: const Color(0xff2F7EF8),
                ),
                items: List.generate(widget.levels.length, (index) {
                  return DropdownMenuItem(
                    value: index,
                    child: Text(
                      widget.levels[index],
                      style: AppStyles.black16wBold.copyWith(
                        color: Color(0xff2F7EF8),
                      ),
                    ),
                  );
                }),
                onChanged: (value) {
                  setState(() {
                    selectedIndex = value!;
                  });
                },
              ),
            ],
          ),

          HeightSpace(20),

          /// BAR CHART
          SizedBox(
            height: 300.h,
            child: BarChart(
              BarChartData(
                maxY: maxY,
                alignment: BarChartAlignment.spaceAround,
                gridData: FlGridData(
                  show: true,
                  drawVerticalLine: false,
                  horizontalInterval: (maxY / 5).toDouble(),
                  getDrawingHorizontalLine: (value) =>
                      FlLine(color: Colors.grey.withOpacity(0.2)),
                ),
                borderData: FlBorderData(
                  show: true,
                  border: Border(
                    left: BorderSide(
                      color: const Color(0xff386BBC),
                      width: 1.w,
                    ),
                    bottom: BorderSide(
                      color: const Color(0xff386BBC),
                      width: 1.w,
                    ),
                  ),
                ),
                titlesData: FlTitlesData(
                  leftTitles: AxisTitles(
                    sideTitles: SideTitles(
                      showTitles: true,
                      interval: (maxY / 10).toDouble(),
                      getTitlesWidget: (value, _) => Text(
                        value.toInt().toString(),
                        style: TextStyle(
                          fontSize: 10.sp,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                    ),
                  ),
                  bottomTitles: AxisTitles(
                    sideTitles: SideTitles(
                      showTitles: true,
                      getTitlesWidget: (value, _) {
                        if (value.toInt() >= modules.length) {
                          return const SizedBox();
                        }
                        return Padding(
                          padding: EdgeInsets.only(top: 8.h),
                          child: Text(
                            modules[value.toInt()],
                            style: TextStyle(
                              fontSize: 10.sp,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                        );
                      },
                    ),
                  ),
                  rightTitles: AxisTitles(
                    sideTitles: SideTitles(showTitles: false),
                  ),
                  topTitles: AxisTitles(
                    sideTitles: SideTitles(showTitles: false),
                  ),
                ),
                barGroups: List.generate(
                  values.length,
                  (index) => BarChartGroupData(
                    x: index,
                    barRods: [
                      BarChartRodData(
                        toY: values[index].toDouble(),
                        width: 20.w,
                        borderRadius: BorderRadius.circular(0),
                        color: const Color(0xff6095E8),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),

          HeightSpace(20),

          /// LEGEND
          Padding(
            padding: EdgeInsets.all(15.sp),
            child: Row(
              children: [
                Container(
                  width: 15.w,
                  height: 15.w,
                  decoration: const BoxDecoration(
                    shape: BoxShape.circle,
                    color: Color(0xff6095E8),
                  ),
                ),
                WidthSpace(6),
                Text(
                  "Nombre d'Absence",
                  style: TextStyle(
                    fontSize: 11.sp,
                    fontWeight: FontWeight.w600,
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
