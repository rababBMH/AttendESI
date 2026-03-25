import 'package:fl_chart/fl_chart.dart';
import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:scolarite/core/styling/app_styles.dart';
import 'package:scolarite/core/widgets/spacing.dart';

class LevelData {
  final String id; // ex: "1CS"
  final String label; // ex: "1ère année"
  final List<ModuleAbsence> modules;

  LevelData({required this.id, required this.label, required this.modules});
}

class ModuleAbsence {
  final String module;
  final double value;

  ModuleAbsence({required this.module, required this.value});
}

class AbsenceBarChart extends StatefulWidget {
  final List<LevelData> levels;

  const AbsenceBarChart({super.key, required this.levels});

  @override
  State<AbsenceBarChart> createState() => _AbsenceBarChartState();
}

class _AbsenceBarChartState extends State<AbsenceBarChart> {
  late LevelData selectedLevel;

  @override
  void initState() {
    super.initState();
    selectedLevel = widget.levels.first;
  }

  @override
  Widget build(BuildContext context) {
    final data = selectedLevel.modules;

    return Container(
      padding: EdgeInsets.all(16.sp),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(12.r),
        border: Border.all(color: const Color(0xff386BBC)),
  
      ),
      child: Column(
        children: [
          /// HEADER
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text("ABSENCE PAR MODULE", style: AppStyles.grey13w700),

              /// DROPDOWN
              DropdownButton<LevelData>(
                value: selectedLevel,
                underline: const SizedBox(),
                icon: Icon(
                  Icons.keyboard_arrow_down,
                  size: 18.sp,
                  color: Color(0xff2F7EF8),
                ),
                style: const TextStyle(
                  color: Color(0xFF3B82F6),
                  fontWeight: FontWeight.w600,
                ),
                items: widget.levels.map((level) {
                  return DropdownMenuItem(
                    value: level,
                    child: Text(level.label), // 👈 label dynamique
                  );
                }).toList(),
                onChanged: (value) {
                  setState(() {
                    selectedLevel = value!;
                  });
                },
              ),
            ],
          ),

          HeightSpace(20),

          /// CHART
          SizedBox(
            height: 300.h,
            child: BarChart(
              BarChartData(
                maxY: _getMaxY(data),
                alignment: BarChartAlignment.spaceAround,
                gridData: FlGridData(
                  show: true,
                  drawVerticalLine: false,
                  horizontalInterval: _getMaxY(data) / 5,
                  getDrawingHorizontalLine: (value) =>
                      FlLine(color: Colors.grey.withOpacity(0.2)),
                ),
                borderData: FlBorderData(
                  show: true,
                  border: Border(
                    left: BorderSide(color: Color(0xff386BBC), width: 1.w),
                    bottom: BorderSide(color: Color(0xff386BBC), width: 1.w),
                  ),
                ),

                titlesData: FlTitlesData(
                  leftTitles: AxisTitles(
                    sideTitles: SideTitles(
                      showTitles: true,
                      interval: _getMaxY(data) / 10,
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
                        if (value.toInt() >= data.length) {
                          return const SizedBox();
                        }
                        return Padding(
                          padding: EdgeInsets.only(top: 8.h),
                          child: Text(
                            data[value.toInt()].module,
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
                  data.length,
                  (index) => _bar(index, data[index].value),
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

  BarChartGroupData _bar(int x, double y) {
    return BarChartGroupData(
      x: x,
      barRods: [
        BarChartRodData(
          toY: y,
          width: 20.w,
          borderRadius: BorderRadius.circular(0),
          color: const Color(0xff6095E8),
        ),
      ],
    );
  }

  double _getMaxY(List<ModuleAbsence> data) {
    final max = data.map((e) => e.value).reduce((a, b) => a > b ? a : b);
    return max + 10;
  }
}
