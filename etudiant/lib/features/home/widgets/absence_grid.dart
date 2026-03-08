import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'absence_module_card.dart';

class AbsenceGrid extends StatelessWidget {
  final List<Map<String, dynamic>> modules;

  const AbsenceGrid({super.key, required this.modules});

  @override
  Widget build(BuildContext context) {
    return GridView.count(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      crossAxisCount: 2,
      mainAxisSpacing: 12.h,
      crossAxisSpacing: 12.w,
      childAspectRatio: 1.95.r,

      children: modules
          .map(
            (module) => AbsenceModuleCard(
              module: module['module'] as String,
              justified: module['justified'] as double,
              unjustified: module['unjustified'] as double,
            ),
          )
          .toList(),
    );
  }
}
