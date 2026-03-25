import 'package:fl_chart/fl_chart.dart';
import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:scolarite/core/styling/app_styles.dart';
import 'package:scolarite/core/widgets/spacing.dart';

class PieData {
  final String label;
  final double value;
  final Color color;

  PieData({required this.label, required this.value, required this.color});
}

class AbsencePieChart extends StatelessWidget {
  final List<PieData> data;

  const AbsencePieChart({super.key, required this.data});

  @override
  Widget build(BuildContext context) {
    final total = data.fold<double>(0, (sum, e) => sum + e.value);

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
          /// 🔹 HEADER (titre + dropdown)
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [Text("ABSENCE PAR TYPE", style: AppStyles.grey13w700)],
          ),

          HeightSpace(80),

          /// 🔹 PIE CHART
          Center(
            child: SizedBox(
              height: 200.h,
              width: 200.w,
              child: PieChart(
                PieChartData(
                   startDegreeOffset: -90, // ✅ division verticale
                  sectionsSpace: 0,
                  centerSpaceRadius: 0, // ✅ plein (pas donut)
                  sections: data.map((e) {
                    final percent = total == 0 ? 0 : (e.value / total) * 100;
                    return PieChartSectionData(
                      value: e.value,
                      color: e.color,
                      radius: 120,
                      title: "${percent.toStringAsFixed(0)}%",
                      titleStyle: const TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.bold,
                        color: Colors.black, // ✅ noir
                      ),
                    );
                  }).toList(),
                ),
              ),
            ),
          ),

          HeightSpace(80),

          /// 🔹 LEGEND (centrée comme image)
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: data.map((e) {
              return Padding(
                padding: const EdgeInsets.symmetric(horizontal: 10),
                child: Row(
                  children: [
                    WidthSpace(40),
                    Container(
                      width: 15.w,
                      height: 15.h,
                      decoration: BoxDecoration(
                        color: e.color,
                        shape: BoxShape.circle,
                      ),
                    ),
                    WidthSpace(6),
                    Text(
                      e.label,
                      style: TextStyle(fontSize: 11.sp, color: Colors.black54),
                    ),
                    WidthSpace(40),
                  ],
                ),
              );
            }).toList(),
          ),
        ],
      ),
    );
  }
}
