import 'package:fl_chart/fl_chart.dart';
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:scolarite/core/styling/app_styles.dart';
import 'package:scolarite/core/widgets/spacing.dart';
import 'package:scolarite/features/dashboard/cubit/pie_cubit.dart';
import 'package:scolarite/features/dashboard/cubit/pie_state.dart';
import 'package:shimmer_effect/shimmer_effect.dart';

class AbsencePieChart extends StatefulWidget {
  final List<String> sessions;
  final List<List<String>> labelsPerSession;
  final List<List<double>> valuesPerSession;
  final List<List<Color>> colorsPerSession;

  const AbsencePieChart({
    super.key,
    required this.sessions,
    required this.labelsPerSession,
    required this.valuesPerSession,
    required this.colorsPerSession,
  });

  @override
  State<AbsencePieChart> createState() => _AbsencePieChartState();
}

class _AbsencePieChartState extends State<AbsencePieChart> {
  @override
  Widget build(BuildContext context) {
    return BlocBuilder<PieCubit, PieState>(
      builder: (context, state) {
        if (state is PieLoadingState) {
          return ShimmerEffect(
            baseColor: const Color(0xFFDCE8F7),
            highlightColor: const Color(0xFFBFD4F2),
            child: Container(
              height: 470.h,
              width: double.infinity,
              padding: EdgeInsets.all(16.sp),
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(12.r),
                border: Border.all(color: const Color(0xff386BBC)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // HEADER (titre + dropdown)
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      // Titre simulé
                      Container(
                        width: 190.w,
                        height: 40.h,
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(8.r),
                        ),
                      ),
                      // Dropdown simulé
                      Container(
                        width: 70.w,
                        height: 40.h,
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(8.r),
                        ),
                      ),
                    ],
                  ),
                  HeightSpace(30),

                  // PIE CHART simulé
                  Center(
                    child: Container(
                      width: 250.w,
                      height: 250.h,
                      decoration: BoxDecoration(
                        color: Colors.white,
                        shape: BoxShape.circle,
                      ),
                    ),
                  ),
                  HeightSpace(40),

                  // LEGEND simulé
                  Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      // Première légende
                      Row(
                        children: [
                          Container(
                            width: 30.w,
                            height: 30.h,
                            decoration: BoxDecoration(
                              color: Colors.white,
                              shape: BoxShape.circle,
                            ),
                          ),
                          WidthSpace(12),
                          Container(
                            width: 100.w,
                            height: 30.h,
                            color: Colors.white,
                          ),
                        ],
                      ),
                      WidthSpace(20),
                      // Deuxième légende
                      Row(
                        children: [
                          Container(
                            width: 30.w,
                            height: 30.h,
                            decoration: BoxDecoration(
                              color: Colors.white,
                              shape: BoxShape.circle,
                            ),
                          ),
                          WidthSpace(6),
                          Container(
                            width: 100.w,
                            height: 30.h,
                            color: Colors.white,
                          ),
                        ],
                      ),
                    ],
                  ),
                ],
              ),
            ),
          );
        }

        if (state is PieErrorState) {
          return Center(child: Text(state.error));
        }

        if (state is PieSuccessState) {
          final cubit = context.read<PieCubit>();
          final selectedIndex = cubit.selectedIndex;

          // Safety check
          if (selectedIndex >= 2) {
            return const Center(child: Text('Invalid session'));
          }

          final pieModel = selectedIndex == 0 ? state.normale : state.examen;
          if (pieModel?.graphiqueJustification == null) {
            return ShimmerEffect(
              baseColor: const Color(0xFFDCE8F7),
              highlightColor: const Color(0xFFBFD4F2),
              child: Container(
                height: 470.h,
                width: double.infinity,
                padding: EdgeInsets.all(16.sp),
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(12.r),
                  border: Border.all(color: const Color(0xff386BBC)),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // HEADER (titre + dropdown)
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        // Titre simulé
                        Container(
                          width: 150.w,
                          height: 20.h,
                          decoration: BoxDecoration(
                            color: Colors.white,
                            borderRadius: BorderRadius.circular(4.r),
                          ),
                        ),
                        // Dropdown simulé
                        Container(
                          width: 60.w,
                          height: 30.h,
                          decoration: BoxDecoration(
                            color: Colors.white,
                            borderRadius: BorderRadius.circular(4.r),
                          ),
                        ),
                      ],
                    ),
                    HeightSpace(30),

                    // PIE CHART simulé
                    Center(
                      child: Container(
                        width: 200.w,
                        height: 200.h,
                        decoration: BoxDecoration(
                          color: Colors.white,
                          shape: BoxShape.circle,
                        ),
                      ),
                    ),
                    HeightSpace(30),

                    // LEGEND simulé
                    Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        // Première légende
                        Row(
                          children: [
                            Container(
                              width: 15.w,
                              height: 15.h,
                              decoration: BoxDecoration(
                                color: Colors.white,
                                shape: BoxShape.circle,
                              ),
                            ),
                            WidthSpace(6),
                            Container(
                              width: 80.w,
                              height: 12.h,
                              color: Colors.white,
                            ),
                          ],
                        ),
                        WidthSpace(20),
                        // Deuxième légende
                        Row(
                          children: [
                            Container(
                              width: 15.w,
                              height: 15.h,
                              decoration: BoxDecoration(
                                color: Colors.white,
                                shape: BoxShape.circle,
                              ),
                            ),
                            WidthSpace(6),
                            Container(
                              width: 80.w,
                              height: 12.h,
                              color: Colors.white,
                            ),
                          ],
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            );
          }

          final data = pieModel!.graphiqueJustification!;
          final values = [
            data.justifie?.toDouble() ?? 0,
            data.enAttente?.toDouble() ?? 0,
            data.rejete?.toDouble() ?? 0,
            data.nonJustifie?.toDouble() ?? 0,
          ];
          final labels = [
            'Justifiée',
            'En attente',
            'Rejetée',
            'Non justifiée',
          ];
          final colors = [
            const Color(0xff0969BB),
            const Color(0xff2F7EF8),
            const Color(0xffFF6B6B),
            const Color(0xffBDD7F7),
          ];

          // Filter zero values
          final validIndices = values
              .asMap()
              .entries
              .where((e) => e.value > 0)
              .map((e) => e.key)
              .toList();
          final validValues = validIndices.map((i) => values[i]).toList();
          final validLabels = validIndices.map((i) => labels[i]).toList();
          final validColors = validIndices.map((i) => colors[i]).toList();

          if (validValues.isEmpty) {
            return const Center(child: Text('No data'));
          }

          final total = validValues.fold<double>(0, (sum, e) => sum + e);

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
                        if (value != null) {
                          context.read<PieCubit>().changeSession(value);
                        }
                      },
                    ),
                  ],
                ),

                HeightSpace(40),

                /// PIE
                SizedBox(
                  height: 200.h,
                  child: PieChart(
                    PieChartData(
                      startDegreeOffset: -90,
                      sectionsSpace: 0,
                      centerSpaceRadius: 0,
                      sections: List.generate(validValues.length, (index) {
                        final percent = total == 0
                            ? 0
                            : (validValues[index] / total) * 100;
                        return PieChartSectionData(
                          value: validValues[index],
                          color: validColors[index],
                          radius: 120.w,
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

                HeightSpace(100),

                /// LEGEND
                Wrap(
                  alignment: WrapAlignment.center,
                  spacing: 50,
                  children: List.generate(validLabels.length, (index) {
                    return Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Container(
                          width: 20.w,
                          height: 20.h,
                          decoration: BoxDecoration(
                            color: validColors[index],
                            shape: BoxShape.circle,
                          ),
                        ),
                        WidthSpace(6),
                        Text(
                          validLabels[index],
                          style: TextStyle(
                            fontSize: 11.sp,
                            fontWeight: FontWeight.w600,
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

        return const SizedBox();
      },
    );
  }
}
