import 'package:fl_chart/fl_chart.dart';
import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:scolarite/core/styling/app_styles.dart';
import 'package:scolarite/core/widgets/spacing.dart';

class AbsencePieChart extends StatelessWidget {
  final List<String> labels;
  final List<double> values;
  final List<Color> colors;

  const AbsencePieChart({
    super.key,
    required this.labels,
    required this.values,
    required this.colors,
  }) : assert(labels.length == values.length && values.length == colors.length,
             "Labels, values et colors doivent avoir la même longueur");

  @override
  Widget build(BuildContext context) {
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
          /// titre
          Text("ABSENCE PAR TYPE", style: AppStyles.grey13w700),

          HeightSpace(80),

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
                    final percent = total == 0 ? 0 : (values[index] / total) * 100;
                    return PieChartSectionData(
                      value: values[index],
                      color: colors[index],
                      radius: 120,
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

          HeightSpace(80),

          /// LEGEND
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: List.generate(labels.length, (index) {
              return Padding(
                padding: const EdgeInsets.symmetric(horizontal: 10),
                child: Row(
                  children: [
                    WidthSpace(40),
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
                      style: TextStyle(fontSize: 11.sp, color: Colors.black54),
                    ),
                    WidthSpace(40),
                  ],
                ),
              );
            }),
          ),
        ],
      ),
    );
  }
}