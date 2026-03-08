import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'absence_module_card.dart';

class AbsenceGrid extends StatelessWidget {
  const AbsenceGrid({super.key});

  @override
  Widget build(BuildContext context) {
    return GridView.count(
      shrinkWrap: true, 
      physics: const NeverScrollableScrollPhysics(), 
      crossAxisCount: 2,
      mainAxisSpacing: 12.h,
      crossAxisSpacing: 12.w,
      childAspectRatio: 1.95.r,

      children: const [
        AbsenceModuleCard(module: "SE 1", justified: 10, unjustified: 10),
        AbsenceModuleCard(module: "BDD", justified: 40, unjustified: 40),
        AbsenceModuleCard(module: "RES 1", justified: 40, unjustified: 0),
        AbsenceModuleCard(module: "RO", justified: 80, unjustified: 20),
        AbsenceModuleCard(module: "IGL", justified: 40, unjustified: 20),
        AbsenceModuleCard(module: "THL", justified: 0, unjustified: 40),
        AbsenceModuleCard(module: "IGL", justified: 40, unjustified: 20),
        AbsenceModuleCard(module: "THL", justified: 0, unjustified: 40),
      ],
    );
  }
}
